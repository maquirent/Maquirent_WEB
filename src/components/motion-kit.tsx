"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ease } from "./animation";

/**
 * Preferencia de movimiento reducido, leída después de hidratar: el servidor no
 * la conoce y usarla en el primer render produciría HTML distinto.
 */
export function useCalmMotion() {
  const preference = useReducedMotion();
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(Boolean(preference)), [preference]);
  return calm;
}

const headings = { h1: motion.h1, h2: motion.h2, h3: motion.h3 };
const word = {
  hidden: { y: "112%" },
  visible: { y: "0%", transition: { duration: 0.85, ease } },
};

/**
 * Título que aparece palabra por palabra desde una máscara. Respeta los saltos
 * de línea escritos en el panel. Al terminar deja el texto estático, así las
 * ediciones en la vista previa no repiten la animación.
 */
export function RevealTitle({
  as = "h2",
  lines,
  accent,
  delay = 0,
  className,
}: {
  as?: "h1" | "h2" | "h3";
  lines: string;
  /** Última línea en el color de marca. */
  accent?: string;
  delay?: number;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  const Heading = headings[as];
  const Static = as;
  const rows = [
    ...lines.split("\n").map((value) => ({ value, accent: false })),
    ...(accent ? [{ value: accent, accent: true }] : []),
  ].filter((row) => row.value.trim());

  const render = (animated: boolean) =>
    rows.map((row, index) => {
      const Line = row.accent ? "em" : "span";
      return (
        <Line className="title-line" key={index}>
          {index > 0 && " "}
          {row.value.trim().split(/\s+/).map((value, position) => (
            <span key={position}>
              {position > 0 && " "}
              <span className="title-word">
                {animated ? <motion.span variants={word}>{value}</motion.span> : <span>{value}</span>}
              </span>
            </span>
          ))}
        </Line>
      );
    });

  if (done) return <Static className={className}>{render(false)}</Static>;
  return (
    <Heading
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}
      onAnimationComplete={() => setDone(true)}
    >
      {render(true)}
    </Heading>
  );
}

/** Fotografía que se descubre de abajo hacia arriba mientras la imagen se asienta. */
export function ImageReveal({
  src,
  alt,
  className = "",
  delay = 0,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  delay?: number;
  children?: ReactNode;
}) {
  return (
    <motion.div
      className={`image-reveal ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
    >
      <motion.div
        className="image-reveal-mask"
        variants={{ hidden: { clipPath: "inset(100% 0% 0% 0%)" }, visible: { clipPath: "inset(0% 0% 0% 0%)" } }}
        transition={{ duration: 1, delay, ease }}
      >
        <motion.div
          className="image-reveal-scale"
          variants={{ hidden: { scale: 1.22 }, visible: { scale: 1 } }}
          transition={{ duration: 1.35, delay, ease }}
        >
          <img src={src} alt={alt} loading="lazy" />
        </motion.div>
      </motion.div>
      {children}
    </motion.div>
  );
}

/** Desplaza su contenido más lento que la página. `strength` es un porcentaje de su altura. */
export function Parallax({ children, className, strength = 8 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);
  return (
    <div ref={ref} className={className}>
      <motion.div className="parallax-layer" style={{ y: reduced ? 0 : y, scale: 1 + (strength * 2) / 100 }}>
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

/** Número que cuenta hasta su nuevo valor cada vez que cambia. */
export function AnimatedNumber({ value, format }: { value: number; format: (value: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  const reduced = useCalmMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node || previous.current === value) return;
    const controls = animate(previous.current, value, {
      duration: reduced ? 0 : 0.6,
      ease,
      onUpdate: (latest) => { node.textContent = format(Math.round(latest)); },
      onComplete: () => { node.textContent = format(value); },
    });
    previous.current = value;
    return () => controls.stop();
  }, [value, format, reduced]);
  return <span ref={ref}>{format(value)}</span>;
}
