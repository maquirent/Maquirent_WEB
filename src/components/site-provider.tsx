"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SiteData } from "@/lib/data";
import { contentText } from "@/lib/page-content";
import { typographyVariables } from "@/lib/typography";
import type { SiteSnapshot } from "@/lib/site-repository";

type SiteContext = {
  data: SiteData;
  ready: boolean;
  saving: boolean;
  save: (value: SiteData) => Promise<boolean>;
  refresh: () => Promise<void>;
  notify: (message: string) => void;
};

// Mensajes entre el panel y la vista previa (un iframe del propio sitio).
export const PREVIEW_READY = "maquirent:preview-ready";
export const PREVIEW_DATA = "maquirent:preview-data";
export type PreviewMessage = { type: typeof PREVIEW_DATA; data: SiteData; section?: string };

const Context = createContext<SiteContext | null>(null);

export function SiteProvider({ children, initial }: { children: ReactNode; initial: SiteSnapshot }) {
  const [data, setData] = useState(initial.data);
  const [ready, setReady] = useState(initial.ready);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const revision = useRef(initial.revision);
  const inflight = useRef(false);
  const previewing = useRef(false);
  const pathname = usePathname();

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/site", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const next = await response.json();
      if (next.data && !previewing.current) {
        setData(next.data);
        revision.current = next.revision;
        setReady(next.ready);
      }
    } catch {
      setToast("No se pudieron actualizar los datos. Intenta nuevamente.");
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onFocus = () => { if (!pathname.startsWith("/dashboard")) void refresh(); };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [pathname, refresh]);

  // Dentro del panel, la vista previa muestra el borrador sin guardarlo.
  useEffect(() => {
    if (window.parent === window) return;
    const receive = (event: MessageEvent<PreviewMessage>) => {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== PREVIEW_DATA) return;
      previewing.current = true;
      setData(event.data.data);
      const section = event.data.section;
      if (section) {
        // scrollTo en lugar de scrollIntoView: este último también movería el panel.
        window.requestAnimationFrame(() => {
          const target = document.querySelector(`[data-section="${CSS.escape(section)}"]`);
          const header = document.querySelector(".site-header")?.clientHeight ?? 0;
          window.scrollTo({ top: target ? target.getBoundingClientRect().top + window.scrollY - header : 0, behavior: "smooth" });
        });
      }
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, [pathname]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function save(value: SiteData) {
    if (inflight.current) return false;
    if (!ready) { setToast("Falta completar la configuración de la base de datos."); return false; }
    inflight.current = true;
    setSaving(true);
    try {
      const response = await fetch("/api/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: value, revision: revision.current }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudieron guardar los cambios.");
      setData(value);
      revision.current = result.revision;
      setToast("Cambios guardados en el sitio.");
      return true;
    } catch (error) {
      setToast(error instanceof Error ? error.message : "No se pudieron guardar los cambios.");
      return false;
    } finally {
      inflight.current = false;
      setSaving(false);
    }
  }

  return (
    <Context.Provider value={{ data, ready, saving, save, refresh, notify: setToast }}>
      <div className="type-scope" style={typographyVariables(data.typography) as CSSProperties}>
        {children}
        {toast && <div className="toast" role="status">{toast}</div>}
      </div>
    </Context.Provider>
  );
}

export function useSite() {
  const context = useContext(Context);
  if (!context) throw new Error("SiteProvider is required");
  return context;
}

/** Lee los textos e imágenes editables registrados en page-content.ts. */
export function useText() {
  const { data } = useSite();
  return (key: string) => contentText(data, key);
}

export function whatsappLink(number: string, message = "Hola, me gustaría cotizar un proyecto con Maquirent.") {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
