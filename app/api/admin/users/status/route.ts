import { getAdminSession } from "../../../../lib/admin-auth";
import { EFOVI_MASTER_USERNAME } from "../../../../lib/admin-users";
import { adminCms } from "../../../../lib/supabase-cms";

export async function PATCH(request: Request) {
  let actor = await getAdminSession();
  if (!actor) return Response.json({ error: "No autorizado" }, { status: 401 });
  if (actor.userId !== "local-admin") {
    const { data: actorProfile } = await adminCms().from("profiles").select("role").eq("id", actor.userId).maybeSingle();
    if (!actorProfile || !["admin", "superadmin"].includes(actorProfile.role)) return Response.json({ error: "No autorizado" }, { status: 401 });
    actor = { ...actor, role: actorProfile.role as "admin" | "superadmin" };
  }
  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  const disabled = Boolean(body?.disabled);
  const { data: profile } = await adminCms().from("profiles").select("username,role").eq("id", id).maybeSingle();
  if (!profile) return Response.json({ error: "Usuario inexistente." }, { status: 404 });
  const isMaster = String(profile.username).toUpperCase() === EFOVI_MASTER_USERNAME;
  if (isMaster || id === actor.userId) return Response.json({ error: "No se puede deshabilitar este usuario protegido." }, { status: 409 });
  if (profile.role === "superadmin" && actor.role !== "superadmin") return Response.json({ error: "Solo un superadmin puede deshabilitar otra cuenta superadmin." }, { status: 403 });
  const { error } = await adminCms().auth.admin.updateUserById(id, { ban_duration: disabled ? "876000h" : "none" });
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json({ ok: true });
}
