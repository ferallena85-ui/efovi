import { adminCms } from "../../../../../lib/supabase-cms";
import { authenticatedStudent, studentCanAccessCourse } from "../../../../../lib/student-auth";

export async function GET(request: Request, context: RouteContext<"/api/classroom/[slug]/material/[moduleId]">) {
  const user=await authenticatedStudent(request);if(!user)return Response.json({error:"No autorizado"},{status:401});
  const {slug,moduleId}=await context.params,db=adminCms();
  const course=await db.from("cms_courses").select("id,access_type,access_modes,included_plan").eq("slug",slug).maybeSingle();
  if(!course.data||!await studentCanAccessCourse(user.id,course.data))return Response.json({error:"Sin acceso"},{status:403});
  const modules=await db.from("course_modules").select("id,position").eq("course_id",course.data.id).is("archived_at",null).order("position");
  const index=(modules.data??[]).findIndex((module)=>module.id===moduleId);if(index<0)return Response.json({error:"Módulo inválido"},{status:404});
  if(index>0){const previous=await db.from("student_module_progress").select("completed").eq("user_id",user.id).eq("module_id",modules.data![index-1].id).maybeSingle();if(!previous.data?.completed)return Response.json({error:"Módulo bloqueado"},{status:403})}
  const materialId=new URL(request.url).searchParams.get("materialId")??"";
  const material=await db.from("course_module_materials").select("storage_path,external_url").eq("id",materialId).eq("module_id",moduleId).maybeSingle();
  if(material.data?.external_url)return Response.json({url:material.data.external_url});
  const path=material.data?.storage_path;if(!path)return Response.json({error:"Sin material"},{status:404});
  const signed=await db.storage.from("course-materials").createSignedUrl(path,300);
  return signed.error?Response.json({error:"No se pudo abrir el material"},{status:503}):Response.json({url:signed.data.signedUrl});
}
