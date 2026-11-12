"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useSite } from "./site-provider";

const oauthMessages: Record<string, string> = {
  google_unavailable: "El acceso con Google aún no está disponible. Intenta con correo y contraseña.",
  google_cancelled: "Se canceló el acceso con Google.",
  google_failed: "No se pudo completar el acceso con Google. Inténtalo de nuevo.",
  not_authorized: "Esta cuenta de Google no tiene acceso al panel de Maquirent.",
};

export function Login() {
  const { data } = useSite();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error) setMessage(oauthMessages[error] ?? "No se pudo iniciar sesión.");
  }, []);

  return <main className="login-page">
    <div className="login-visual">
      <img src="/images/excavadoras.jpg" alt="Maquinaria de Maquirent"/>
      <div className="login-overlay"/>
      <Link href="/" className="login-brand"><img src={data.contact.logo} alt="Maquirent" width="195" height="110"/></Link>
      <div className="login-visual-copy"><span>MAQUIRENT / GUATEMALA</span><h1>GRANDES PROYECTOS.<br/><em>UN MISMO EQUIPO.</em></h1><p>Tu empresa en movimiento.<br/>Tu contenido, bajo control.</p></div>
      <span className="login-visual-footer">MAQUINARIA Y TRANSPORTE EN RENTA</span>
    </div>
    <div className="login-form-side">
      <Link href="/" className="back-link"><ArrowLeft size={17}/>Volver al sitio web</Link>
      <div className="login-form-container">
        <span className="demo-pill"><span/>ACCESO DE LA EMPRESA</span>
        <div className="login-icon"><LockKeyhole size={24}/></div>
        <h2>Bienvenido de nuevo.</h2>
        <p>Accede al panel de administración de Maquirent.</p>
        <a className="login-google-button" href="/api/auth/google" aria-label="Continuar con Google">
          <svg viewBox="0 0 48 48" width="21" height="21" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.83 7.18l7.73 6C44.35 38.03 46.98 31.9 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.77-4.59l-7.98-6.2A23.86 23.86 0 0 0 0 24c0 3.87.93 7.51 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6C30.03 37.65 27.3 38.5 24 38.5c-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          Continuar con Google
        </a>
        <div className="login-divider"><span>o ingresa con tu correo</span></div>
        <form onSubmit={async event => {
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
          {message && <p className="login-notice" role="alert">{message}</p>}
        </form>
        <p className="login-demo-note"><ShieldCheck size={16}/>Acceso exclusivo para el personal autorizado.</p>
        <p className="login-help">¿Necesitas acceso? Comunícate con el administrador de Maquirent.</p>
      </div>
      <p className="login-footer">© 2026 Maquirent · Acceso de la empresa</p>
    </div>
  </main>;
}
