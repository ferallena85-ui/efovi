import { isAdminSession } from "../../../lib/admin-auth";
import { adminCms } from "../../../lib/supabase-cms";

const slugify = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function GET(request: Request) {
  if (!(await isAdminSession()))
    return Response.json({ error: "No autorizado" }, { status: 401 });
  const section = new URL(request.url).searchParams.get("section") ?? "";
  if (!/^[a-z0-9_-]+$/.test(section))
    return Response.json({ error: "Sección inválida." }, { status: 400 });
  const result = await adminCms().from("cms_section_categories").select("*").eq("section_key", section).order("display_order");
  return result.error ? Response.json({ error: result.error.message }, { status: 503 }) : Response.json({ categories: result.data ?? [] });
}

export async function POST(request: Request) {
  if (!(await isAdminSession()))
    return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const section = String(body?.section_key ?? "").trim();
  const name = String(body?.name ?? "").trim();
  const slug = slugify(String(body?.slug ?? "") || name);
  if (!/^[a-z0-9_-]+$/.test(section) || !name || !slug)
    return Response.json({ error: "Completá nombre y sección." }, { status: 400 });
  const db = adminCms();
  const id = String(body?.id ?? "") || crypto.randomUUID();
  const current = await db.from("cms_section_categories").select("slug").eq("id", id).maybeSingle();
  const saved = await db.from("cms_section_categories").upsert({ id, section_key: section, slug, name, active: body?.active !== false, display_order: Number(body?.display_order) || 0, updated_at: new Date().toISOString() }).select().single();
  if (saved.error) return Response.json({ error: saved.error.message }, { status: 503 });

  if (section === "recursos") {
    await db.from("cms_resources").update({ category_id: id, category: slug, category_label: name }).eq("category_id", id);
  } else if (section === "parasha") {
    await db.from("cms_parasha").update({ category_id: id, category: slug }).eq("category_id", id);
  } else if (section === "cursos") {
    await db.from("cms_courses").update({ categories: [name] }).eq("category_id", id);
  }
  if (current.data?.slug && current.data.slug !== slug) {
    if (section === "recursos") await db.from("cms_resources").update({ category: slug, category_label: name }).eq("category_id", id);
    if (section === "parasha") await db.from("cms_parasha").update({ category: slug }).eq("category_id", id);
  }
  return Response.json(saved.data);
}

export async function DELETE(request: Request) {
  if (!(await isAdminSession()))
    return Response.json({ error: "No autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const db = adminCms();
  const category = await db.from("cms_section_categories").select("section_key").eq("id", id).maybeSingle();
  if (!category.data) return Response.json({ error: "Categoría no encontrada." }, { status: 404 });
  const table = category.data.section_key === "cursos" ? "cms_courses" : category.data.section_key === "recursos" ? "cms_resources" : category.data.section_key === "parasha" ? "cms_parasha" : null;
  if (table) {
    const usage = await db.from(table).select("id", { count: "exact", head: true }).eq("category_id", id);
    if ((usage.count ?? 0) > 0)
      return Response.json({ error: "La categoría está en uso. Reasigná sus contenidos o desactivala antes de eliminarla." }, { status: 409 });
  }
  const deleted = await db.from("cms_section_categories").delete().eq("id", id);
  return deleted.error ? Response.json({ error: deleted.error.message }, { status: 503 }) : Response.json({ ok: true });
}
