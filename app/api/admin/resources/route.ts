import { isAdminSession } from "../../../lib/admin-auth";
import { getYouTubeVideoId } from "../../../lib/course-content";
import { normalizeResource } from "../../../lib/resource-cms";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET() {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { data, error } = await adminCms().from("cms_resources").select("*").is("deleted_at", null).order("display_order");
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json({ resources: (data ?? []).map(normalizeResource) });
}
export async function POST(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const resource = normalizeResource(await request.json().catch(() => null));
  if (!resource.title || !resource.slug) return Response.json({ error: "Completá título y slug." }, { status: 400 });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(resource.slug)) return Response.json({ error: "El slug solo admite minúsculas, números y guiones." }, { status: 400 });
  if (resource.media_type === "video" && resource.video_url && !getYouTubeVideoId(resource.video_url)) return Response.json({ error: "Ingresá una URL válida de YouTube." }, { status: 400 });
  const db = adminCms(), id = resource.id || crypto.randomUUID();
  const duplicate = await db.from("cms_resources").select("id").eq("slug", resource.slug).neq("id", id).is("deleted_at", null).maybeSingle();
  if (duplicate.data) return Response.json({ error: "Ya existe un recurso con ese slug." }, { status: 409 });
  const category = await db.from("cms_section_categories").select("id,name").eq("section_key", "recursos").eq("slug", resource.category).maybeSingle();
  if (!category.data) return Response.json({ error: "Seleccioná una categoría válida." }, { status: 400 });
  const row = { ...resource, id, category_id: category.data.id, category_label: category.data.name, image_url: resource.media_type === "image" ? resource.image_url : null, video_url: resource.media_type === "video" ? resource.video_url : null, deleted_at: null, updated_at: new Date().toISOString() };
  delete row.created_at;
  const { data, error } = await db.from("cms_resources").upsert(row).select().single();
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json(normalizeResource(data));
}
export async function PATCH(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as { id?: string; status?: string; visible?: boolean; access_level?:string } | null;
  if (!body?.id) return Response.json({ error: "Falta el identificador." }, { status: 400 });
  const changes: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.status === "draft" || body.status === "published") {
    changes.status = body.status;
    changes.visible = body.status === "published";
    changes.review_status = body.status === "published" ? "approved" : "draft";
  }
  if (typeof body.visible === "boolean") changes.visible = body.visible;
  if (body.access_level === "free" || body.access_level === "members") changes.access_level = body.access_level;
  const { data, error } = await adminCms().from("cms_resources").update(changes).eq("id", body.id).is("deleted_at", null).select().single();
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json(normalizeResource(data));
}
export async function DELETE(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Falta el identificador." }, { status: 400 });
  const { error } = await adminCms().from("cms_resources").update({ deleted_at: new Date().toISOString(), status: "draft", visible: false, updated_at: new Date().toISOString() }).eq("id", id);
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json({ ok: true });
}

