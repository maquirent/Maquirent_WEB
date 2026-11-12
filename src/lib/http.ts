import "server-only";
import { ZodError } from "zod";
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.slice(0, -1);
  if (!origin || !host || origin !== `${protocol}://${host}`) {
    throw new HttpError(403, "La solicitud no es válida. Recarga la página e intenta de nuevo.");
  }
}
export async function jsonBody(request: Request, limit = 1_000_000) {
  if (!request.headers.get("content-type")?.includes("application/json")) throw new HttpError(415,"Envía los datos como JSON.");
  const reader = request.body?.getReader(); if (!reader) throw new HttpError(400,"Faltan los datos.");
  const chunks: Uint8Array[] = []; let length = 0;
  while (true) { const { done, value } = await reader.read(); if (done) break; length += value.length; if (length > limit) { await reader.cancel(); throw new HttpError(413,"La solicitud es demasiado grande."); } chunks.push(value); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw new HttpError(400,"El contenido no es válido."); }
}
export function errorResponse(error: unknown) {
  if (error instanceof ZodError) return Response.json({error:error.issues[0]?.message || "Revisa los datos del formulario."},{status:400});
  if (error instanceof HttpError) return Response.json({error:error.message},{status:error.status});
  console.error("Maquirent request failed:", error instanceof Error ? error.name : "UnknownError");
  return Response.json({error:"No se pudo completar la solicitud. Intenta nuevamente."},{status:500});
}
