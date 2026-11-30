import { authorizeProfessional } from "../../../lib/professional-auth";
import { adminCms } from "../../../lib/supabase-cms";

function safeHttps(value: unknown) { try { const url = new URL(String(value ?? "").trim()); return url.protocol === "https:" ? url.toString() : null; } catch { return null; } }
async function ownsCourse(teacherId: string, courseId: string) {
  const db = adminCms(), course = await db.from("cms_courses").select("created_by_teacher_id").eq("id", courseId).maybeSingle();
  if (course.data?.created_by_teacher_id === teacherId) return true;
  const link = await db.from("cms_course_teachers").select("course_id").eq("course_id", courseId).eq("teacher_id", teacherId).maybeSingle(); return Boolean(link.data);
}
export async function POST(request: Request) {
  const access = await authorizeProfessional(request, "create_courses"); if (!access.ok) return Response.json({ error: access.message }, { status: access.status });
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const body = await request.json().catch(() => null) as Record<string, unknown> | null, courseId = String(body?.courseId ?? "");
    if (!courseId || !await ownsCourse(access.teacher.id, courseId)) return Response.json({ error: "No autorizado" }, { status: 403 });
    const url = safeHttps(body?.url), materialType = body?.materialType === "video" ? "video" : "link"; if (!url) return Response.json({ error: "Ingresá una URL HTTPS válida." }, { status: 400 });
    return Response.json({ id: crypto.randomUUID(), title: String(body?.title ?? "").trim() || (materialType === "video" ? "Video" : "Recurso externo"), material_type: materialType, storage_path: null, external_url: url, file_name: "", mime_type: "text/uri-list", position: Number(body?.position) || 0 });
  }
  const form = await request.formData().catch(() => null), file = form?.get("file"), courseId = String(form?.get("courseId") ?? ""), moduleId = String(form?.get("moduleId") ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!(file instanceof File) || !courseId || !moduleId || !await ownsCourse(access.teacher.id, courseId)) return Response.json({ error: "Solicitud inválida o no autorizada." }, { status: 403 });
  const isPdf=file.type==="application/pdf",isImage=["image/jpeg","image/png","image/webp"].includes(file.type); if((!isPdf&&!isImage)||file.size>(isPdf?15:8)*1024*1024)return Response.json({error:"Usá PDF de hasta 15 MB o JPG, PNG y WebP de hasta 8 MB."},{status:400});
  const ext=file.name.split(".").pop()?.toLowerCase()||(isPdf?"pdf":"jpg"),path=`drafts/${access.teacher.id}/${courseId}/${moduleId}/${crypto.randomUUID()}.${ext}`,db=adminCms(),upload=await db.storage.from("course-materials").upload(path,file,{contentType:file.type}); if(upload.error)return Response.json({error:upload.error.message},{status:503});
  return Response.json({id:crypto.randomUUID(),title:file.name.replace(/\.[^.]+$/,""),material_type:isPdf?"pdf":"image",storage_path:path,external_url:null,file_name:file.name,mime_type:file.type,position:Number(form?.get("position"))||0});
}
