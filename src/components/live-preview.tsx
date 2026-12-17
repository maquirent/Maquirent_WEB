"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ExternalLink, Monitor, Smartphone, X } from "lucide-react";
import type { SiteData } from "@/lib/data";
import { PREVIEW_DATA, PREVIEW_READY, type PreviewMessage } from "./site-provider";
import styles from "./editor.module.css";

const devices = {
  desktop: { width: 1366, height: 1060, label: "Computadora", icon: Monitor },
  mobile: { width: 390, height: 780, label: "Celular", icon: Smartphone },
} as const;

/** Columna fija en computadora; en pantallas pequeñas se abre a pantalla completa. */
export function PreviewSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.documentElement.classList.add("is-locked");
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("is-locked");
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return (
    <div className={`${styles.sheet} ${open ? styles.sheetOpen : ""}`}>
      <button type="button" className={styles.sheetClose} onClick={onClose}><X size={20} /> Cerrar y seguir editando</button>
      {children}
    </div>
  );
}

/** Muestra la página real con el borrador actual. Nada se publica hasta guardar. */
export function LivePreview({ path, data, focus }: { path: string; data: SiteData; focus?: { section: string; at: number } }) {
  const [device, setDevice] = useState<keyof typeof devices>("desktop");
  const [width, setWidth] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(data);
  latest.current = data;

  const send = useCallback((section?: string) => {
    const message: PreviewMessage = { type: PREVIEW_DATA, data: latest.current, section };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, []);

  useEffect(() => {
    const ready = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === frame.current?.contentWindow && event.data?.type === PREVIEW_READY) send();
    };
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, [send]);

  useEffect(() => {
    const timer = window.setTimeout(() => send(), 180);
    return () => window.clearTimeout(timer);
  }, [data, send]);

  useEffect(() => { if (focus) send(focus.section); }, [focus, send]);
  useEffect(() => { if (window.matchMedia("(max-width: 740px)").matches) setDevice("mobile"); }, []);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const size = devices[device];
  const scale = Math.min(1, width / size.width, device === "mobile" ? 0.82 : 1);
  return (
    <aside className={styles.preview} aria-label="Vista previa">
      <div className={styles.previewBar}>
        <strong>Vista previa en vivo</strong>
        <div role="group" aria-label="Tamaño de pantalla">
          {Object.entries(devices).map(([id, item]) => (
            <button key={id} type="button" title={item.label} aria-label={item.label} aria-pressed={device === id} onClick={() => setDevice(id as keyof typeof devices)}>
              <item.icon size={18} />
            </button>
          ))}
          <a href={path} target="_blank" rel="noreferrer" title="Abrir la página publicada" aria-label="Abrir la página publicada"><ExternalLink size={17} /></a>
        </div>
      </div>
      <div ref={stage} className={styles.stage} style={{ height: size.height * scale || undefined }}>
        {width > 0 && (
          <iframe
            ref={frame}
            key={path}
            src={path}
            title="Vista previa de la página"
            style={{ width: size.width, height: size.height, transform: `scale(${scale})`, marginLeft: Math.max(0, (width - size.width * scale) / 2) }}
          />
        )}
      </div>
      <p>Muestra tus cambios antes de guardarlos. El sitio público se actualiza al guardar.</p>
    </aside>
  );
}
