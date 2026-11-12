import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/server";
import { errorResponse, HttpError, sameOrigin } from "@/lib/http";
export async function POST(request: Request) {
  try {
    sameOrigin(request); await requireAdmin();
    if(Number(request.headers.get("content-length"))>5_300_000) throw new HttpError(413,"La imagen debe pesar como máximo 5 MB.");
    const form=await request.formData(); const file=form.get("file");
    if(!(file instanceof File)||file.size>5_242_880||file.size<12) throw new HttpError(400,"Selecciona una imagen de hasta 5 MB.");
    const bytes=Buffer.from(await file.arrayBuffer());
    const png=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
    const webp=bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP";
    const type=png?"image/png":jpeg?"image/jpeg":webp?"image/webp":null;
    if(!type||file.type!==type) throw new HttpError(400,"Usa un archivo JPG, PNG o WebP válido.");
    const name=`${new Date().toISOString().slice(0,10)}/${randomUUID()}.${png?"png":jpeg?"jpg":"webp"}`;
    const client=serviceClient();const {error}=await client.storage.from("maquirent-media").upload(name,bytes,{contentType:type,upsert:false});
    if(error) throw new HttpError(503,"No se pudo subir la imagen. Verifica que Storage esté preparado.");
    return Response.json({url:client.storage.from("maquirent-media").getPublicUrl(name).data.publicUrl});
  } catch(error) {return errorResponse(error);}
}
