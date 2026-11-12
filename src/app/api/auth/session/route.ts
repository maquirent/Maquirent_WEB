import { requireAdmin } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
export async function GET() { try { const {user}=await requireAdmin(); return Response.json({email:user.email},{headers:{"Cache-Control":"no-store"}}); } catch(error) { return errorResponse(error); } }
