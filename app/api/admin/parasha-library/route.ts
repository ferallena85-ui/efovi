import { isAdminSession } from "../../../lib/admin-auth";
import { getParashaLibrary } from "../../../lib/parasha-cms";
import { adminCms } from "../../../lib/supabase-cms";
import { videoEmbed } from "../../../parasha/content-media";

export async function GET() {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  try { return Response.json(await getParashaLibrary(true)); }
  catch { return Response.json({ error: "No se pudo cargar la biblioteca. Verificá la migración." }, { status: 503 }); }
}

export async function PUT(request: Request) {
  if (!await isAdminSession()) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.portion_slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.portion_slug)) return Response.json({ error: "Parashá inválida" }, { status: 400 });
  const str = (key: string) => typeof body[key] === "string" ? body[key].trim() : "";
  const video = str("video_url");
  if (video && !videoEmbed(video)) return Response.json({ error: "Ingresá una URL válida de YouTube o Vimeo." }, { status: 400 });
  const row = { portion_slug: body.portion_slug, title: str("title"), biblical_reference: str("biblical_reference"), description: str("description"), banner_url: str("banner_url") || null, banner_path: str("banner_path") || null, cover_url: str("cover_url") || null, cover_path: str("cover_path") || null, subtitle: str("subtitle"), content: str("content"), video_url: video || null, author: str("author"), sources: str("sources"), status: body.status === "published" ? "published" : "draft", updated_at: new Date().toISOString() };
  if (!row.title) return Response.json({ error: "Ingresá un título." }, { status: 400 });
  const { data, error } = await adminCms().from("parasha_summaries").upsert(row).select().single();
  return error ? Response.json({ error: error.message }, { status: 503 }) : Response.json(data);
}
