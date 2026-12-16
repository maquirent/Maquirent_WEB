import "server-only";
import { initialData, type SiteData } from "./data";
import { withMachineryCatalog } from "./machinery-catalog";
import { publicClient, supabaseConfigured } from "./supabase/server";
export type SiteSnapshot = { data: SiteData; revision: number; ready: boolean };
export async function publicSiteSnapshot(): Promise<SiteSnapshot> {
  if (supabaseConfigured()) {
    const { data, error } = await publicClient().rpc("get_maquirent_site");
    if (!error && data?.data && Number.isSafeInteger(data.revision)) return { ...data, data: withMachineryCatalog(data.data), ready: true };
  }
  // Editorial content remains available while the initial migration is being configured.
  return { data: initialData, revision: 0, ready: false };
}
