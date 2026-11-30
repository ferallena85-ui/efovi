import { adminCms } from "../../../../lib/supabase-cms";
import {
  authenticatedStudent,
  studentCanAccessCourse,
} from "../../../../lib/student-auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const user = await authenticatedStudent(request);
  if (!user)
    return Response.json({ error: "Tu sesión venció." }, { status: 401 });

  const { slug } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    moduleId?: string;
  } | null;
  if (!body?.moduleId)
    return Response.json({ error: "Módulo inválido." }, { status: 400 });

  const db = adminCms();
  const course = await db
    .from("cms_courses")
    .select("id,access_type,access_modes,included_plan,quiz_enabled")
    .eq("slug", slug)
    .eq("status", "published")
    .eq("visible", true)
    .maybeSingle();
  if (
    !course.data ||
    !(await studentCanAccessCourse(user.id, course.data))
  )
    return Response.json(
      { error: "No tenés acceso a este curso." },
      { status: 403 },
    );

  const modulesResult = await db
    .from("course_modules")
    .select("id")
    .eq("course_id", course.data.id)
    .is("archived_at", null)
    .order("position");
  if (modulesResult.error)
    return Response.json(
      { error: "No pudimos cargar los módulos." },
      { status: 503 },
    );
  const modules = modulesResult.data ?? [];
  if (!modules.some((module) => module.id === body.moduleId))
    return Response.json({ error: "Módulo no encontrado." }, { status: 404 });

  const now = new Date().toISOString();
  const saved = await db.from("student_module_progress").upsert(
    {
      user_id: user.id,
      course_id: course.data.id,
      module_id: body.moduleId,
      completed: true,
      completed_at: now,
      updated_at: now,
    },
    { onConflict: "user_id,module_id" },
  );
  if (saved.error) {
    console.error("[classroom.progress]", {
      code: saved.error.code,
      message: saved.error.message,
      courseId: course.data.id,
      moduleId: body.moduleId,
      userId: user.id,
    });
    return Response.json(
      { error: "No pudimos guardar el progreso. Intentá nuevamente." },
      { status: 503 },
    );
  }

  const progress = await db
    .from("student_module_progress")
    .select("module_id,completed,approved")
    .eq("user_id", user.id)
    .eq("course_id", course.data.id)
    .in(
      "module_id",
      modules.map((module) => module.id),
    );
  const rows = progress.data ?? [];
  const completed = modules.filter((module) =>
    rows.some((row) => row.module_id === module.id && row.completed),
  ).length;
  const allContentCompleted = modules.length > 0 && completed === modules.length;
  const evaluationApproved =
    !course.data.quiz_enabled ||
    modules.every((module) =>
      rows.some((row) => row.module_id === module.id && row.approved),
    );
  if (allContentCompleted && evaluationApproved) {
    await db
      .from("student_course_enrollments")
      .update({ completed: true, completed_at: now })
      .eq("user_id", user.id)
      .eq("course_id", course.data.id);
  }

  return Response.json({
    ok: true,
    completed,
    total: modules.length,
    percentage: modules.length
      ? Math.round((completed / modules.length) * 100)
      : 0,
  });
}
