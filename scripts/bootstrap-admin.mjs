import { randomBytes } from "node:crypto";
import { readFile, writeFile, chmod } from "node:fs/promises";
import { activeEnvironment, adminClient } from "./environment.mjs";

const config = activeEnvironment();
if (config.environment !== "DEV") throw new Error("El alta inicial solo está habilitada en DEV.");
const email = process.argv.find((arg, index) => process.argv[index - 1] === "--email")?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Indica --email correo@empresa.com.");
const client = adminClient(config);
const { data: existing, error: listError } = await client.auth.admin.listUsers({ page: 1, perPage: 100 });
if (listError) throw new Error(listError.message);
let user = existing.users.find(item => item.email?.toLowerCase() === email);
let generatedPassword;
if (!user) {
  generatedPassword = randomBytes(36).toString("base64url");
  const { data, error } = await client.auth.admin.createUser({ email, password: generatedPassword, email_confirm: true });
  if (error || !data.user) throw new Error(error?.message || "No se pudo crear la cuenta.");
  user = data.user;
  const file = new URL("../.env.local", import.meta.url);
  const lines = (await readFile(file, "utf8")).split("\n").filter(line => !line.startsWith("MAQUIRENT_DEV_ADMIN_INITIAL_PASSWORD=") && !line.startsWith("MAQUIRENT_DEV_ADMIN_EMAIL="));
  lines.push(`MAQUIRENT_DEV_ADMIN_EMAIL=${email}`, `MAQUIRENT_DEV_ADMIN_INITIAL_PASSWORD=${generatedPassword}`);
  await writeFile(file, lines.filter((line, index) => line || index < lines.length - 2).join("\n") + "\n", { mode: 0o600 });
  await chmod(file, 0o600);
}
const { error: roleError } = await client.from("maquirent_admins").upsert({ user_id: user.id }, { onConflict: "user_id", ignoreDuplicates: true });
if (roleError) throw new Error(`Cuenta creada; no se pudo conceder el rol: ${roleError.message}`);
console.log(`Administrador DEV preparado: ${email}. ${generatedPassword ? "La contraseña inicial quedó solo en .env.local." : "La contraseña existente se conservó."}`);
