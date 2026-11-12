import { NextResponse } from "next/server";
import { authOrigin } from "@/lib/auth-origin";
import { serverClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const origin = authOrigin(request.url);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.redirect(`${origin}/login?error=google_cancelled`);
  try {
    const supabase = await serverClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    const [{ data: { user } }, { data: allowed, error: roleError }] = await Promise.all([
      supabase.auth.getUser(),
      supabase.rpc("is_maquirent_admin"),
    ]);
    if (roleError || !user || allowed !== true) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?error=not_authorized`);
    }
    return NextResponse.redirect(`${origin}/dashboard`);
  } catch {
    return NextResponse.redirect(`${origin}/login?error=google_failed`);
  }
}
