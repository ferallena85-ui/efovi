import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "efovi_admin";
const MAX_AGE = 60 * 60 * 8;
export type AdminRole = "admin" | "superadmin";
export type AdminSession = { userId: string; role: AdminRole };
function secret() { return process.env.SUPABASE_SECRET_KEY ?? ""; }
function signature(value: string) { return createHmac("sha256", secret()).update(value).digest("base64url"); }

export async function createAdminSession(userId = "local-admin", role: AdminRole = "admin") {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `v2.${userId}.${role}.${expires}`;
  (await cookies()).set(COOKIE, `${payload}.${signature(payload)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE });
}

export async function clearAdminSession() { (await cookies()).delete(COOKIE); }
export async function getAdminSession(): Promise<AdminSession | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const [version, userId, role, expires, supplied] = value.split(".");
  if (version !== "v2" || !userId || !["admin", "superadmin"].includes(role) || !expires || !supplied || Number(expires) < Date.now() / 1000) return null;
  const expected = signature(`${version}.${userId}.${role}.${expires}`);
  try {
    if (!timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) return null;
    return { userId, role: role as AdminRole };
  } catch { return null; }
}

export async function isAdminSession() { return Boolean(await getAdminSession()); }
