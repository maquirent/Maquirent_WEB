"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useSite, useText } from "./site-provider";
import { RevealTitle } from "./motion-kit";

const MotionLink = motion.create(Link);
const enter = (delay = 0, y = 18) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const oauthMessages: Record<string, string> = {
  google_unavailable: "El acceso con Google aún no está disponible. Intenta con correo y contraseña.",
  google_cancelled: "Se canceló el acceso con Google.",
  google_failed: "No se pudo completar el acceso con Google. Inténtalo de nuevo.",
  not_authorized: "Esta cuenta de Google no tiene acceso al panel de Maquirent.",
};

export function Login() {
  const { data } = useSite();
  const text = useText();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error) setMessage(oauthMessages[error] ?? "No se pudo iniciar sesión.");
  }, []);

  return <MotionConfig reducedMotion="user"><main className="login-page">
    <motion.div className="login-visual" data-section="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.65 }}>
      <motion.img src={text("login.image")} alt="Maquinaria de Maquirent" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}/>
      <div className="login-overlay"/>
      <MotionLink href="/" className="login-brand" {...enter(0.1, -12)}><img src={data.contact.logo} alt="Maquirent" width="195" height="110"/></MotionLink>
      <div className="login-visual-copy"><motion.span {...enter(0.18)}>{text("login.kicker")}</motion.span><RevealTitle as="h1" lines={text("login.title")} accent={text("login.accent")} delay={0.26}/><motion.p className="multiline" {...enter(0.5)}>{text("login.description")}</motion.p></div>
      <motion.span className="login-visual-footer" {...enter(0.55, 12)}>MAQUINARIA Y TRANSPORTE EN RENTA</motion.span>
    </motion.div>
    <motion.div className="login-form-side" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.65, delay: 0.08 }}>
      <MotionLink href="/" className="back-link" {...enter(0.15, 12)}><ArrowLeft size={17}/>Volver al sitio web</MotionLink>
      <div className="login-form-container">
        <motion.span className="demo-pill" {...enter(0.2)}><span/>ACCESO DE LA EMPRESA</motion.span>
        <motion.div className="login-icon" {...enter(0.27)}><LockKeyhole size={24}/></motion.div>
        <motion.h2 {...enter(0.34)}>Bienvenido de nuevo.</motion.h2>
        <motion.p {...enter(0.4)}>Accede al panel de administración de Maquirent.</motion.p>
        <motion.a className="login-google-button" href="/api/auth/google" aria-label="Continuar con Google" {...enter(0.46)}>
          <svg viewBox="0 0 48 48" width="21" height="21" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.83 7.18l7.73 6C44.35 38.03 46.98 31.9 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.77-4.59l-7.98-6.2A23.86 23.86 0 0 0 0 24c0 3.87.93 7.51 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6C30.03 37.65 27.3 38.5 24 38.5c-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          Continuar con Google
        </motion.a>
        <motion.div className="login-divider" {...enter(0.5)}><span>o ingresa con tu correo</span></motion.div>
        <motion.form {...enter(0.54)} onSubmit={async event => {
          event.preventDefault();
          if (busy) return;
          setBusy(true);
          setMessage("");
          const fields = new FormData(event.currentTarget);
          try {
            const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: fields.get("email"), password: fields.get("password") }) });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error);
            window.location.assign("/dashboard");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "No se pudo iniciar sesión.");
            setBusy(false);
          }
        }}>
          <label>Correo electrónico<div className="input-icon"><Mail size={17}/><input name="email" type="email" placeholder="Tu correo de empresa" autoComplete="username" required maxLength={254}/></div></label>
          <label>Contraseña<div className="input-icon"><LockKeyhole size={17}/><input name="password" aria-label="Contraseña" type={show ? "text" : "password"} placeholder="Ingresa tu contraseña" autoComplete="current-password" required maxLength={200}/><button type="button" aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} onClick={() => setShow(!show)}>{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></label>
          <button className="button button-yellow" type="submit" disabled={busy}>{busy ? "Iniciando sesión…" : "Iniciar sesión"}<ArrowUpRight size={18}/></button>
          <AnimatePresence initial={false}>{message && <motion.p className="login-notice" role="alert" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>{message}</motion.p>}</AnimatePresence>
        </motion.form>
        <motion.p className="login-demo-note" {...enter(0.62)}><ShieldCheck size={16}/>Acceso exclusivo para el personal autorizado.</motion.p>
        <motion.p className="login-help" {...enter(0.68)}>¿Necesitas acceso? Comunícate con el administrador de Maquirent.</motion.p>
      </div>
      <motion.p className="login-footer" {...enter(0.7)}>© 2026 Maquirent · Acceso de la empresa</motion.p>
    </motion.div>
  </main></MotionConfig>;
}
