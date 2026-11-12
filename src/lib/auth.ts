import "server-only";
import { serverClient, supabaseConfigured } from "./supabase/server";
import { HttpError } from "./http";
export async function requireAdmin() {
  if (!supabaseConfigured()) throw new HttpError(503,"El acceso de la empresa está en configuración.");
  const supabase = await serverClient();
  const { data: {user}, error } = await supabase.auth.getUser();
  if (error || !user) throw new HttpError(401,"Inicia sesión para continuar.");
  const { data: allowed, error: roleError } = await supabase.rpc("is_maquirent_admin");
  if (roleError) throw new HttpError(503,"Falta preparar la base de datos del sitio.");
  if (allowed !== true) throw new HttpError(403,"Tu cuenta no tiene acceso al panel de Maquirent.");
  return { user, supabase };
}
