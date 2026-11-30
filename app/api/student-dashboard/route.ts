import { authenticatedStudent } from "../../lib/student-auth";
import { adminCms } from "../../lib/supabase-cms";

const membershipLabels: Record<string, string> = {
  efovi: "Membresía EFOVI",
  free: "Cuenta EFOVI",
  membership_courses: "Membresía Cursos",
  membership_complete: "Membresía Completa",
};

export async function GET(request: Request) {
  const user = await authenticatedStudent(request);
  if (!user) return Response.json({ error: "Iniciá sesión para acceder a Mi espacio." }, { status: 401 });

  const db = adminCms();
  const [profileResult, membershipResult] = await Promise.all([
    db.from("profiles").select("first_name,last_name,email,role").eq("id", user.id).maybeSingle(),
    db.from("membership_subscriptions").select("plan_code,status,started_at,next_payment_at,plan_price_amount,currency").eq("user_id", user.id).eq("status", "active").order("started_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (profileResult.error || !profileResult.data) return Response.json({ error: "No pudimos cargar tu perfil." }, { status: 503 });

  const profile = profileResult.data;
  const superadmin = profile.role === "superadmin";
  let enrollments: Array<{ course_id: string; created_at: string; completed: boolean; last_accessed_at: string | null }> = [];

  if (superadmin) {
    const courses = await db.from("cms_courses").select("id").eq("status", "published").eq("visible", true).order("display_order");
    if (courses.error) return Response.json({ error: "No pudimos cargar tus cursos." }, { status: 503 });
    enrollments = (courses.data ?? []).map((course) => ({ course_id: course.id, created_at: "", completed: false, last_accessed_at: null }));
  } else {
    const enrollmentResult = await db.from("student_course_enrollments").select("course_id,created_at,completed,last_accessed_at").eq("user_id", user.id).eq("status", "active").order("created_at", { ascending: false });
    if (enrollmentResult.error) return Response.json({ error: "No pudimos cargar tus inscripciones." }, { status: 503 });
    enrollments = enrollmentResult.data ?? [];
  }

  const courseIds = enrollments.map((row) => row.course_id);
  let courses: Array<Record<string, unknown>> = [];
  if (courseIds.length) {
    const [coursesResult, modulesResult] = await Promise.all([
      db.from("cms_courses").select("id,slug,title,short_description,cover_url,cover_alt,display_order,certificate_enabled,quiz_enabled").in("id", courseIds).eq("status", "published").eq("visible", true),
      db.from("course_modules").select("id,course_id").in("course_id", courseIds).is("archived_at", null),
    ]);
    if (coursesResult.error || modulesResult.error) return Response.json({ error: "No pudimos cargar el contenido de tus cursos." }, { status: 503 });
    const modules = modulesResult.data ?? [];
    const moduleIds = modules.map((module) => module.id);
    const progressResult = moduleIds.length
      ? await db.from("student_module_progress").select("module_id,course_id,completed").eq("user_id", user.id).in("module_id", moduleIds)
      : { data: [], error: null };
    if (progressResult.error) return Response.json({ error: "No pudimos cargar tu progreso." }, { status: 503 });

    courses = (coursesResult.data ?? []).map((course) => {
      const enrollment = enrollments.find((row) => row.course_id === course.id);
      const courseModules = modules.filter((module) => module.course_id === course.id);
      const completedModules = courseModules.filter((module) => (progressResult.data ?? []).some((progress) => progress.module_id === module.id && progress.completed)).length;
      const percentage = courseModules.length ? Math.round(completedModules / courseModules.length * 100) : 0;
      return {
        ...course,
        enrolledAt: enrollment?.created_at ?? null,
        lastAccessedAt: enrollment?.last_accessed_at ?? null,
        completedModules,
        totalModules: courseModules.length,
        percentage,
        completed: Boolean(enrollment?.completed) || (course.quiz_enabled !== true && percentage === 100),
      };
    }).sort((a, b) => {
      const aEnrollment = enrollments.find((row) => row.course_id === a.id);
      const bEnrollment = enrollments.find((row) => row.course_id === b.id);
      return new Date(bEnrollment?.created_at || 0).getTime() - new Date(aEnrollment?.created_at || 0).getTime();
    });
  }

  const accessed = courses.filter((course) => course.lastAccessedAt).sort((a, b) => new Date(String(b.lastAccessedAt)).getTime() - new Date(String(a.lastAccessedAt)).getTime());
  const continueCourse = accessed[0] ?? courses[0] ?? null;
  const activeCourses = courses.filter((course) => !course.completed).length;
  const completedCourses = courses.filter((course) => course.completed).length;
  const overallProgress = courses.length ? Math.round(courses.reduce((sum, course) => sum + Number(course.percentage), 0) / courses.length) : 0;
  const firstName = profile.first_name?.trim() || profile.email?.split("@")[0] || user.email?.split("@")[0] || "Alumno/a";

  return Response.json({
    user: { firstName, role: profile.role },
    membership: { code: superadmin ? "superadmin" : membershipResult.data?.plan_code ?? "free", label: superadmin ? "Acceso total" : membershipLabels[membershipResult.data?.plan_code ?? "free"] ?? "Cuenta EFOVI", nextPaymentAt: membershipResult.data?.next_payment_at ?? null, price: membershipResult.data?.plan_price_amount ?? null, currency: membershipResult.data?.currency ?? "ARS" },
    progress: { activeCourses, completedCourses, overallProgress },
    continueCourse,
    courses,
    events: [],
  });
}
