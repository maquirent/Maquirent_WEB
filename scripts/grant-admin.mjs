import { activeEnvironment, adminClient } from "./environment.mjs";

const productionAllowed = process.argv.includes("--prod");
const config = activeEnvironment({ productionAllowed });
if (productionAllowed && config.environment !== "PROD") throw new Error("--prod requiere NEXT_PUBLIC_APP_ENV=PROD.");
const email = process.argv.find((arg, index) => process.argv[index - 1] === "--email")?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Indica --email correo@empresa.com de un usuario ya creado en Supabase Auth.");
const client = adminClient(config);
let user;
for (let page = 1; page <= 20 && !user; page++) {
  const { data, error } = await client.auth.admin.listUsers({ page, perPage: 100 });
  if (error) throw new Error(error.message);
  user = data.users.find(candidate => candidate.email?.toLowerCase() === email);
  if (data.users.length < 100) break;
}
if (!user) throw new Error(`No se encontró ${email} en Supabase Auth ${config.environment}. Crea la cuenta primero.`);
const { error } = await client.from("maquirent_admins").upsert({ user_id: user.id }, { onConflict: "user_id", ignoreDuplicates: true });
if (error) throw new Error(`No se pudo conceder acceso: ${error.message}`);
console.log(`Acceso de administrador concedido a ${email} en ${config.environment} (${config.projectRef}).`);
