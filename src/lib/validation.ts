import { z } from "zod";
import { contentFields } from "./page-content";
import { publicSupabaseConfig } from "./supabase/config";
import { typographyLimits } from "./typography";

const asset = z.string().max(1500).refine((value) => {
  if (/^\/images\/[a-zA-Z0-9/_.-]+$/.test(value) && !value.includes("..")) return true;
  try { const url = new URL(value); const active = publicSupabaseConfig(); return Boolean(active && url.protocol === "https:" && url.hostname === new URL(active.url).hostname && url.pathname.startsWith("/storage/v1/object/public/maquirent-media/")); } catch { return false; }
}, "Selecciona una imagen de la biblioteca o sube un archivo.");
const httpUrl = z.url().max(1500).refine(value => /^https?:\/\//.test(value), "Usa un enlace http o https.");
const googleMapsEmbed = z.url().max(1500).refine(value => {
  try { const url = new URL(value); return url.protocol === "https:" && url.hostname === "www.google.com" && (url.pathname === "/maps/embed" || (url.pathname === "/maps" && url.searchParams.get("output") === "embed" && Boolean(url.searchParams.get("q")))); } catch { return false; }
}, "Pega el enlace del mapa insertado desde Google Maps.");
const text = (max: number) => z.string().trim().min(1).max(max);
export const tireSchema = z.object({ brand: text(50), model: text(50), size: text(50), loadIndex: text(30), plyRating: z.number().int().min(1).max(100), usage: text(100), originalImage: asset, offerImage: asset, construction: text(100).optional(), loadCapacitySingleKg: z.number().positive().max(100000).optional(), loadCapacityDualKg: z.number().positive().max(100000).optional(), speedIndex: text(40).optional(), speedLimitKmh: z.number().positive().max(500).optional(), treadDepthMm: text(40).optional(), applications: text(200).optional(), pricing: z.array(z.object({ quantity: z.number().int().min(1).max(1000), unitPrice: z.number().positive().max(1_000_000), from: z.boolean() })).min(1).max(10) });
const percentage = z.number().int().min(typographyLimits.min).max(typographyLimits.max);
const typographySchema = z.object({ general: percentage, titles: percentage, subtitles: percentage, text: percentage, labels: percentage, ui: percentage });
// Solo se aceptan claves del registro de contenido; las de campos retirados se descartan.
const contentSchema = z.record(z.string().max(100), z.string().max(1500)).transform((content, ctx) => {
  const clean: Record<string, string> = {};
  for (const [key, raw] of Object.entries(content)) {
    const field = contentFields.get(key);
    if (!field || field.bind) continue;
    const value = raw.trim();
    if (!value) { if (field.optional) clean[key] = ""; continue; }
    if (field.kind === "image" ? !asset.safeParse(value).success : value.length > field.max) {
      ctx.addIssue({ code: "custom", path: [key], message: field.kind === "image" ? `Revisa la imagen «${field.label}».` : `«${field.label}» admite hasta ${field.max} caracteres.` });
      continue;
    }
    if (value !== field.value) clean[key] = value;
  }
  return clean;
});
export const siteSchema = z.object({
  catalogVersion: z.number().int().min(1).optional(),
  home: z.object({ eyebrow: text(70), title: text(42), accent: text(42), description: text(220), image: asset }),
  contact: z.object({ phone: text(30), whatsapp: z.string().regex(/^\d{8,15}$/), email: z.email().max(254), logo: asset, facebook: httpUrl, instagram: httpUrl, hours: text(200), locations: z.array(z.object({ id: text(100), name: text(100), address: text(300), map: httpUrl, embed: googleMapsEmbed.optional() })).min(1).max(20) }),
  categories: z.array(z.object({ id: z.enum(["maquinaria-pesada", "camiones-de-volteo", "llantas-de-trabajo"]), name: text(35), description: text(120), image: asset })).length(3),
  products: z.array(z.object({ id: z.string().regex(/^[a-zA-Z0-9-]{1,100}$/), name: text(70), category: z.enum(["maquinaria-pesada", "camiones-de-volteo", "llantas-de-trabajo"]), image: asset, description: text(400), active: z.boolean(), featured: z.boolean(), tire: tireSchema.optional(), machinery: z.object({ mode: z.enum(["renta", "venta"]), brand: text(50), model: text(50), type: text(100), year: z.number().int().min(1900).max(2200).optional(), specifications: z.array(z.object({label: text(70), value: text(160)})).min(1).max(24) }).optional() })).max(500),
  llantra: z.object({ logo: asset, phone: text(30), whatsapp: z.string().regex(/^\d{8,15}$/), headline: text(100), description: text(500), priceNote: text(300) }),
  content: contentSchema.optional(),
  typography: typographySchema.optional(),
}).superRefine((data, ctx) => {
  if (new Set(data.categories.map(c => c.id)).size !== 3) ctx.addIssue({ code: "custom", path: ["categories"], message: "Cada categoría debe aparecer una vez." });
  if (new Set(data.products.map(p => p.id)).size !== data.products.length) ctx.addIssue({ code: "custom", path: ["products"], message: "Hay productos duplicados." });
  data.products.forEach((product, index) => { if (product.category === "llantas-de-trabajo" && !product.tire) ctx.addIssue({ code: "custom", path: ["products", index, "tire"], message: "Completa la ficha técnica de la llanta." }); });
});
export const inquirySchema = z.object({ name: z.string().trim().min(2).max(100), phone: z.string().trim().regex(/^[+\d ()-]{8,25}$/), email: z.email().max(254), service: z.string().trim().min(2).max(100), location: z.string().trim().min(2).max(200), message: z.string().trim().min(10).max(3000), website: z.string().max(100).optional() });
export const loginSchema = z.object({ email: z.email().max(254), password: z.string().min(1).max(200) });
