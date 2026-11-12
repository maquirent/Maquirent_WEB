import "server-only";
import { appEnvironment } from "./supabase/config";

export function authOrigin(requestUrl: string) {
  const incoming = new URL(requestUrl);
  const configured = appEnvironment() === "DEV"
    ? process.env.NEXT_PUBLIC_APP_DEV_URL
    : process.env.NEXT_PUBLIC_APP_PROD_URL;
  if (!configured) throw new Error("Falta la URL de la aplicación activa.");
  const expected = new URL(configured);
  if (appEnvironment() === "DEV" &&
    ["localhost", "127.0.0.1"].includes(incoming.hostname) &&
    ["3000", "3001"].includes(incoming.port)) {
    return incoming.origin;
  }
  return expected.origin;
}
