import { serverClient, supabaseConfigured } from "@/lib/supabase/server";
import { errorResponse, HttpError, jsonBody, sameOrigin } from "@/lib/http";
import { loginSchema } from "@/lib/validation";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    if(!supabaseConfigured()) throw new HttpError(503,"El acceso de la empresa está en configuración.");
    const {email,password}=loginSchema.parse(await jsonBody(request,2000));
    const supabase=await serverClient();
    const {error}=await supabase.auth.signInWithPassword({email,password});
    if(error) throw new HttpError(error.status===429?429:401,error.status===429?"Espera un momento antes de volver a intentarlo.":"Revisa tu correo y contraseña.");
    const {data:allowed,error:roleError}=await supabase.rpc("is_maquirent_admin");
    if(roleError||allowed!==true){await supabase.auth.signOut();throw new HttpError(403,"Tu cuenta no tiene acceso al panel de Maquirent.");}
    return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  } catch(error) { return errorResponse(error); }
}
