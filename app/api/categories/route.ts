import { publicCms } from "../../lib/supabase-cms";

export async function GET(request: Request) {
  const section = new URL(request.url).searchParams.get("section") ?? "";
  if (!/^[a-z0-9_-]+$/.test(section))
    return Response.json({ error: "Sección inválida." }, { status: 400 });
  const result = await publicCms()
    .from("cms_section_categories")
    .select("id,section_key,slug,name,active,display_order")
    .eq("section_key", section)
    .eq("active", true)
    .order("display_order");
  return result.error
    ? Response.json({ error: "No se pudieron cargar las categorías." }, { status: 503 })
    : Response.json({ categories: result.data ?? [] });
}
