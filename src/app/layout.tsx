import type { Metadata } from "next";
import { SiteProvider } from "@/components/site-provider";
import { publicSiteSnapshot } from "@/lib/site-repository";
import "./globals.css";
import "./motion.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: {
    default: "Maquirent | La fuerza detrás de tu proyecto",
    template: "%s | Maquirent",
  },
  description:
    "Maquirent Guatemala. Maquinaria pesada, camiones, transporte y llantas de trabajo Llantra.",
  robots: { index: process.env.NEXT_PUBLIC_APP_ENV === "PROD", follow: process.env.NEXT_PUBLIC_APP_ENV === "PROD" },
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const initial = await publicSiteSnapshot();
  return (
    <html lang="es-GT">
      <body>
        <SiteProvider initial={initial}>{children}</SiteProvider>
      </body>
    </html>
  );
}
