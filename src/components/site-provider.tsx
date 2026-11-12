"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SiteData } from "@/lib/data";
import type { SiteSnapshot } from "@/lib/site-repository";
type SiteContext = { data: SiteData; ready: boolean; saving: boolean; save:(value:SiteData)=>Promise<boolean>; refresh:()=>Promise<void>; notify:(message:string)=>void };
const Context=createContext<SiteContext|null>(null);
export function SiteProvider({children,initial}:{children:ReactNode;initial:SiteSnapshot}){
  const [data,setData]=useState(initial.data);const [ready,setReady]=useState(initial.ready);const [saving,setSaving]=useState(false);const [toast,setToast]=useState("");const revision=useRef(initial.revision);const inflight=useRef(false);const pathname=usePathname();
  const refresh=useCallback(async()=>{try{const r=await fetch("/api/site",{cache:"no-store"});if(!r.ok)throw new Error();const next=await r.json();if(next.data){setData(next.data);revision.current=next.revision;setReady(next.ready);}}catch{setToast("No se pudieron actualizar los datos. Intenta nuevamente.");}},[]);
  useEffect(()=>{void refresh();const onFocus=()=>{if(!pathname.startsWith("/dashboard"))void refresh();};window.addEventListener("focus",onFocus);return()=>window.removeEventListener("focus",onFocus);},[pathname,refresh]);
  useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(""),6000);return()=>window.clearTimeout(timer);},[toast]);
  async function save(value:SiteData){
    if(inflight.current)return false;
    if(!ready){setToast("Falta completar la configuración de la base de datos.");return false;}
    inflight.current=true;setSaving(true);
    try{const r=await fetch("/api/site",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:value,revision:revision.current})});const result=await r.json();if(!r.ok)throw new Error(result.error||"No se pudieron guardar los cambios.");setData(value);revision.current=result.revision;setToast("Cambios guardados en el sitio.");return true;}catch(error){setToast(error instanceof Error?error.message:"No se pudieron guardar los cambios.");return false;}finally{inflight.current=false;setSaving(false);}
  }
  return <Context.Provider value={{data,ready,saving,save,refresh,notify:setToast}}>{children}{toast&&<div className="toast" role="status">{toast}</div>}</Context.Provider>;
}
export function useSite(){const context=useContext(Context);if(!context)throw new Error("SiteProvider is required");return context;}
export function whatsappLink(number:string,message="Hola, me gustaría cotizar un proyecto con Maquirent."){return `https://wa.me/${number.replace(/\D/g,"")}?text=${encodeURIComponent(message)}`;}
