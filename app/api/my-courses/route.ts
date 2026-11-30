import { authenticatedStudent } from "../../lib/student-auth";
import { adminCms } from "../../lib/supabase-cms";

export async function GET(request: Request) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "Iniciá sesión para ver tus cursos." }, { status: 401 });
  const db = adminCms();
  const profile = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  let courseIds: string[] = [];
  if (profile.data?.role === "superadmin") {
    const result = await db.from("cms_courses").select("id").eq("status", "published").eq("visible", true);
    if (result.error) return Response.json({ error: "No se pudieron cargar tus inscripciones." }, { status: 503 });
    courseIds = (result.data ?? []).map((row) => row.id);
  } else {
    const result = await db.from("student_course_enrollments").select("course_id,created_at").eq("user_id", user.id).eq("status", "active").order("created_at", { ascending: false });
    if (result.error) return Response.json({ error: "No se pudieron cargar tus inscripciones." }, { status: 503 });
    courseIds = (result.data ?? []).map((row) => row.course_id);
  }
  if (!courseIds.length) return Response.json({ courses: [] });
  const coursesResult = await db.from("cms_courses").select("id,slug,title,short_description,cover_url,cover_alt,certificate_enabled").in("id", courseIds).eq("status", "published").eq("visible", true);
  if (coursesResult.error) return Response.json({ error: "No se pudieron cargar los cursos." }, { status: 503 });
  const modulesResult = await db.from("course_modules").select("id,course_id").in("course_id", courseIds).is("archived_at", null);
  const moduleIds = (modulesResult.data ?? []).map((module) => module.id);
  const progressResult = moduleIds.length ? await db.from("student_module_progress").select("module_id,completed").eq("user_id", user.id).in("module_id", moduleIds) : { data: [], error: null };
  const order = new Map(courseIds.map((id, index) => [id, index]));
  const courses = (coursesResult.data ?? []).map((course) => {
    const modules = (modulesResult.data ?? []).filter((module) => module.course_id === course.id);
    const completed = modules.filter((module) => (progressResult.data ?? []).some((item) => item.module_id === module.id && item.completed)).length;
    return { ...course, completedModules: completed, totalModules: modules.length, percentage: modules.length ? Math.round(completed / modules.length * 100) : 0 };
  }).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return Response.json({ courses });
}
