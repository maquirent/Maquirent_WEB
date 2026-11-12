import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { Metadata } from "next";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Panel de administración", robots: { index: false, follow: false } };
export default async function DashboardLayout({children}:{children:React.ReactNode}) {
  try { await requireAdmin(); } catch { redirect("/login"); }
  return children;
}
