import { serverClient } from "@/lib/supabase/server";
import { errorResponse, sameOrigin } from "@/lib/http";
export async function POST(request: Request) { try { sameOrigin(request); await (await serverClient()).auth.signOut(); return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}}); } catch(error) { return errorResponse(error); } }
