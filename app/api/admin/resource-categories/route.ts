import { isAdminSession } from "../../../lib/admin-auth";
import { normalizeResourceCategory } from "../../../lib/resource-cms";
import { adminCms } from "../../../lib/supabase-cms";

export async function GET() {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { data, error } = await adminCms().from("cms_section_categories").select("*").eq("section_key", "recursos").order("display_order");
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json({ categories: (data ?? []).map(normalizeResourceCategory) });
}
export async function POST(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const category = normalizeResourceCategory(await request.json().catch(() => null));
  if (!category.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.slug)) return Response.json({ error: "Completá nombre y un slug válido." }, { status: 400 });
  const row = { ...category, section_key: "recursos", id: category.id || crypto.randomUUID(), updated_at: new Date().toISOString() };
  delete row.created_at;
  const { data, error } = await adminCms().from("cms_section_categories").upsert(row).select().single();
  if (error) return Response.json({ error: error.code === "23505" ? "Ya existe una categoría con ese slug." : error.message }, { status: error.code === "23505" ? 409 : 503 });
  await adminCms().from("cms_resources").update({ category_id: data.id, category: data.slug, category_label: data.name }).eq("category_id", data.id);
  return Response.json(normalizeResourceCategory(data));
}
export async function DELETE(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Falta el identificador." }, { status: 400 });
  const db = adminCms();
  const category = await db.from("cms_section_categories").select("slug").eq("id", id).eq("section_key", "recursos").maybeSingle();
  if (!category.data) return Response.json({ error: "Categoría inexistente." }, { status: 404 });
  const used = await db.from("cms_resources").select("id", { count: "exact", head: true }).eq("category_id", id).is("deleted_at", null);
  if ((used.count ?? 0) > 0) return Response.json({ error: "No se puede eliminar una categoría que contiene recursos. Desactivala o reasigná primero sus recursos." }, { status: 409 });
  const { error } = await db.from("cms_section_categories").delete().eq("id", id).eq("section_key", "recursos");
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json({ ok: true });
}
