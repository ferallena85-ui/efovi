import { getAdminSession } from "../../../lib/admin-auth";
import { professionalPermissionKeys } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";
const uuidOrNull = (value:string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value) ? value : null;
const normalizeUsername=(value:unknown)=>String(value??"").trim().toLowerCase();
const validUsername=(value:string)=>/^[a-z0-9._-]{3,40}$/.test(value);

async function actor() {
  const session = await getAdminSession();
  if (!session) return null;
  if (session.userId === "local-admin") return session;
  const profile = await adminCms().from("profiles").select("role").eq("id", session.userId).maybeSingle();
  if (!profile.data || !["admin", "superadmin"].includes(profile.data.role)) return null;
  return { ...session, role: profile.data.role as "admin" | "superadmin" };
}

export async function GET() {
  if (!(await actor())) return Response.json({ error: "No autorizado" }, { status: 401 });
  const db = adminCms();
  const result = await db.from("cms_teachers").select("id,name,slug,image_url,auth_user_id,consultations_enabled,consultation_modalities,professional_access_active,professional_suspended_at,virtual_fee_ars,in_person_fee_ars,virtual_duration_minutes,in_person_duration_minutes,permissions:professional_permissions(*)").is("deleted_at", null).order("name");
  if (result.error) return Response.json({ error: result.error.message }, { status: 503 });
  const auth = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const users = new Map((auth.data?.users ?? []).map((user) => [user.id, user]));
  const linkedUserIds=(result.data??[]).map(teacher=>teacher.auth_user_id).filter((id):id is string=>Boolean(id));
  const profiles=linkedUserIds.length?await db.from("profiles").select("id,username,must_change_password").in("id",linkedUserIds):{data:[]};
  const profileMap=new Map((profiles.data??[]).map(profile=>[profile.id,profile]));
  return Response.json({ professionals: (result.data ?? []).map((teacher) => ({
    ...teacher,
    email: teacher.auth_user_id ? users.get(teacher.auth_user_id)?.email ?? "" : "",
    username: teacher.auth_user_id ? profileMap.get(teacher.auth_user_id)?.username ?? "" : "",
    must_change_password: teacher.auth_user_id ? profileMap.get(teacher.auth_user_id)?.must_change_password === true : false,
    last_sign_in_at: teacher.auth_user_id ? users.get(teacher.auth_user_id)?.last_sign_in_at ?? null : null,
  })) });
}

export async function POST(request: Request) {
  const session = await actor();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const teacherId = String(body?.teacherId ?? "");
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const username = normalizeUsername(body?.username);
  if (!username) return Response.json({ error: "Completá el nombre de usuario." }, { status: 400 });
  if (!validUsername(username)) return Response.json({ error: "El usuario debe tener entre 3 y 40 caracteres y usar solo letras, números, punto, guion o guion bajo, sin espacios." }, { status: 400 });
  if (!teacherId || !email) return Response.json({ error: "Completá el docente y el correo." }, { status: 400 });
  const db = adminCms();
  const teacher = await db.from("cms_teachers").select("id,auth_user_id").eq("id", teacherId).is("deleted_at", null).maybeSingle();
  if (!teacher.data) return Response.json({ error: "El docente seleccionado no existe." }, { status: 404 });
  if (teacher.data.auth_user_id) return Response.json({ error: "Ese docente ya está vinculado a un usuario profesional." }, { status: 409 });
  const profile = await db.from("profiles").select("id").ilike("email", email).maybeSingle();
  let userId = profile.data?.id;
  let created = false;
  if (!userId) {
    if (password.length < 10) return Response.json({ error: "Para una cuenta nueva, la contraseña temporal debe tener al menos 10 caracteres." }, { status: 400 });
    const result = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { first_name: String(body?.firstName ?? ""), last_name: String(body?.lastName ?? "") } });
    if (result.error || !result.data.user) return Response.json({ error: result.error?.message ?? "No se pudo crear la cuenta." }, { status: 409 });
    userId = result.data.user.id;
    created = true;
  }
  const linked = await db.from("cms_teachers").select("id").eq("auth_user_id", userId).maybeSingle();
  if (linked.data) {
    if (created) await db.auth.admin.deleteUser(userId);
    return Response.json({ error: "Ese usuario ya está vinculado con otro docente." }, { status: 409 });
  }
  const usernameOwner = await db.from("profiles").select("id").ilike("username", username).maybeSingle();
  if (usernameOwner.data && usernameOwner.data.id !== userId) {
    if (created) await db.auth.admin.deleteUser(userId);
    return Response.json({ error: "Ese nombre de usuario ya está en uso." }, { status: 409 });
  }
  const profileUpdate = await db.from("profiles").update({ username, must_change_password: created ? true : undefined, updated_at: new Date().toISOString() }).eq("id", userId);
  if (profileUpdate.error) {
    if (created) await db.auth.admin.deleteUser(userId);
    return Response.json({ error: profileUpdate.error.code === "23505" ? "Ese nombre de usuario ya está en uso." : profileUpdate.error.message }, { status: 409 });
  }
  const active = body?.active !== false;
  const update = await db.from("cms_teachers").update({
    auth_user_id: userId,
    professional_access_active: active,
    professional_suspended_at: active ? null : new Date().toISOString(),
    consultations_enabled: body?.consultationsEnabled === true,
    updated_at: new Date().toISOString(),
  }).eq("id", teacherId);
  if (update.error) {
    if (created) await db.auth.admin.deleteUser(userId);
    return Response.json({ error: update.error.message }, { status: 503 });
  }
  if (created) await db.from("profiles").update({ must_change_password: true, updated_at: new Date().toISOString() }).eq("id", userId);
  const permissionResult = await db.from("professional_permissions").upsert({ teacher_id: teacherId, updated_by: uuidOrNull(session.userId) });
  if (permissionResult.error) return Response.json({ error: `La cuenta fue vinculada, pero no se pudieron inicializar sus permisos: ${permissionResult.error.message}` }, { status: 503 });
  await db.from("professional_audit_log").insert({ actor_user_id: uuidOrNull(session.userId), teacher_id: teacherId, action: created ? "professional_account_created" : "existing_account_linked", entity_type: "cms_teachers", entity_id: teacherId });
  return Response.json({ ok: true, created });
}

export async function PATCH(request: Request) {
  const session = await actor();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const teacherId = String(body?.teacherId ?? "");
  if (!teacherId) return Response.json({ error: "Falta el profesional." }, { status: 400 });
  const db = adminCms();
  if (body?.action === "reset_password") {
    const password = String(body.password ?? "");
    if (password.length < 10) return Response.json({ error: "La contraseña temporal debe tener al menos 10 caracteres." }, { status: 400 });
    const teacher = await db.from("cms_teachers").select("auth_user_id").eq("id", teacherId).maybeSingle();
    if (!teacher.data?.auth_user_id) return Response.json({ error: "El perfil no tiene usuario vinculado." }, { status: 409 });
    const reset = await db.auth.admin.updateUserById(teacher.data.auth_user_id, { password });
    if (reset.error) return Response.json({ error: reset.error.message }, { status: 503 });
    await db.from("profiles").update({ must_change_password: true }).eq("id", teacher.data.auth_user_id);
    await db.from("professional_audit_log").insert({ actor_user_id: uuidOrNull(session.userId), teacher_id: teacherId, action: "password_reset", entity_type: "auth_user", entity_id: teacher.data.auth_user_id });
    return Response.json({ ok: true });
  }
  if (body?.action === "update_email") {
    const email=String(body.email??"").trim().toLowerCase();
    if(!/^\S+@\S+\.\S+$/.test(email))return Response.json({error:"Ingresá un correo válido."},{status:400});
    const teacher=await db.from("cms_teachers").select("auth_user_id").eq("id",teacherId).maybeSingle();
    if(!teacher.data?.auth_user_id)return Response.json({error:"El docente todavía no tiene una cuenta profesional vinculada."},{status:409});
    const updated=await db.auth.admin.updateUserById(teacher.data.auth_user_id,{email,email_confirm:true});
    if(updated.error)return Response.json({error:updated.error.message},{status:409});
    const profile=await db.from("profiles").update({email,updated_at:new Date().toISOString()}).eq("id",teacher.data.auth_user_id);
    if(profile.error)return Response.json({error:`El email de acceso cambió, pero no se pudo sincronizar el perfil: ${profile.error.message}`},{status:503});
    await db.from("professional_audit_log").insert({actor_user_id:uuidOrNull(session.userId),teacher_id:teacherId,action:"professional_email_updated",entity_type:"auth_user",entity_id:teacher.data.auth_user_id,new_values:{email}});
    return Response.json({ok:true,email});
  }
  if (body?.action === "update_username") {
    const username = normalizeUsername(body.username);
    if (!validUsername(username)) return Response.json({ error: "El usuario debe tener entre 3 y 40 caracteres y usar solo letras, números, punto, guion o guion bajo, sin espacios." }, { status: 400 });
    const teacher = await db.from("cms_teachers").select("auth_user_id").eq("id", teacherId).maybeSingle();
    if (!teacher.data?.auth_user_id) return Response.json({ error: "El perfil no tiene usuario vinculado." }, { status: 409 });
    const owner = await db.from("profiles").select("id").ilike("username", username).maybeSingle();
    if (owner.data && owner.data.id !== teacher.data.auth_user_id) return Response.json({ error: "Ese nombre de usuario ya está en uso." }, { status: 409 });
    const updated = await db.from("profiles").update({ username, updated_at: new Date().toISOString() }).eq("id", teacher.data.auth_user_id);
    if (updated.error) return Response.json({ error: updated.error.code === "23505" ? "Ese nombre de usuario ya está en uso." : updated.error.message }, { status: 409 });
    await db.from("professional_audit_log").insert({ actor_user_id: uuidOrNull(session.userId), teacher_id: teacherId, action: "professional_username_updated", entity_type: "profiles", entity_id: teacher.data.auth_user_id, new_values: { username } });
    return Response.json({ ok: true, username });
  }
  if (body?.action === "relink") {
    const targetTeacherId = String(body.targetTeacherId ?? "");
    if (!targetTeacherId || targetTeacherId === teacherId) return Response.json({ error: "Seleccioná otro docente disponible." }, { status: 400 });
    const current = await db.from("cms_teachers").select("auth_user_id,professional_access_active,professional_suspended_at,consultations_enabled").eq("id", teacherId).maybeSingle();
    const target = await db.from("cms_teachers").select("id,auth_user_id").eq("id", targetTeacherId).is("deleted_at", null).maybeSingle();
    if (!current.data?.auth_user_id || !target.data) return Response.json({ error: "La vinculación indicada ya no existe." }, { status: 409 });
    if (target.data.auth_user_id) return Response.json({ error: "El docente de destino ya está vinculado." }, { status: 409 });
    const assigned = await db.from("cms_teachers").update({
      auth_user_id: current.data.auth_user_id,
      professional_access_active: current.data.professional_access_active,
      professional_suspended_at: current.data.professional_suspended_at,
      consultations_enabled: current.data.consultations_enabled,
      updated_at: new Date().toISOString(),
    }).eq("id", targetTeacherId).is("auth_user_id", null);
    if (assigned.error) return Response.json({ error: assigned.error.message }, { status: 503 });
    const permission = await db.from("professional_permissions").select("*").eq("teacher_id", teacherId).maybeSingle();
    if (permission.data) {
      const values = { ...permission.data };
      delete values.teacher_id; delete values.created_at;
      await db.from("professional_permissions").upsert({ ...values, teacher_id: targetTeacherId, updated_by: uuidOrNull(session.userId), updated_at: new Date().toISOString() });
    }
    const cleared = await db.from("cms_teachers").update({ auth_user_id: null, professional_access_active: false, professional_suspended_at: null, consultations_enabled: false, updated_at: new Date().toISOString() }).eq("id", teacherId);
    if (cleared.error) {
      await db.from("cms_teachers").update({ auth_user_id: null, professional_access_active: false, consultations_enabled: false }).eq("id", targetTeacherId);
      return Response.json({ error: cleared.error.message }, { status: 503 });
    }
    await db.from("professional_permissions").delete().eq("teacher_id", teacherId);
    await db.from("professional_audit_log").insert({ actor_user_id: uuidOrNull(session.userId), teacher_id: targetTeacherId, action: "professional_teacher_relinked", entity_type: "cms_teachers", entity_id: targetTeacherId, old_values: { teacher_id: teacherId }, new_values: { teacher_id: targetTeacherId } });
    return Response.json({ ok: true });
  }
  const permissions = Object.fromEntries(professionalPermissionKeys.map((key) => [key, body?.[key] === true]));
  const active = body?.active !== false;
  const consultationsEnabled = body?.consultationsEnabled === true;
  const permissionsResult = await db.from("professional_permissions").upsert({ teacher_id: teacherId, ...permissions, updated_by: uuidOrNull(session.userId), updated_at: new Date().toISOString() });
  if (permissionsResult.error) return Response.json({ error: permissionsResult.error.message }, { status: 503 });
  const teacherResult = await db.from("cms_teachers").update({ professional_access_active: active, professional_suspended_at: active ? null : new Date().toISOString(), consultations_enabled: consultationsEnabled, updated_at: new Date().toISOString() }).eq("id", teacherId);
  if (teacherResult.error) return Response.json({ error: teacherResult.error.message }, { status: 503 });
  await db.from("professional_audit_log").insert({ actor_user_id: uuidOrNull(session.userId), teacher_id: teacherId, action: "permissions_updated", entity_type: "professional_permissions", entity_id: teacherId, new_values: { active, consultations_enabled: consultationsEnabled, ...permissions } });
  return Response.json({ ok: true });
}
