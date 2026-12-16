"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ease } from "./animation";
import { useCalmMotion } from "./motion-kit";

/*
 * La banda de rodadura gira usando la propia fotografía: el dibujo se repite
 * cada PITCH radianes, así que basta con desplazar cada píxel sobre la
 * superficie del cilindro y mezclar dos fases para cerrar el ciclo sin saltos.
 * Las constantes describen la perspectiva de aw002-render.png (1254 × 1254);
 * cualquier otra fotografía conserva la flotación, sin giro.
 */
const ROLLABLE = "/images/llantra/aw002-render.png";
const VERTEX = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p, 0., 1.); }`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 color;
uniform sampler2D photo; uniform float phase, blur, light;
const float SIZE = 1254., CY = 634., PITCH = .162;
float radius(float u){ return 590. + 93.*u - 118.*u*u; }
vec2 surface(float u, float a){
  a = clamp(a, -1.54, 1.54);
  return vec2(533. + 269.*u - (213. - 91.*u)*cos(a), CY - radius(u)*sin(a)) / SIZE;
}
vec4 tread(float u, float a, float t){
  float f = fract(t);
  return mix(texture(photo, surface(u, a + f*PITCH)), texture(photo, surface(u, a + (f-1.)*PITCH)), f);
}
void main(){
  vec4 still = texture(photo, v);
  vec2 q = v*SIZE; float u = .5, c = 1., s = 0.;
  for (int i = 0; i < 8; i++) {
    s = clamp((CY - q.y) / radius(clamp(u, -.1, 1.1)), -1., 1.);
    c = sqrt(1. - s*s);
    u = (q.x - 533. + 213.*c) / (269. + 91.*c);
  }
  float a = asin(s);
  float w = smoothstep(-.12, -.08, u) * (1. - smoothstep(.985, 1.03, u)) * (1. - smoothstep(1.2, 1.42, abs(a)));
  vec4 moving = vec4(0.);
  if (blur < .02) moving = tread(u, a, phase);
  else { for (int k = 0; k < 9; k++) moving += tread(u, a, phase + (float(k) - 4.)/8.*blur); moving /= 9.; }
  color = mix(still, moving, w);
  color.rgb *= 1. + .3 * w * exp(-pow((a - light)/.4, 2.));
}`;

function createRenderer(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uniforms = {
    phase: gl.getUniformLocation(program, "phase"),
    blur: gl.getUniformLocation(program, "blur"),
    light: gl.getUniformLocation(program, "light"),
  };
  return (phase: number, blur: number, light: number) => {
    const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 1.75));
    if (size && canvas.width !== size) canvas.width = canvas.height = size;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniforms.phase, phase);
    gl.uniform1f(uniforms.blur, blur);
    gl.uniform1f(uniforms.light, light);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

// Velocidades en bloques del dibujo por segundo.
const IDLE = 1.3;
const HOVER = 5;
const ARRIVAL = 26;

export function TireStudio({ src, alt, model, children }: { src?: string; alt: string; model: string; children: ReactNode }) {
  const reduced = useCalmMotion();
  const studio = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const road = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const [rolling, setRolling] = useState(false);
  const rollable = Boolean(src?.endsWith(ROLLABLE));

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spring = { stiffness: 90, damping: 18 };
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-11, 11]), spring);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [7, -7]), spring);
  const ghostX = useSpring(useTransform(pointerX, [-1, 1], [16, -16]), spring);

  useEffect(() => {
    if (reduced || !src) return;
    let frame = 0;
    let last = 0;
    let phase = 0;
    let speed = ARRIVAL;
    let light = 0.5;
    let visible = true;
    let lastScroll = window.scrollY;
    let draw: ReturnType<typeof createRenderer> = null;
    let cancelled = false;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const scrolled = Math.abs(window.scrollY - lastScroll);
      lastScroll = window.scrollY;
      const target = (hovering.current ? HOVER : IDLE) + Math.min(14, scrolled * 0.5);
      speed += (target - speed) * Math.min(1, delta * 2.1);
      phase += speed * delta;
      light += (0.5 - pointerY.get() * 0.7 - light) * Math.min(1, delta * 4);
      draw?.(phase, Math.min(1.5, Math.max(0, speed - 4) * 0.11), light);
      if (orbit.current) orbit.current.style.rotate = `${(phase * 9.28) % 360}deg`;
      if (road.current) road.current.style.backgroundPositionX = `${(phase * 46) % 184}px`;
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
    if (studio.current) observer.observe(studio.current);
    document.addEventListener("visibilitychange", run);

    const surface = canvas.current;
    const image = photo.current;
    const lost = (event: Event) => { event.preventDefault(); draw = null; setRolling(false); };
    surface?.addEventListener("webglcontextlost", lost);
    if (rollable && surface && image) {
      image.decode().then(() => {
        if (cancelled) return;
        draw = createRenderer(surface, image);
        setRolling(Boolean(draw));
      }).catch(() => { /* La fotografía fija sigue visible. */ });
    }
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", run);
      surface?.removeEventListener("webglcontextlost", lost);
    };
  }, [src, rollable, reduced, pointerY]);

  const float = reduced ? undefined : { duration: 4.8, repeat: Infinity, ease: "easeInOut" as const };
  return (
    <div
      ref={studio}
      className="tire-studio"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        pointerX.set(((event.clientX - box.left) / box.width) * 2 - 1);
        pointerY.set(((event.clientY - box.top) / box.height) * 2 - 1);
        hovering.current = true;
      }}
      onPointerLeave={() => { hovering.current = false; pointerX.set(0); pointerY.set(0); }}
    >
      <motion.div
        className="tire-orbit"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease }}
      >
        <div ref={orbit} className="tire-orbit-ring" />
      </motion.div>
      <motion.span
        className="studio-model"
        aria-hidden="true"
        style={{ x: ghostX }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.1, delay: 0.5 }}
      >
        {model}
      </motion.span>
      <div ref={road} className="tire-road" aria-hidden="true" />
      {src && (
        <motion.div
          className="studio-product-frame"
          key={src}
          initial={{ opacity: 0, x: "58%", y: -70, scale: 0.58, rotate: 10 }}
          animate={{ opacity: 1, x: "0%", y: 0, scale: 1, rotate: 0 }}
          transition={{ duration: 1.7, delay: 0.15, ease, opacity: { duration: 0.35, delay: 0.15 } }}
        >
          <motion.div
            className="tire-shadow"
            aria-hidden="true"
            animate={float && { scaleX: [1, 0.9, 1], opacity: [1, 0.66, 1] }}
            transition={float}
          />
          <motion.div className="tire-tilt" style={{ rotateX, rotateY }}>
            <motion.div
              className={`tire-body ${rolling ? "is-rolling" : ""}`}
              initial={{ rotate: -8 }}
              animate={float ? { y: [0, -13, 0], rotate: [-8, -5, -8] } : { rotate: -8 }}
              transition={float}
            >
              <img ref={photo} className="studio-product" src={src} alt={alt} fetchPriority="high" />
              {rollable && <canvas ref={canvas} aria-hidden="true" />}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
      {children}
    </div>
  );
}
