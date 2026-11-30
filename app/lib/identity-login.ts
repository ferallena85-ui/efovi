import "server-only";
import { createClient } from "@supabase/supabase-js";
import { adminCms } from "./supabase-cms";

function publicAuth() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase Auth no está configurado.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function signInWithIdentity(identity: string, password: string) {
  const normalized = identity.trim();
  let email = normalized.toLowerCase();
  if (!normalized.includes("@")) {
    const admin = adminCms();
    const profile = await admin.from("profiles").select("id").ilike("username", normalized).maybeSingle();
    if (profile.error || !profile.data?.id) return { data: null, error: new Error("Credenciales inválidas") };
    const authUser = await admin.auth.admin.getUserById(profile.data.id);
    if (authUser.error || !authUser.data.user.email) return { data: null, error: new Error("Credenciales inválidas") };
    email = authUser.data.user.email.toLowerCase();
  }
  return publicAuth().auth.signInWithPassword({ email, password });
}

export async function isSuperadmin(userId: string) {
  const profile = await adminCms().from("profiles").select("role").eq("id", userId).maybeSingle();
  return profile.data?.role === "superadmin";
}

export async function getAdminRole(userId: string): Promise<"admin" | "superadmin" | null> {
  const profile = await adminCms().from("profiles").select("role").eq("id", userId).maybeSingle();
  return profile.data?.role === "admin" || profile.data?.role === "superadmin" ? profile.data.role : null;
}
