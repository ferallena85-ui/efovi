import { isAdminSession } from "../../../lib/admin-auth";
import { getAdminParasha, normalizeParasha } from "../../../lib/parasha-cms";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET() {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  try { return Response.json(await getAdminParasha()); }
  catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Error" }, { status: 503 }); }
}

export async function POST(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const entry = normalizeParasha(await request.json().catch(() => null));
  if (!entry.title || !entry.slug) return Response.json({ error: "Completá título y slug." }, { status: 400 });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) return Response.json({ error: "Slug inválido." }, { status: 400 });
  const db = adminCms();
  const category = entry.category
    ? await db.from("cms_section_categories").select("id,slug").eq("section_key", "parasha").eq("slug", entry.category).maybeSingle()
    : { data: null, error: null };
  if (category.error) return Response.json({ error: category.error.message }, { status: 503 });
  if (entry.category && !category.data) return Response.json({ error: "La categoría seleccionada no existe." }, { status: 400 });
  const id = entry.id || crypto.randomUUID();
  const row = { ...entry, id, category_id: category.data?.id || null, card_image_url: entry.card_image_url || null, main_image_url: entry.media_type === "image" ? entry.main_image_url : null, video_url: entry.media_type === "video" ? entry.video_url : null, deleted_at: null, updated_at: new Date().toISOString() };
  const { data, error } = await db.from("cms_parasha").upsert(row).select().single();
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json(normalizeParasha(data));
}

export async function PATCH(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json() as { id?: string; status?: string; display_order?: number; action?: "approve" | "return"; review_note?: string; access_level?:string };
  if (!body.id) return Response.json({ error: "Falta id" }, { status: 400 });
  const changes: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.status === "draft" || body.status === "published") changes.status = body.status;
  if (Number.isFinite(body.display_order)) changes.display_order = body.display_order;
  if (body.access_level === "free" || body.access_level === "members") changes.access_level = body.access_level;
  if (body.action === "approve") Object.assign(changes, { status: "published", review_status: "approved", review_note: null, reviewed_at: new Date().toISOString() });
  if (body.action === "return") Object.assign(changes, { status: "draft", review_status: "changes_requested", review_note: body.review_note?.trim() || "Revisá el contenido antes de volver a enviarlo.", reviewed_at: new Date().toISOString() });
  const { data, error } = await adminCms().from("cms_parasha").update(changes).eq("id", body.id).select().single();
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json(normalizeParasha(data));
}

export async function DELETE(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Falta id" }, { status: 400 });
  const { error } = await adminCms().from("cms_parasha").update({ deleted_at: new Date().toISOString(), status: "draft" }).eq("id", id);
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json({ ok: true });
}
