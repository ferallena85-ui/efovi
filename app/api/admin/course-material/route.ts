import { isAdminSession } from "../../../lib/admin-auth";
import { authorizeProfessional } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";

function safeHttpsUrl(value: unknown) { try { const url = new URL(String(value ?? "").trim()); return url.protocol === "https:" ? url.toString() : null; } catch { return null; } }
async function canEditCourse(request: Request, courseId: string) {
  if (await isAdminSession()) return true;
  const access = await authorizeProfessional(request, "create_courses"); if (!access.ok) return false;
  const db = adminCms(), course = await db.from("cms_courses").select("created_by_teacher_id").eq("id", courseId).maybeSingle();
  if (course.data?.created_by_teacher_id === access.teacher.id) return true;
  const link = await db.from("cms_course_teachers").select("course_id").eq("course_id", courseId).eq("teacher_id", access.teacher.id).maybeSingle(); return Boolean(link.data);
}
async function materialContext(id: string) {
  const db = adminCms(), material = await db.from("course_module_materials").select("*,module:course_modules(course_id)").eq("id", id).maybeSingle();
  const moduleValue = material.data?.module as { course_id?: string } | { course_id?: string }[] | null, courseId = Array.isArray(moduleValue) ? moduleValue[0]?.course_id : moduleValue?.course_id;
  return { db, material, courseId: courseId ?? "" };
}
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "", { db, material, courseId } = await materialContext(id);
  if (material.error || !material.data || !courseId) return Response.json({ error: "Material no encontrado." }, { status: 404 });
  if (!await canEditCourse(request, courseId)) return Response.json({ error: "No autorizado" }, { status: 403 });
  if (material.data.external_url) return Response.json({ url: material.data.external_url });
  const signed = await db.storage.from("course-materials").createSignedUrl(material.data.storage_path, 300);
  return signed.error ? Response.json({ error: "No se pudo abrir el material." }, { status: 503 }) : Response.json({ url: signed.data.signedUrl });
}
export async function POST(request: Request) {
  const db = adminCms(), contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const courseId = String(body?.courseId ?? "").replace(/[^a-zA-Z0-9_-]/g, ""), moduleId = String(body?.moduleId ?? "").replace(/[^a-zA-Z0-9_-]/g, ""), materialType = body?.materialType === "video" ? "video" : "link", externalUrl = safeHttpsUrl(body?.url);
    if (!courseId || !moduleId || !externalUrl) return Response.json({ error: "Ingresá un enlace HTTPS válido." }, { status: 400 });
    if (!await canEditCourse(request, courseId)) return Response.json({ error: "No autorizado" }, { status: 403 });
    const moduleResult = await db.from("course_modules").select("id").eq("id", moduleId).eq("course_id", courseId).maybeSingle(); if (!moduleResult.data) return Response.json({ error: "El módulo no pertenece al curso." }, { status: 400 });
    const count = await db.from("course_module_materials").select("id", { count: "exact", head: true }).eq("module_id", moduleId);
    const row = { id: crypto.randomUUID(), module_id: moduleId, title: String(body?.title ?? "").trim().slice(0,180) || (materialType === "video" ? "Video" : "Recurso externo"), material_type: materialType, external_url: externalUrl, storage_path: null, file_name: "", mime_type: "text/uri-list", position: count.count ?? 0, updated_at: new Date().toISOString() };
    const saved = await db.from("course_module_materials").insert(row).select().single(); return saved.error ? Response.json({ error: saved.error.message }, { status: 503 }) : Response.json(saved.data);
  }
  const form = await request.formData().catch(() => null), file = form?.get("file"), courseId = String(form?.get("courseId") ?? "").replace(/[^a-zA-Z0-9_-]/g, ""), moduleId = String(form?.get("moduleId") ?? "").replace(/[^a-zA-Z0-9_-]/g, ""), materialId = String(form?.get("materialId") ?? "").replace(/[^a-f0-9-]/g, ""), title = String(form?.get("title") ?? "").trim().slice(0,180);
  if (!(file instanceof File)) return Response.json({ error: "Seleccioná un archivo." }, { status: 400 });
  const isPdf = file.type === "application/pdf", isImage = ["image/jpeg","image/png","image/webp"].includes(file.type);
  if ((!isPdf && !isImage) || file.size > (isPdf ? 15 : 8) * 1024 * 1024) return Response.json({ error: "Usá PDF de hasta 15 MB o JPG, PNG y WebP de hasta 8 MB." }, { status: 400 });
  if (!courseId || !moduleId || !await canEditCourse(request, courseId)) return Response.json({ error: "No autorizado" }, { status: 403 });
  const moduleResult = await db.from("course_modules").select("id").eq("id", moduleId).eq("course_id", courseId).maybeSingle(); if (!moduleResult.data) return Response.json({ error: "El módulo no pertenece al curso." }, { status: 400 });
  const ext = file.name.split(".").pop()?.toLowerCase() || (isPdf ? "pdf" : "jpg"), path = `${courseId}/${moduleId}/${crypto.randomUUID()}.${ext}`, upload = await db.storage.from("course-materials").upload(path, file, { contentType: file.type }); if (upload.error) return Response.json({ error: upload.error.message }, { status: 503 });
  let previousPath = "", position = 0; if (materialId) { const previous = await db.from("course_module_materials").select("storage_path,position").eq("id", materialId).eq("module_id", moduleId).maybeSingle(); if (!previous.data) { await db.storage.from("course-materials").remove([path]); return Response.json({ error: "Material no encontrado." }, { status: 404 }); } previousPath = previous.data.storage_path ?? ""; position = previous.data.position; } else { const count = await db.from("course_module_materials").select("id", { count: "exact", head: true }).eq("module_id", moduleId); position = count.count ?? 0; }
  const row = { id: materialId || crypto.randomUUID(), module_id: moduleId, title: title || file.name.replace(/\.[^.]+$/i, ""), material_type: isPdf ? "pdf" : "image", storage_path: path, external_url: null, file_name: file.name, mime_type: file.type, position, updated_at: new Date().toISOString() }, saved = await db.from("course_module_materials").upsert(row).select().single();
  if (saved.error) { await db.storage.from("course-materials").remove([path]); return Response.json({ error: saved.error.message }, { status: 503 }); } if (previousPath && previousPath !== path) await db.storage.from("course-materials").remove([previousPath]); return Response.json(saved.data);
}
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "", { db, material, courseId } = await materialContext(id);
  if (!material.data || !courseId) return Response.json({ error: "Material no encontrado." }, { status: 404 }); if (!await canEditCourse(request, courseId)) return Response.json({ error: "No autorizado" }, { status: 403 });
  if (material.data.storage_path) { const storage = await db.storage.from("course-materials").remove([material.data.storage_path]); if (storage.error) return Response.json({ error: storage.error.message }, { status: 503 }); }
  const deleted = await db.from("course_module_materials").delete().eq("id", id); return deleted.error ? Response.json({ error: deleted.error.message }, { status: 503 }) : Response.json({ ok: true });
}
