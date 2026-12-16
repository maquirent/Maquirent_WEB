import { Site } from "@/components/site";
import { categories } from "@/lib/data";
import { notFound, redirect } from "next/navigation";
export function generateStaticParams() {
  return [...categories.map((c) => ({ category: c.id })), { category: "maquinaria-en-renta" }, { category: "maquinaria-en-venta" }];
}
export default async function Page({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (category === "llantas-de-trabajo") redirect("/llantas");
  if (category === "maquinaria-en-renta" || category === "maquinaria-en-venta") {
    return <Site page="productos" category="maquinaria-pesada" mode={category === "maquinaria-en-renta" ? "renta" : "venta"} />;
  }
  if (!categories.some((c) => c.id === category)) notFound();
  return <Site page="productos" category={category} />;
}
