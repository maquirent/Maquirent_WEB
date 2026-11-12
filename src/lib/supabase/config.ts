export type AppEnvironment = "DEV" | "PROD";

export function appEnvironment(): AppEnvironment {
  const value = process.env.NEXT_PUBLIC_APP_ENV;
  if (value !== "DEV" && value !== "PROD") {
    throw new Error("NEXT_PUBLIC_APP_ENV debe ser DEV o PROD.");
  }
  if (value === "PROD" && process.env.NODE_ENV === "development") {
    throw new Error("El servidor de desarrollo no puede utilizar las credenciales PROD.");
  }
  if (value === "DEV" && process.env.VERCEL_ENV === "production") {
    throw new Error("El despliegue de producción debe utilizar las credenciales PROD.");
  }
  return value;
}

export function publicSupabaseConfig() {
  const environment = appEnvironment();
  const url = environment === "DEV"
    ? process.env.NEXT_PUBLIC_SUPABASE_DEV_URL
    : process.env.NEXT_PUBLIC_SUPABASE_PROD_URL;
  const key = environment === "DEV"
    ? process.env.NEXT_PUBLIC_SUPABASE_DEV_PUBLISHABLE_KEY
    : process.env.NEXT_PUBLIC_SUPABASE_PROD_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || !/^([a-z0-9-]+)\.supabase\.co$/.test(parsed.hostname)) {
    throw new Error(`URL de Supabase ${environment} inválida.`);
  }
  const otherUrl = environment === "DEV"
    ? process.env.NEXT_PUBLIC_SUPABASE_PROD_URL
    : process.env.NEXT_PUBLIC_SUPABASE_DEV_URL;
  if (otherUrl && new URL(otherUrl).hostname === parsed.hostname) {
    throw new Error("DEV y PROD deben usar proyectos Supabase distintos.");
  }
  return { environment, url, key, projectRef: parsed.hostname.split(".")[0] };
}
