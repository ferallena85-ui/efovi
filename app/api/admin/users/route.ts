import { getAdminSession } from "../../../lib/admin-auth";
import { EFOVI_MASTER_USERNAME } from "../../../lib/admin-users";
import { adminCms } from "../../../lib/supabase-cms";

const plans = new Set(["free", "efovi", "membership_courses", "membership_complete"]);
const roles = new Set(["student", "admin", "superadmin"]);

async function authorize() {
  const session = await getAdminSession();
  if (!session) return null;
  if (session.userId === "local-admin") return session;
  const { data } = await adminCms().from("profiles").select("role").eq("id", session.userId).maybeSingle();
  if (!data || !["admin", "superadmin"].includes(data.role)) return null;
  return { ...session, role: data.role as "admin" | "superadmin" };
}

async function profileFor(id: string) {
  const { data } = await adminCms().from("profiles").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function GET() {
  const actor = await authorize();
  if (!actor) return Response.json({ error: "No autorizado" }, { status: 401 });
  const authUsers = [];
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await adminCms().auth.admin.listUsers({ page, perPage: 100 });
    if (error) return Response.json({ error: error.message }, { status: 503 });
    authUsers.push(...data.users);
    if (data.users.length < 100) break;
  }
  const ids = authUsers.map((user) => user.id);
  const profilesResult = ids.length ? await adminCms().from("profiles").select("*").in("id", ids) : { data: [], error: null };
  const membershipsResult = ids.length ? await adminCms().from("membership_subscriptions").select("*").in("user_id", ids).order("started_at", { ascending: false }) : { data: [], error: null };
  if (profilesResult.error || membershipsResult.error) return Response.json({ error: profilesResult.error?.message ?? membershipsResult.error?.message }, { status: 503 });
  const profileMap = new Map((profilesResult.data ?? []).map((profile) => [profile.id, profile]));
  const membershipMap = new Map<string, Record<string, unknown>>();
  for (const membership of membershipsResult.data ?? []) if (!membershipMap.has(membership.user_id) && membership.status === "active") membershipMap.set(membership.user_id, membership);
  return Response.json({ actorRole: actor.role, actorUserId: actor.userId, users: authUsers.filter((user) => !user.deleted_at).map((user) => {
    const profile = profileMap.get(user.id);
    const membership = membershipMap.get(user.id);
    return {
      id: user.id, username: profile?.username ?? "", firstName: profile?.first_name ?? "", lastName: profile?.last_name ?? "",
      email: user.email ?? profile?.email ?? "", phone: profile?.phone ?? "", country: profile?.country ?? "", province: profile?.province ?? "", city: profile?.city ?? "",
      role: profile?.role ?? "student", planCode: membership?.plan_code ?? "free", membershipStatus: membership?.status ?? "active",
      disabled: Boolean(user.banned_until && new Date(user.banned_until).getTime() > Date.now()), createdAt: user.created_at,
      lastSignInAt: user.last_sign_in_at ?? null, emailConfirmed: Boolean(user.email_confirmed_at),
    };
  }) });
}

export async function PATCH(request: Request) {
  const actor = await authorize();
  if (!actor) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  const current = id ? await profileFor(id) : null;
  if (!current) return Response.json({ error: "Usuario inexistente." }, { status: 404 });
  const isMaster = String(current.username).toUpperCase() === EFOVI_MASTER_USERNAME;
  const requestedRole = String(body.role ?? current.role);
  if (!roles.has(requestedRole)) return Response.json({ error: "Rol inválido." }, { status: 400 });
  if (actor.role !== "superadmin" && (current.role === "superadmin" || requestedRole !== current.role)) return Response.json({ error: "Solo un superadmin puede administrar roles privilegiados." }, { status: 403 });
  if (isMaster && requestedRole !== "superadmin") return Response.json({ error: "El superadmin maestro no puede perder su rol." }, { status: 409 });
  const update = {
    first_name: String(body.firstName ?? "").trim(), last_name: String(body.lastName ?? "").trim(), phone: String(body.phone ?? "").trim(),
    country: String(body.country ?? "").trim(), province: String(body.province ?? "").trim(), city: String(body.city ?? "").trim(),
    username: String(body.username ?? "").trim() || null, role: requestedRole, updated_at: new Date().toISOString(),
  };
  const saved = await adminCms().from("profiles").update(update).eq("id", id);
  if (saved.error) return Response.json({ error: saved.error.code === "23505" ? "Ese username ya está en uso." : saved.error.message }, { status: 409 });
  const planCode = String(body.planCode ?? "free");
  if (!plans.has(planCode)) return Response.json({ error: "Plan inválido." }, { status: 400 });
  const { data: active } = await adminCms().from("membership_subscriptions").select("id,plan_code").eq("user_id", id).eq("status", "active").order("started_at", { ascending: false }).limit(1).maybeSingle();
  if (!active || active.plan_code !== planCode) {
    const now = new Date().toISOString();
    const ended = await adminCms().from("membership_subscriptions").update({ status: "cancelled", expires_at: now, updated_at: now }).eq("user_id", id).eq("status", "active");
    if (ended.error) return Response.json({ error: ended.error.message }, { status: 503 });
    const inserted = await adminCms().from("membership_subscriptions").insert({ user_id: id, plan_code: planCode, status: "active", provider: "admin" });
    if (inserted.error) return Response.json({ error: inserted.error.message }, { status: 503 });
  }
  return Response.json({ ok: true });
}

export async function POST(request: Request) {
  const actor = await authorize();
  if (!actor || actor.role !== "superadmin") return Response.json({ error: "Solo un superadmin puede crear usuarios." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!email || password.length < 8) return Response.json({ error: "Ingresá un email válido y una contraseña temporal de al menos 8 caracteres." }, { status: 400 });
  const result = await adminCms().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: String(body?.firstName ?? ""), last_name: String(body?.lastName ?? "") },
  });
  if (result.error || !result.data.user) return Response.json({ error: result.error?.message ?? "No se pudo crear el usuario." }, { status: 409 });
  const profile = await adminCms().from("profiles").update({ username: String(body?.username ?? "").trim() || null, role: "student" }).eq("id", result.data.user.id);
  if (profile.error) {
    await adminCms().auth.admin.deleteUser(result.data.user.id);
    return Response.json({ error: profile.error.code === "23505" ? "Ese username ya está en uso." : profile.error.message }, { status: 409 });
  }
  return Response.json({ ok: true, id: result.data.user.id }, { status: 201 });
}

export async function DELETE(request: Request) {
  const actor = await authorize();
  if (!actor) return Response.json({ error: "No autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const current = await profileFor(id);
  if (!current) return Response.json({ error: "Usuario inexistente." }, { status: 404 });
  const isMaster = String(current.username).toUpperCase() === EFOVI_MASTER_USERNAME;
  if (isMaster || id === actor.userId) return Response.json({ error: "No se puede eliminar este usuario protegido." }, { status: 409 });
  if (current.role === "superadmin" && actor.role !== "superadmin") return Response.json({ error: "Solo un superadmin puede eliminar otra cuenta superadmin." }, { status: 403 });
  const { error } = await adminCms().auth.admin.deleteUser(id);
  if (error) return Response.json({ error: `No se pudo eliminar el usuario de Supabase Auth: ${error.message}` }, { status: 503 });
  return Response.json({ ok: true, strategy: "permanent-delete" });
}
