import { isAdminSession } from "../../../lib/admin-auth";
import { adminCms } from "../../../lib/supabase-cms";

export async function POST(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json() as { id?: string; slug?: string; name?: string; active?: boolean; display_order?: number };
  if (!body.name || !body.slug) return Response.json({ error: "Completá nombre y slug" }, { status: 400 });
  const id = body.id || crypto.randomUUID();
  const db = adminCms();
  const { data, error } = await db.from("cms_section_categories").upsert({
    id, section_key: "parasha", slug: body.slug, name: body.name,
    active: body.active !== false, display_order: body.display_order || 0, updated_at: new Date().toISOString(),
  }).select().single();
  if (error) return Response.json({ error: error.message }, { status: 503 });
  await db.from("cms_parasha").update({ category: body.slug, updated_at: new Date().toISOString() }).eq("category_id", id);
  return Response.json(data);
}

export async function DELETE(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Falta id" }, { status: 400 });
  const db = adminCms();
  const used = await db.from("cms_parasha").select("id", { count: "exact", head: true }).eq("category_id", id).is("deleted_at", null);
  if ((used.count || 0) > 0) return Response.json({ error: "La categoría está en uso. Reasigná sus publicaciones antes de eliminarla." }, { status: 409 });
  const { error } = await db.from("cms_section_categories").delete().eq("id", id).eq("section_key", "parasha");
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json({ ok: true });
}
