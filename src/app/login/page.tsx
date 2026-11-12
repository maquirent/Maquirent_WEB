import { Login } from "@/components/login";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Acceso de la empresa", robots: { index: false, follow: false } };
export default function Page() {
  return <Login />;
}
