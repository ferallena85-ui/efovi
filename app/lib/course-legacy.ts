import "server-only";
import { getCourseClassroom } from "../cursos/course-classroom-data";
import { getCourseDetail } from "../cursos/course-details-data";
import type { CmsCourse, CmsTeacher } from "./supabase-cms";
import { normalizeCourseDetail, type CourseDetailContent } from "./course-content";
import { therapists } from "../terapeutas/therapists-data";

export function legacyDetailForCourse(course: Pick<CmsCourse, "id" | "slug">): CourseDetailContent {
  const detail = getCourseDetail(course.slug);
  if (!detail) return normalizeCourseDetail(null);
  const classroom = getCourseClassroom(course.slug);
  return normalizeCourseDetail({
    level: detail.level,
    duration: detail.duration,
    module_count: detail.modules.length,
    modality: "Online · A tu ritmo",
    certificate: detail.certificate.included ? "Incluido" : "No incluido",
    about: detail.introduction,
    learning_outcomes: detail.learningOutcomes,
    skills: detail.skills,
    modules: detail.modules.map((title, index) => ({ title, duration: classroom?.modules[index]?.videoDuration || "1 hora", topics: classroom?.modules[index]?.topics ?? [] })),
    audience_title: "Este curso puede ser para vos si...",
    audience_items: detail.audience,
  });
}

export function mergedCourseDetail(course: CmsCourse) {
  const stored = course.detail_content && Object.keys(course.detail_content).length ? course.detail_content : legacyDetailForCourse(course);
  return normalizeCourseDetail(stored);
}

export function legacyTeacher(id: string | null | undefined): CmsTeacher | null {
  const teacher = therapists.find((item) => item.id === id);
  return teacher ? { id: teacher.id, slug: teacher.slug, name: teacher.name, profession: teacher.profession, specialty: teacher.specialty, description: teacher.description, image_url: teacher.image, image_alt: teacher.imageAlt, active: true, display_order: therapists.indexOf(teacher) + 1 } : null;
}
