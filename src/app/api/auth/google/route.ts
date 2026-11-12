import { NextResponse } from "next/server";
import { authOrigin } from "@/lib/auth-origin";
import { publicSupabaseConfig } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const origin = authOrigin(request.url);
  try {
    const config = publicSupabaseConfig();
    if (!config) throw new Error("Falta configurar Supabase.");
    const settings = await fetch(`${config.url}/auth/v1/settings`, {
      headers: { apikey: config.key },
      cache: "no-store",
    });
    if (!settings.ok || (await settings.json()).external?.google !== true) {
      throw new Error("El proveedor Google aún no está habilitado.");
    }
    const supabase = await serverClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/api/auth/callback`,
        skipBrowserRedirect: true,
      },
    });
    if (error || !data.url) throw error ?? new Error("Google no devolvió una URL de acceso.");
    return NextResponse.redirect(data.url);
  } catch {
    return NextResponse.redirect(`${origin}/login?error=google_unavailable`);
  }
}
