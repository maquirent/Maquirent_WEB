import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publicSupabaseConfig } from "@/lib/supabase/config";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config=publicSupabaseConfig();
  if (!config) return response;
  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" },
    cookies: { getAll: () => request.cookies.getAll(), setAll: items => { items.forEach(({name,value}) => request.cookies.set(name,value)); response = NextResponse.next({ request }); items.forEach(({name,value,options}) => response.cookies.set(name,value,options)); } },
  });
  await supabase.auth.getUser();
  response.headers.set("Cache-Control","private, no-store");
  return response;
}
export const config = { matcher: ["/dashboard/:path*", "/api/auth/:path*", "/api/site", "/api/media", "/api/inquiries"] };
