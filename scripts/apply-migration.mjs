import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { activeDatabase, activeEnvironment } from "./environment.mjs";

const productionAllowed = process.argv.includes("--prod");
const config = activeEnvironment({ productionAllowed });
if (productionAllowed && config.environment !== "PROD") throw new Error("--prod requiere NEXT_PUBLIC_APP_ENV=PROD.");
const database = activeDatabase(config);
const migration = fileURLToPath(new URL("../supabase/migrations/202611100001_maquirent_cms.sql", import.meta.url));
console.log(`Aplicando migración en ${config.environment} (${config.projectRef})…`);
const result = spawnSync("psql", ["--no-psqlrc", "--set", "ON_ERROR_STOP=1", "--dbname", database, "--file", migration], { stdio: "inherit", env: { ...process.env, PGCONNECT_TIMEOUT: "15" } });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);
console.log("Migración aplicada.");
