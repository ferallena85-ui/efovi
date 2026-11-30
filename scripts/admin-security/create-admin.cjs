/* eslint-disable @typescript-eslint/no-require-imports */
// Ejecutar únicamente en una terminal privada. No pasar contraseñas como argumentos.
const readline = require("node:readline");
const { createInterface } = require("node:readline/promises");
const bcrypt = require("bcryptjs");
const { createClient } = require("@supabase/supabase-js");
const { loadEnvConfig } = require("@next/env");

function validateUsername(value) {
  const username = value.trim().toLowerCase();
  if (!/^[a-z][a-z0-9-]{2,31}$/.test(username) || username === "admin") throw new Error("Elegí un usuario de 3 a 32 caracteres: letras, números o guiones; debe empezar con una letra y no puede ser admin.");
  return username;
}

function validatePassword(value) {
  const bytes = Buffer.byteLength(value, "utf8");
  if (Array.from(value).length < 14 || bytes > 72) throw new Error("La contraseña debe tener al menos 14 caracteres y no superar 72 bytes UTF-8.");
}

function projectRef(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error("La URL de Supabase no es válida."); }
  const match = url.hostname.match(/^([a-z0-9-]+)\.supabase\.co$/);
  if (url.protocol !== "https:" || !match || url.pathname !== "/" || url.search || url.hash || url.username || url.password || url.port) throw new Error("Se requiere la URL HTTPS normal de un proyecto alojado de Supabase.");
  return match[1];
}

function getSupabaseConfig(env) {
  const required = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"];
  const problems = required.flatMap((name) => {
    const value = env[name];
    if (!value) return [`${name} (ausente o vacía)`];
    if (value === "[SENSITIVE]") return [`${name} (contiene el marcador [SENSITIVE])`];
    return [];
  });
  if (problems.length) throw new Error(`Configuración de Supabase no disponible: ${problems.join(", ")}. Revisá .env.production.local y las variables heredadas de PowerShell; no compartas sus valores.`);
  return { supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL, secret: env.SUPABASE_SECRET_KEY };
}

async function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try { return await rl.question(question); } finally { rl.close(); }
}

function askSecret(question) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    let value = "";
    const oldRaw = Boolean(input.isRaw);
    const finish = (error) => {
      input.removeListener("keypress", onKey);
      input.setRawMode(oldRaw);
      input.pause();
      process.stdout.write("\n");
      if (error) reject(error); else resolve(value);
    };
    function onKey(text, key = {}) {
      if (key.ctrl && key.name === "c") return finish(new Error("Operación cancelada."));
      if (key.name === "return" || key.name === "enter") return finish();
      if (key.name === "backspace") { value = Array.from(value).slice(0, -1).join(""); return; }
      if (!key.ctrl && !key.meta && text && !/[\x00-\x1f\x7f]/.test(text)) value += text;
    }
    process.stdout.write(question);
    readline.emitKeypressEvents(input);
    input.setRawMode(true);
    input.on("keypress", onKey);
    input.resume();
  });
}

async function createNewAdmin(db, rawUsername, password, hashPassword = bcrypt.hash) {
  const username = validateUsername(rawUsername);
  validatePassword(password);
  // No se reutiliza ni modifica ninguna fila, ni siquiera una cuenta inactiva.
  const existing = await db.from("admin_users").select("username").ilike("username", username).limit(1);
  if (existing.error) throw new Error("No se pudo comprobar si el administrador ya existe; no se creó ninguna cuenta.");
  if (existing.data.length) throw new Error("Ya existe un administrador con ese nombre; no se modificó ninguna cuenta.");
  // El login consulta primero perfiles de Auth para nombres que no sean 'admin'.
  const profile = await db.from("profiles").select("id").ilike("username", username).limit(1);
  if (profile.error) throw new Error("No se pudo comprobar si el nombre coincide con un perfil existente; no se creó ninguna cuenta.");
  if (profile.data.length) throw new Error("El nombre ya corresponde a un perfil existente; elegí otro.");
  const passwordHash = await hashPassword(password, 12);
  const result = await db.from("admin_users").insert({ username, password_hash: passwordHash, active: true });
  if (result.error?.code === "23505") throw new Error("El nombre ya existe; no se modificó ninguna cuenta.");
  if (result.error) throw new Error("Supabase no confirmó la creación. Verificá el estado de la cuenta antes de volver a intentar.");
  return username;
}

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error("Este script requiere una terminal interactiva privada; no admite entrada redirigida.");
  if (process.argv.length !== 2) throw new Error("No se aceptan argumentos. No ingreses contraseñas en la línea de comandos.");
  // Equivale al orden de Next.js en producción: .env.production.local antes de .env.local.
  // Las variables ya presentes en el proceso siempre tienen prioridad, como en Next.js.
  loadEnvConfig(process.cwd(), false);
  const { supabaseUrl, secret } = getSupabaseConfig(process.env);
  const ref = projectRef(supabaseUrl);
  process.stdout.write(`Proyecto Supabase de destino: ${ref}\n`);
  if (await ask("Escribí exactamente el identificador del proyecto para continuar: ") !== ref) throw new Error("El proyecto no coincide. Operación cancelada.");
  const username = validateUsername(await ask("Nuevo usuario administrativo: "));
  let password = await askSecret("Nueva contraseña (no se muestra): ");
  validatePassword(password);
  let confirmation = await askSecret("Repetí la contraseña (no se muestra): ");
  if (password !== confirmation) { confirmation = ""; password = ""; throw new Error("Las contraseñas no coinciden. Operación cancelada."); }
  confirmation = "";
  process.stdout.write(`Se intentará crear una cuenta activa '${username}' en el proyecto '${ref}'. No se modificarán cuentas existentes.\n`);
  if (await ask(`Para confirmar, escribí CREAR ${username}: `) !== `CREAR ${username}`) { password = ""; throw new Error("Operación cancelada; no se modificó ninguna cuenta."); }
  const db = createClient(supabaseUrl, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  try { await createNewAdmin(db, username, password); } finally { password = ""; }
  process.stdout.write("Supabase confirmó la creación. Conservá abierta la sesión actual y verificá la nueva en una ventana de incógnito.\n");
}

if (require.main === module) main().catch(error => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; });
module.exports = { validateUsername, validatePassword, projectRef, getSupabaseConfig, createNewAdmin };
