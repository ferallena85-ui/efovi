import { isAdminSession } from "../../../lib/admin-auth";
import { defaultTeacherPageSettings } from "../../../lib/teacher-cms";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET() {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const db = adminCms();
  const [page, plan] = await Promise.all([db.from("cms_teacher_page_settings").select("*").eq("id", true).maybeSingle(), db.from("membership_plan_settings").select("consultation_discount_percent").eq("id", true).maybeSingle()]);
  if (page.error || plan.error) return Response.json({ error: page.error?.message ?? plan.error?.message }, { status: 503 });
  return Response.json({ ...defaultTeacherPageSettings, ...(page.data ?? {}), consultation_discount_percent: Number(plan.data?.consultation_discount_percent ?? 25) });
}

export async function PUT(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Datos inválidos" }, { status: 400 });
  const discount = Number(body.consultation_discount_percent);
  if (!Number.isFinite(discount) || discount < 0 || discount > 100) return Response.json({ error: "El descuento debe estar entre 0 y 100." }, { status: 400 });
  const db = adminCms();
  const pageRow = { ...defaultTeacherPageSettings, ...body, id: true, benefits: [], updated_at: new Date().toISOString() } as Record<string, unknown>;
  delete pageRow.consultation_discount_percent;
  const [page, plan] = await Promise.all([db.from("cms_teacher_page_settings").upsert(pageRow).select().single(), db.from("membership_plan_settings").update({ consultation_discount_percent: discount, updated_at: new Date().toISOString() }).eq("id", true).select("consultation_discount_percent").single()]);
  if (page.error || plan.error) return Response.json({ error: page.error?.message ?? plan.error?.message }, { status: 503 });
  return Response.json({ ...page.data, consultation_discount_percent: Number(plan.data.consultation_discount_percent) });
}
