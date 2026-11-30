import { adminCms } from "../../../../lib/supabase-cms";
import { authenticatedStudent, studentCanAccessCourse } from "../../../../lib/student-auth";

export async function POST(request: Request, context: RouteContext<"/api/classroom/[slug]/quiz">) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { slug } = await context.params;
  const body = await request.json().catch(() => null) as { moduleId?:string;answers?:number[] } | null;
  if (!body?.moduleId || !Array.isArray(body.answers)) return Response.json({ error: "Completá todas las respuestas." }, { status: 400 });
  const db = adminCms();
  const course = await db.from("cms_courses").select("id,access_type,access_modes,included_plan,quiz_enabled").eq("slug", slug).maybeSingle();
  if (!course.data || !await studentCanAccessCourse(user.id, course.data)) return Response.json({ error: "Sin acceso al curso." }, { status: 403 });
  if (!course.data.quiz_enabled) return Response.json({ error: "Este curso no tiene evaluación habilitada." }, { status: 409 });
  const modulesResult = await db.from("course_modules").select("id,position").eq("course_id", course.data.id).is("archived_at", null).order("position");
  const modules = modulesResult.data ?? [], index = modules.findIndex((module) => module.id === body.moduleId);
  if (index < 0) return Response.json({ error: "Módulo inválido." }, { status: 404 });
  if (index > 0) {
    const previous = await db.from("student_module_progress").select("approved").eq("user_id", user.id).eq("module_id", modules[index - 1].id).maybeSingle();
    if (!previous.data?.approved) return Response.json({ error: "Primero aprobá el módulo anterior." }, { status: 403 });
  }
  const questions = await db.from("course_quiz_questions").select("position,correct_option").eq("module_id", body.moduleId).order("position");
  if (questions.error || !questions.data?.length) return Response.json({ error: "El cuestionario no está completo." }, { status: 409 });
  if (body.answers.length !== questions.data.length || body.answers.some((answer) => !Number.isInteger(answer) || answer < 0)) return Response.json({ error: "Completá todas las respuestas." }, { status: 400 });
  const results = questions.data.map((question, questionIndex) => body.answers?.[questionIndex] === question.correct_option);
  const score = results.filter(Boolean).length;
  const percentage = Math.round(score / questions.data.length * 100), approved = percentage >= 70, now = new Date().toISOString();
  const attempt = await db.from("quiz_attempts").insert({ user_id:user.id, course_id:course.data.id, module_id:body.moduleId, score, percentage, approved, answers:body.answers });
  if (attempt.error) return Response.json({ error: "No se pudo registrar el intento." }, { status: 503 });
  const current = await db.from("student_module_progress").select("best_score,approved").eq("user_id", user.id).eq("module_id", body.moduleId).maybeSingle();
  await db.from("student_module_progress").upsert({ user_id:user.id, course_id:course.data.id, module_id:body.moduleId, best_score:Math.max(score,current.data?.best_score??0), approved:Boolean(current.data?.approved)||approved, completed_at:approved?(current.data?.approved?undefined:now):undefined, updated_at:now });
  if (approved) {
    const progress = await db.from("student_module_progress").select("module_id,completed,approved").eq("user_id", user.id).eq("course_id", course.data.id).in("module_id", modules.map((module) => module.id));
    const rows = progress.data ?? [];
    const finished = modules.every((module) => rows.some((row) => row.module_id === module.id && row.completed && row.approved));
    if (finished) await db.from("student_course_enrollments").update({ completed:true, completed_at:now }).eq("user_id", user.id).eq("course_id", course.data.id);
  }
  return Response.json({ score, total: questions.data.length, percentage, approved, results });
}
