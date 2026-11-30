import { isAdminSession } from "../../../lib/admin-auth";
import {
  normalizeCourseDetail,
  type CourseAccessType,
  type CourseModuleContent,
} from "../../../lib/course-content";
import {
  legacyDetailForCourse,
  legacyTeacher,
} from "../../../lib/course-legacy";
import {
  adminCms,
  isLegacySeedCourseId,
  type CmsCourse,
  type CmsTeacher,
} from "../../../lib/supabase-cms";
import { therapists } from "../../../terapeutas/therapists-data";

const defaultSettings = {
  id: true,
  eyebrow: "",
  title: "",
  intro: "",
  featured_title: "",
  meta_title: "",
  meta_description: "",
};
const unavailable = (detail: string) => {
  console.error("[admin.courses] Supabase no disponible:", detail);
  return Response.json(
    {
      error: "No se pudo conectar con el servicio de cursos.",
      ...(process.env.NODE_ENV === "development" ? { detail } : {}),
      courses: [],
      settings: defaultSettings,
      teachers: [],
    },
    { status: 503 },
  );
};
const validAccess = new Set<CourseAccessType>([
  "free",
  "paid",
  "membership",
  "paid_membership",
]);

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
function list(value: unknown) {
  return Array.isArray(value) ? value.map(text).filter(Boolean) : [];
}
function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
function legacyTeachers(): CmsTeacher[] {
  return therapists
    .map((teacher) => legacyTeacher(teacher.id))
    .filter((teacher): teacher is CmsTeacher => Boolean(teacher));
}

function enrichCourse(value: CmsCourse) {
  const accessType = validAccess.has(value.access_type as CourseAccessType)
    ? (value.access_type as CourseAccessType)
    : value.access_modes?.includes("free")
      ? "free"
      : value.access_modes?.includes("included_in_membership")
        ? "paid_membership"
        : "paid";
  return {
    ...value,
    teacher_id: value.teacher_id ?? null,
    detail_content:
      value.detail_content && Object.keys(value.detail_content).length
        ? normalizeCourseDetail(value.detail_content, true)
        : legacyDetailForCourse(value),
    access_type: accessType,
    currency: value.currency || "USD",
    price_amount: Number(value.price_amount ?? value.price_usd ?? 0),
    access_text: value.access_text ?? "",
    quiz_enabled: value.quiz_enabled === true,
    certificate_enabled: value.certificate_enabled !== false,
  };
}

async function loadClassroomModules(
  client: ReturnType<typeof adminCms>,
  courses: ReturnType<typeof enrichCourse>[],
) {
  const ids = courses.map((course) => course.id);
  if (!ids.length) return courses;
  const modulesResult = await client
    .from("course_modules")
    .select("*")
    .in("course_id", ids)
    .is("archived_at", null)
    .order("position");
  if (modulesResult.error) return courses; // Compatibilidad antes de ejecutar la migración del aula.
  const moduleIds = (modulesResult.data ?? []).map((item) => item.id);
  const materialsResult = moduleIds.length
    ? await client
        .from("course_module_materials")
        .select("*")
        .in("module_id", moduleIds)
        .order("position")
    : { data: [], error: null };
  const questionsResult = moduleIds.length
    ? await client
        .from("course_quiz_questions")
        .select("*")
        .in("module_id", moduleIds)
        .order("position")
    : { data: [], error: null };
  const materials = materialsResult.error ? [] : (materialsResult.data ?? []);
  const questions = questionsResult.error ? [] : (questionsResult.data ?? []);
  return courses.map((course) => {
    const modules = (modulesResult.data ?? [])
      .filter((item) => item.course_id === course.id)
      .map((item) => ({
        id: item.id,
        title: item.title,
        duration: item.duration,
        topics: Array.isArray(item.topics) ? item.topics : [],
        video_url: item.video_url ?? "",
        pdf_path: item.pdf_path ?? "",
        pdf_name: item.pdf_name ?? "",
        materials: materials.filter(
          (material) => material.module_id === item.id,
        ),
        quiz: questions
          .filter((question) => question.module_id === item.id)
          .map((question) => ({
            id: question.id,
            prompt: question.prompt,
            options: question.choices,
            correct_option: question.correct_option,
          })),
      }));
    return modules.length
      ? {
          ...course,
          detail_content: {
            ...course.detail_content,
            modules,
            module_count: modules.length,
          },
        }
      : course;
  });
}

async function syncClassroomModules(
  client: ReturnType<typeof adminCms>,
  courseId: string,
  modules: CourseModuleContent[],
  quizEnabled: boolean,
) {
  const existing = await client
    .from("course_modules")
    .select("id,position")
    .eq("course_id", courseId);
  if (existing.error) {
    if (
      /course_modules|schema cache|does not exist/i.test(existing.error.message)
    )
      return;
    throw new Error(existing.error.message);
  }
  const normalized = normalizeCourseDetail({ modules }).modules;
  const keep = new Set(normalized.map((module) => module.id));
  for (const old of existing.data ?? []) {
    if (keep.has(old.id)) continue;
    const progress = await client
      .from("student_module_progress")
      .select("module_id", { count: "exact", head: true })
      .eq("module_id", old.id);
    const removal =
      (progress.count ?? 0) > 0
        ? await client
            .from("course_modules")
            .update({ archived_at: new Date().toISOString() })
            .eq("id", old.id)
        : await client.from("course_modules").delete().eq("id", old.id);
    if (removal.error) throw new Error(removal.error.message);
  }
  // Libera temporalmente las posiciones para permitir reordenar sin chocar con el índice único.
  const keptExisting = (existing.data ?? []).filter((item) =>
    keep.has(item.id),
  );
  for (let index = 0; index < keptExisting.length; index++) {
    const moved = await client
      .from("course_modules")
      .update({ position: 1000000 + index })
      .eq("id", keptExisting[index].id);
    if (moved.error) throw new Error(moved.error.message);
  }
  for (let index = 0; index < normalized.length; index++) {
    const courseModule = normalized[index];
    const moduleRow = {
      id: courseModule.id,
      course_id: courseId,
      position: index,
      title: courseModule.title,
      duration: courseModule.duration,
      topics: courseModule.topics,
      video_url: courseModule.video_url || null,
      pdf_path: courseModule.pdf_path || null,
      pdf_name: courseModule.pdf_name || null,
      archived_at: null,
      updated_at: new Date().toISOString(),
    };
    const saved = await client
      .from("course_modules")
      .upsert(moduleRow)
      .select("id")
      .single();
    if (saved.error) throw new Error(saved.error.message);
    const quiz = (courseModule.quiz ?? [])
      .map((question, questionIndex) => ({
        id: question.id,
        module_id: courseModule.id,
        position: questionIndex + 1,
        prompt: question.prompt,
        choices: question.options,
        correct_option: question.correct_option,
        updated_at: new Date().toISOString(),
      }));
    if (quizEnabled) {
      const oldQuestions = await client
        .from("course_quiz_questions")
        .select("id")
        .eq("module_id", courseModule.id);
      if (oldQuestions.error) throw new Error(oldQuestions.error.message);
      const questionIds = new Set(quiz.map((question) => question.id));
      const removeIds = (oldQuestions.data ?? [])
        .map((question) => question.id)
        .filter((id) => !questionIds.has(id));
      if (removeIds.length)
        await client.from("course_quiz_questions").delete().in("id", removeIds);
      if (quiz.length) {
        const result = await client.from("course_quiz_questions").upsert(quiz);
        if (result.error) throw new Error(result.error.message);
      }
    }
    for (
      let materialIndex = 0;
      materialIndex < (courseModule.materials ?? []).length;
      materialIndex++
    ) {
      const material = courseModule.materials![materialIndex];
      if (!material.id || (!material.storage_path && !material.external_url)) continue;
      const materialUpdate = await client
        .from("course_module_materials")
        .upsert({
          id: material.id,
          module_id: courseModule.id,
          title: material.title,
          material_type: material.material_type,
          storage_path: material.storage_path,
          external_url: material.external_url,
          file_name: material.file_name,
          mime_type: material.mime_type,
          position: materialIndex,
          updated_at: new Date().toISOString(),
        });
      if (
        materialUpdate.error &&
        !/course_module_materials|schema cache|does not exist/i.test(
          materialUpdate.error.message,
        )
      )
        throw new Error(materialUpdate.error.message);
    }
    const materialIds = new Set((courseModule.materials ?? []).map((material) => material.id));
    const existingMaterials = await client.from("course_module_materials").select("id").eq("module_id", courseModule.id);
    const removedMaterialIds = (existingMaterials.data ?? []).map((material) => material.id).filter((id) => !materialIds.has(id));
    if (removedMaterialIds.length) await client.from("course_module_materials").delete().in("id", removedMaterialIds);
  }
}

export async function GET() {
  if (!(await isAdminSession()))
    return Response.json({ error: "No autorizado" }, { status: 401 });
  try {
    const client = adminCms();
    const [courseResult, settingsResult, teacherResult, assignmentResult] = await Promise.all([
      client.from("cms_courses").select("*").order("display_order"),
      client
        .from("course_page_settings")
        .select("*")
        .eq("id", true)
        .maybeSingle(),
      client
        .from("cms_teachers")
        .select("*")
        .eq("active", true)
        .order("display_order"),
      client.from("cms_course_teachers").select("course_id,teacher_id"),
    ]);
    if (courseResult.error) return unavailable(courseResult.error.message);
    if (settingsResult.error) return unavailable(settingsResult.error.message);
    const baseCourses = Array.isArray(courseResult.data)
      ? (courseResult.data as CmsCourse[])
          .filter((course) => !isLegacySeedCourseId(course.id))
          .map(enrichCourse)
      : [];
    const coursesWithModules = await loadClassroomModules(client, baseCourses);
    const courses = coursesWithModules.map((course) => ({
      ...course,
      teacher_ids: assignmentResult.error
        ? (course.teacher_id ? [course.teacher_id] : [])
        : (assignmentResult.data ?? []).filter((item) => item.course_id === course.id).map((item) => item.teacher_id),
    }));
    const teachers =
      teacherResult.error || !Array.isArray(teacherResult.data)
        ? legacyTeachers()
        : teacherResult.data;
    return Response.json({
      courses,
      settings: settingsResult.data ?? defaultSettings,
      teachers,
    });
  } catch (error) {
    return unavailable(
      error instanceof Error ? error.message : "Error desconocido",
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdminSession()))
    return Response.json({ error: "No autorizado" }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "El cuerpo de la solicitud no es JSON válido." },
      { status: 400 },
    );
  }
  const id = text(body.id) || crypto.randomUUID();
  const title = text(body.title);
  const shortDescription = text(body.short_description);
  const coverUrl = text(body.cover_url);
  const detail = normalizeCourseDetail(body.detail_content, true);
  const quizEnabled = body.quiz_enabled === true;
  if (quizEnabled) {
    for (let moduleIndex = 0; moduleIndex < detail.modules.length; moduleIndex++) {
      const questions = detail.modules[moduleIndex].quiz ?? [];
      for (let questionIndex = 0; questionIndex < questions.length; questionIndex++) {
        const question = questions[questionIndex], options = question.options.map((option) => option.trim());
        const label = `Módulo ${moduleIndex + 1}, pregunta ${questionIndex + 1}`;
        if (!question.prompt.trim()) return Response.json({ error: `${label}: escribí el texto de la pregunta.` }, { status: 400 });
        if (options.length < 2 || options.length > 4 || options.some((option) => !option)) return Response.json({ error: `${label}: completá entre 2 y 4 opciones.` }, { status: 400 });
        if (!Number.isInteger(question.correct_option) || question.correct_option < 0 || question.correct_option >= options.length) return Response.json({ error: `${label}: seleccioná una respuesta correcta válida.` }, { status: 400 });
      }
    }
  }
  const publicDetail = {
    ...detail,
    modules: detail.modules.map((module) => ({
      id: module.id,
      title: module.title,
      duration: module.duration,
      topics: module.topics,
    })),
  };
  const accessType = validAccess.has(body.access_type as CourseAccessType)
    ? (body.access_type as CourseAccessType)
    : "paid";
  const rawPrice = Number(body.price_amount ?? body.price_usd ?? 0);
  const priceAmount = Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0;
  const requestedTeacherIds = Array.from(new Set(list(body.teacher_ids)));
  let teacherId = requestedTeacherIds[0] || text(body.teacher_id) || null;
  const accessModes =
    accessType === "free"
      ? ["free"]
      : accessType === "membership"
        ? ["included_in_membership"]
        : accessType === "paid_membership"
          ? ["paid", "included_in_membership"]
          : ["paid"];
  try {
    const client = adminCms();
    const existingCourse = await client
      .from("cms_courses")
      .select("slug,status")
      .eq("id", id)
      .maybeSingle();
    if (existingCourse.error) return unavailable(existingCourse.error.message);
    const requestedSlug = slugify(text(body.slug));
    let slug =
      requestedSlug ||
      existingCourse.data?.slug ||
      (title ? slugify(title) : `draft-${id}`);
    if (teacherId) {
      const teacherResult = await client
        .from("cms_teachers")
        .select("id")
        .eq("id", teacherId)
        .eq("active", true)
        .maybeSingle();
      if (
        (!teacherResult.data && !teacherResult.error) ||
        (teacherResult.error &&
          !therapists.some((teacher) => teacher.id === teacherId))
      ) {
        teacherId = null;
      }
    }
    const duplicate = await client
      .from("cms_courses")
      .select("id")
      .eq("slug", slug)
      .neq("id", id)
      .maybeSingle();
    if (duplicate.data) slug = `${slug}-${id.slice(0, 8).toLowerCase()}`;
    const categoryId = text(body.category_id) || null;
    const category = categoryId ? await client.from("cms_section_categories").select("id,name").eq("id", categoryId).eq("section_key", "cursos").maybeSingle() : { data: null, error: null };
    if (category.error || (categoryId && !category.data)) return Response.json({ error: "La categoría seleccionada no es válida." }, { status: 400 });
    const row = {
      id,
      slug,
      title,
      short_description: shortDescription,
      cover_url: coverUrl,
      cover_path: text(body.cover_path) || null,
      cover_alt: text(body.cover_alt) || `Imagen del curso ${title}`,
      badge: text(body.badge) || null,
      button_label: text(body.button_label) || "Ver más",
      button_href: text(body.button_href) || `/cursos/${slug}`,
      status: ["draft", "published", "coming_soon"].includes(text(body.status))
        ? text(body.status)
        : existingCourse.data?.status || "published",
      visible: body.visible !== false,
      featured: body.featured === true,
      display_order: Math.max(0, Math.trunc(Number(body.display_order) || 0)),
      show_on_home: body.show_on_home === true,
      home_sort_order: Math.max(0, Math.trunc(Number(body.home_sort_order) || 0)),
      access_modes: accessModes,
      price_usd:
        text(body.currency).toUpperCase() === "USD"
          ? priceAmount
          : Number(body.price_usd) || 0,
      discount_percent: Number(body.discount_percent) || null,
      categories: category.data ? [category.data.name] : [],
      category_id: categoryId,
      included_plan: text(body.included_plan) || null,
      teacher_id: teacherId,
      detail_content: publicDetail,
      access_type: accessType,
      currency: text(body.currency).toUpperCase(),
      price_amount: priceAmount,
      access_text: text(body.access_text) || null,
      quiz_enabled: quizEnabled,
      certificate_enabled: body.certificate_enabled !== false,
      review_status: "approved",
      review_note: null,
      pending_changes: null,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await client
      .from("cms_courses")
      .upsert(row)
      .select()
      .single();
    if (error) return unavailable(error.message);
    const teacherIds = requestedTeacherIds.length ? requestedTeacherIds : (teacherId ? [teacherId] : []);
    const validTeachers = teacherIds.length
      ? await client.from("cms_teachers").select("id").in("id", teacherIds).eq("active", true)
      : { data: [], error: null };
    if (validTeachers.error) return unavailable(validTeachers.error.message);
    const acceptedIds = (validTeachers.data ?? []).map((item) => item.id);
    const cleared = await client.from("cms_course_teachers").delete().eq("course_id", id);
    if (cleared.error) return unavailable(cleared.error.message);
    if (acceptedIds.length) {
      const linked = await client.from("cms_course_teachers").insert(acceptedIds.map((assignedTeacherId) => ({ course_id: id, teacher_id: assignedTeacherId })));
      if (linked.error) return unavailable(linked.error.message);
    }
    await syncClassroomModules(client, id, detail.modules, quizEnabled);
    return Response.json(
      { ...enrichCourse({ ...(data as CmsCourse), detail_content: detail }), teacher_ids: acceptedIds },
    );
  } catch (error) {
    return unavailable(
      error instanceof Error ? error.message : "Error desconocido",
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminSession())) return Response.json({ error: "No autorizado" }, { status: 401 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const id = text(body?.id);
  const action = text(body?.action);
  if (!id || !["return", "approve"].includes(action)) return Response.json({ error: "Operación inválida." }, { status: 400 });
  const client = adminCms();
  if (action === "return") {
    const result = await client.from("cms_courses").update({ review_status: "changes_requested", review_note: text(body?.note), reviewed_at: new Date().toISOString() }).eq("id", id);
    return result.error ? unavailable(result.error.message) : Response.json({ ok: true });
  }
  const current = await client.from("cms_courses").select("pending_changes").eq("id", id).maybeSingle();
  if (current.error || !current.data) return unavailable(current.error?.message || "Curso inexistente.");
  const rawChanges = current.data.pending_changes && typeof current.data.pending_changes === "object" ? current.data.pending_changes as Record<string, unknown> : {};
  const {_submitted_by_teacher_id:submittedBy,...changes}=rawChanges;
  void submittedBy;
  const detail = normalizeCourseDetail(changes.detail_content, true);
  const publicDetail = { ...detail, modules: detail.modules.map((module) => ({ id: module.id, title: module.title, duration: module.duration, topics: module.topics })) };
  const result = await client.from("cms_courses").update({ ...changes, detail_content: publicDetail, status: "published", visible: true, review_status: "approved", review_note: null, pending_changes: null, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", id);
  if (!result.error && Object.keys(changes).length) await syncClassroomModules(client, id, detail.modules, changes.quiz_enabled === true);
  return result.error ? unavailable(result.error.message) : Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminSession()))
    return Response.json({ error: "No autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id)
    return Response.json(
      { error: "Falta el identificador del curso." },
      { status: 400 },
    );
  try {
    const { error } = await adminCms()
      .from("cms_courses")
      .delete()
      .eq("id", id);
    return error ? unavailable(error.message) : Response.json({ ok: true });
  } catch (error) {
    return unavailable(
      error instanceof Error ? error.message : "Error desconocido",
    );
  }
}
