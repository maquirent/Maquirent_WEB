import { createHmac } from "node:crypto";
import { inquirySchema } from "@/lib/validation";
import { serviceClient } from "@/lib/supabase/server";
import { errorResponse, HttpError, jsonBody, sameOrigin } from "@/lib/http";
import { appEnvironment } from "@/lib/supabase/config";
export async function POST(request: Request) {
  try {
    sameOrigin(request); const form=inquirySchema.parse(await jsonBody(request,8000));
    if(form.website) return Response.json({ok:true});
    const key=appEnvironment()==="DEV"?process.env.INQUIRY_DEV_HASH_SECRET:process.env.INQUIRY_PROD_HASH_SECRET;
    if(!key) throw new HttpError(503,"El formulario está temporalmente fuera de servicio. Puedes contactarnos por WhatsApp.");
    const ip=request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const hash=createHmac("sha256",key).update(ip).digest("hex");
    const {error}=await serviceClient().rpc("submit_maquirent_inquiry",{inquiry:form,client_hash:hash});
    if(error) throw new HttpError(error.code==="P0001"?429:503,error.code==="P0001"?"Ya recibimos tus consultas. Espera unos minutos antes de enviar otra.":"No pudimos guardar tu consulta. Intenta de nuevo o escríbenos por WhatsApp.");
    return Response.json({ok:true});
  } catch(error){return errorResponse(error);}
}
