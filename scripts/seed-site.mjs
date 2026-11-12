import { activeEnvironment, adminClient } from "./environment.mjs";
import { initialData } from "../src/lib/data.ts";

const productionAllowed = process.argv.includes("--prod");
const config = activeEnvironment({ productionAllowed });
if (productionAllowed && config.environment !== "PROD") throw new Error("--prod requiere NEXT_PUBLIC_APP_ENV=PROD.");
const client = adminClient(config);
const { error } = await client.from("maquirent_site").upsert({ id: "main", payload: initialData, revision: 1 }, { onConflict: "id", ignoreDuplicates: true });
if (error) throw new Error(`No se pudo inicializar el contenido en ${config.environment}: ${error.message}`);
console.log(`Contenido inicial verificado en ${config.environment} (${config.projectRef}); cualquier edición existente se conservó.`);
