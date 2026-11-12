import { createClient } from "@supabase/supabase-js";

export function activeEnvironment({ productionAllowed = false } = {}) {
  const environment = process.env.NEXT_PUBLIC_APP_ENV;
  if (environment !== "DEV" && environment !== "PROD") throw new Error("NEXT_PUBLIC_APP_ENV debe ser DEV o PROD.");
  if (environment === "PROD" && !productionAllowed) throw new Error("Este comando solo opera en DEV. Usa el comando PROD explícito para producción.");
  const url = process.env[`NEXT_PUBLIC_SUPABASE_${environment}_URL`];
  const publishable = process.env[`NEXT_PUBLIC_SUPABASE_${environment}_PUBLISHABLE_KEY`];
  const secret = process.env[`SUPABASE_${environment}_SERVICE_ROLE_KEY`];
  const database = process.env[`DATABASE_${environment}_URL`];
  if (!url || !publishable || !secret) throw new Error(`Faltan las credenciales de Supabase ${environment}.`);
  const parsed = new URL(url);
  const projectRef = parsed.hostname.match(/^([a-z0-9-]+)\.supabase\.co$/)?.[1];
  if (parsed.protocol !== "https:" || !projectRef) throw new Error(`URL de Supabase ${environment} inválida.`);
  if (secret.startsWith("eyJ")) {
    const payload = JSON.parse(Buffer.from(secret.split(".")[1], "base64url").toString());
    if (payload.ref && payload.ref !== projectRef) throw new Error("La clave de servidor no pertenece al proyecto activo.");
  }
  return { environment, url, publishable, secret, database, projectRef };
}

export function activeDatabase(config) {
  if (!config.database) throw new Error(`Agrega DATABASE_${config.environment}_URL a .env.local.`);
  const parsed = new URL(config.database);
  const isPooler = parsed.hostname.endsWith(".pooler.supabase.com") && parsed.username === `postgres.${config.projectRef}`;
  const isDirect = parsed.hostname === `db.${config.projectRef}.supabase.co` && parsed.username === "postgres";
  if (!isPooler && !isDirect) throw new Error("La conexión PostgreSQL no corresponde al proyecto Supabase activo. Copia la URI exacta desde Connect.");
  if (!["postgres:", "postgresql:"].includes(parsed.protocol)) throw new Error("La URL de base de datos debe usar PostgreSQL.");
  return config.database;
}

export function adminClient(config) {
  return createClient(config.url, config.secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
