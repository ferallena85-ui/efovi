import bcrypt from "bcryptjs";
import { adminCms } from "../../../lib/supabase-cms";
import { createAdminSession } from "../../../lib/admin-auth";
import { getAdminRole, signInWithIdentity } from "../../../lib/identity-login";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.username !== "string" || typeof body?.password !== "string" || !body.username.trim() || !body.password) {
    return Response.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
  }
  const normalizedUsername = body.username.trim();
  const suppliedPassword = body.password;
  try {
    const supabaseLogin = await signInWithIdentity(normalizedUsername, suppliedPassword);
    if (supabaseLogin.data?.user) {
      const role = await getAdminRole(supabaseLogin.data.user.id);
      if (role) {
        await createAdminSession(supabaseLogin.data.user.id, role);
        return Response.json({ ok: true });
      }
      return Response.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
    }
    const { data, error } = await adminCms()
      .from("admin_users")
      .select("password_hash,active")
      .eq("username", normalizedUsername)
      .maybeSingle();
    if (error) return Response.json({ error: "No se pudo verificar el acceso. Intentá nuevamente." }, { status: 503 });
    if (!data?.active || !data.password_hash || !await bcrypt.compare(suppliedPassword, data.password_hash)) {
      return Response.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
    }
    await createAdminSession("local-admin", "admin");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "No se pudo verificar el acceso. Intentá nuevamente." }, { status: 503 });
  }
}
