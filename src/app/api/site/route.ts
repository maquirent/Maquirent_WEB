import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { errorResponse, HttpError, jsonBody, sameOrigin } from "@/lib/http";
import { serverClient, supabaseConfigured } from "@/lib/supabase/server";
import { publicSiteSnapshot } from "@/lib/site-repository";
import { siteSchema } from "@/lib/validation";
import { withMachineryCatalog } from "@/lib/machinery-catalog";
export async function GET() {
  if (supabaseConfigured()) {
    const { data, error } = await (await serverClient()).rpc("get_maquirent_site");
    if (!error && data?.data) return Response.json({...data,data:withMachineryCatalog(data.data),ready:true},{headers:{"Cache-Control":"private, no-store"}});
  }
  return Response.json(await publicSiteSnapshot(),{headers:{"Cache-Control":"private, no-store"}});
}
export async function PUT(request: Request) {
  try {
    sameOrigin(request); const {supabase} = await requireAdmin();
    const body = z.object({ data: siteSchema, revision: z.number().int().min(1) }).parse(await jsonBody(request));
    const {data,error} = await supabase.rpc("save_maquirent_site",{document:body.data,expected_revision:body.revision});
    if(error) { if(error.code === "40001") throw new HttpError(409,"Otro usuario actualizó el sitio. Recarga los datos antes de guardar nuevamente."); throw new HttpError(503,"No se pudieron guardar los cambios. Intenta nuevamente."); }
    return Response.json({revision:data},{headers:{"Cache-Control":"no-store"}});
  } catch(error) { return errorResponse(error); }
}
