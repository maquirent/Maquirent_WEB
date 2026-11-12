import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { appEnvironment, publicSupabaseConfig } from "./config";

export function supabaseConfigured() { return Boolean(publicSupabaseConfig()); }
export async function serverClient() {
  const config = publicSupabaseConfig();
  if (!config) throw new Error("Faltan las credenciales públicas de Supabase.");
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" },
    cookies: { getAll: () => jar.getAll(), setAll: (items) => { try { items.forEach(({name,value,options}) => jar.set(name,value,options)); } catch { /* Proxy refreshes cookies during Server Component rendering. */ } } },
  });
}
export function publicClient() { const config=publicSupabaseConfig(); if(!config)throw new Error("Faltan las credenciales públicas de Supabase."); return createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } }); }
export function serviceClient() {
  const config=publicSupabaseConfig();if(!config)throw new Error("Faltan las credenciales públicas de Supabase.");
  const key=appEnvironment()==="DEV"?process.env.SUPABASE_DEV_SERVICE_ROLE_KEY:process.env.SUPABASE_PROD_SERVICE_ROLE_KEY;
  if(!key)throw new Error(`Falta la clave de servidor de Supabase ${config.environment}.`);
  if(key.startsWith("eyJ")){
    try {const payload=JSON.parse(Buffer.from(key.split(".")[1],"base64url").toString());if(payload.ref&&payload.ref!==config.projectRef)throw new Error("La clave de servidor no corresponde al proyecto Supabase activo.");}catch(error){if(error instanceof Error&&error.message.includes("no corresponde"))throw error;}
  }
  return createClient(config.url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
