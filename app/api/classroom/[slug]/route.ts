import { adminCms } from "../../../lib/supabase-cms";
import { authenticatedStudent, studentCanAccessCourse } from "../../../lib/student-auth";

export async function GET(request: Request, context: RouteContext<"/api/classroom/[slug]">) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "Iniciá sesión para acceder al aula." }, { status: 401 });
  const { slug } = await context.params;
  const db = adminCms();
  const courseResult = await db.from("cms_courses").select("id,slug,title,cover_url,access_type,access_modes,included_plan,quiz_enabled,certificate_enabled").eq("slug", slug).eq("visible", true).eq("status", "published").maybeSingle();
  if (courseResult.error || !courseResult.data) return Response.json({ error: "Curso no encontrado." }, { status: 404 });
  const quizEnabled = courseResult.data.quiz_enabled === true;
  if (!await studentCanAccessCourse(user.id, courseResult.data)) return Response.json({ error: "Este curso no está habilitado en tu cuenta." }, { status: 403 });
  const activityResult = await db.from("student_course_enrollments").update({ last_accessed_at: new Date().toISOString() }).eq("user_id", user.id).eq("course_id", courseResult.data.id);
  if (activityResult.error) console.error("[classroom.activity]", { userId: user.id, courseId: courseResult.data.id, code: activityResult.error.code, message: activityResult.error.message });
  const modulesResult = await db.from("course_modules").select("id,position,title,duration,topics,video_url,pdf_path,pdf_name").eq("course_id", courseResult.data.id).is("archived_at", null).order("position");
  if (modulesResult.error) return Response.json({ error: "El aula todavía no está configurada." }, { status: 503 });
  const modules = modulesResult.data ?? [];
  const ids = modules.map((module) => module.id);
  const [progressResult, questionsResult, materialsResult] = await Promise.all([
    ids.length ? db.from("student_module_progress").select("module_id,completed,approved,best_score,completed_at").eq("user_id", user.id).in("module_id", ids) : Promise.resolve({ data: [], error: null }),
    quizEnabled && ids.length ? db.from("course_quiz_questions").select("id,module_id,position,prompt,choices").in("module_id", ids).order("position") : Promise.resolve({ data: [], error: null }),
    ids.length ? db.from("course_module_materials").select("id,module_id,title,material_type,file_name,mime_type,position").in("module_id", ids).order("position") : Promise.resolve({ data: [], error: null }),
  ]);
  const progress = progressResult.data ?? [];
  const safeModules = modules.map((module, index) => {
    const previous = index === 0 ? null : progress.find((item) => item.module_id === modules[index - 1].id);
    const own = progress.find((item) => item.module_id === module.id);
    const materials = (materialsResult.data ?? []).filter((material) => material.module_id === module.id).map(({ id, title, material_type, file_name, mime_type, position }) => ({ id, title, material_type, file_name, mime_type, position }));
    return { ...module, pdf_path: undefined, pdf_name: undefined, materials, locked: index > 0 && !previous?.completed, completed: Boolean(own?.completed), approved: quizEnabled ? Boolean(own?.approved) : false, best_score: own?.best_score ?? 0, questions: (questionsResult.data ?? []).filter((question) => question.module_id === module.id).map(({ id, position, prompt, choices }) => ({ id, position, prompt, choices })) };
  });
  const completed = safeModules.filter((module) => module.completed).length;
  return Response.json({ course: { id: courseResult.data.id, slug, title: courseResult.data.title, image: courseResult.data.cover_url, quiz_enabled: quizEnabled, certificate_enabled: courseResult.data.certificate_enabled !== false }, modules: safeModules, completed, total: modules.length, percentage: modules.length ? Math.round(completed / modules.length * 100) : 0 });
}
