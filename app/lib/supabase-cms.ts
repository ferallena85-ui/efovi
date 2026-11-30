import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { CourseAccessType, CourseDetailContent } from "./course-content";

export type CmsCourse = {
  id: string; slug: string; title: string; short_description: string; cover_url: string; cover_path?: string | null; cover_alt: string;
  badge: string | null; button_label: string; button_href: string; status: "draft" | "published" | "coming_soon";
  visible: boolean; featured: boolean; display_order: number; access_modes: string[]; price_usd: number;
  show_on_home?: boolean; home_sort_order?: number;
  discount_percent: number | null; categories: string[]; category_id?: string | null; included_plan: string | null; created_at?: string; updated_at?: string;
  teacher_id?: string | null; detail_content?: CourseDetailContent | null; access_type?: CourseAccessType;
  currency?: string; price_amount?: number | null; access_text?: string | null;
  quiz_enabled?: boolean;
  certificate_enabled?: boolean;
  teacher?: { name: string } | { name: string }[] | null;
  teachers?: CmsTeacher[];
};

export type CmsTeacher = { id: string; slug: string; name: string; profession: string; specialty: string; description: string; image_url: string | null; image_alt: string; active: boolean; display_order: number };

export type CoursePageSettings = {
  id: true; eyebrow: string; title: string; intro: string; featured_title: string; catalog_title: string | null;
  catalog_description: string | null; cta_title: string | null; cta_description: string | null; cta_label: string | null;
  cta_href: string | null; cta_visible: boolean; meta_title: string; meta_description: string; updated_at?: string;
};

export function isLegacySeedCourseId(id: string) {
  return /^course-\d{3}$/.test(id);
}

function env(name: string) {
  const value = process.env[name];
  if (!value || value === "[SENSITIVE]") throw new Error(`Missing server environment: ${name}`);
  return value;
}

export function publicCms() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
}

export function adminCms() {
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
}

async function attachPublicCourseTeachers(courses: CmsCourse[]) {
  if (!courses.length) return courses;
  const db = publicCms();
  const courseIds = courses.map(course => course.id);
  const links = await db.from("cms_course_teachers").select("course_id,teacher_id,created_at").in("course_id", courseIds).order("created_at");
  const linkedIds = links.error ? [] : (links.data ?? []).map(link => link.teacher_id);
  const legacyIds = courses.map(course => course.teacher_id).filter((id): id is string => Boolean(id));
  const teacherIds = Array.from(new Set([...linkedIds, ...legacyIds]));
  if (!teacherIds.length) return courses.map(course => ({ ...course, teachers: [] }));
  const teachers = await db.from("cms_teachers").select("id,slug,name,profession,specialty,description,image_url,image_alt,active,display_order").in("id", teacherIds).eq("status", "published").eq("active", true).is("deleted_at", null).order("display_order");
  if (teachers.error) return courses.map(course => ({ ...course, teachers: [] }));
  const orderedTeachers = (teachers.data ?? []) as CmsTeacher[];
  return courses.map(course => {
    const assigned = new Set((links.error ? [] : (links.data ?? []).filter(link => link.course_id === course.id).map(link => link.teacher_id)));
    if (!assigned.size && course.teacher_id) assigned.add(course.teacher_id);
    return { ...course, teachers: orderedTeachers.filter(teacher => assigned.has(teacher.id)) };
  });
}

export async function getCoursePageSettings() {
  const { data, error } = await publicCms()
    .from("course_page_settings")
    .select("*")
    .eq("id", true)
    .abortSignal(AbortSignal.timeout(3000))
    .single();
  if (error) throw error;
  return data as CoursePageSettings;
}

export async function getPublicCourses() {
  const { data, error } = await publicCms()
    .from("cms_courses")
    .select("id,slug,title,short_description,cover_url,cover_alt,badge,button_label,button_href,status,visible,featured,display_order,show_on_home,home_sort_order,access_modes,price_usd,discount_percent,categories,category_id,included_plan,teacher_id,access_type,currency,price_amount,access_text,certificate_enabled,teacher:cms_teachers!cms_courses_teacher_id_fkey(name)")
    .in("status", ["published", "coming_soon"])
    .eq("visible", true)
    .order("display_order")
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  const courses = ((data ?? []) as CmsCourse[]).filter(
    (course) => !isLegacySeedCourseId(course.id),
  );
  return attachPublicCourseTeachers(courses);
}

export async function getPublicCourseBySlug(slug: string) {
  const { data, error } = await publicCms().from("cms_courses").select("*").eq("slug", slug).in("status", ["published", "coming_soon"]).eq("visible", true).maybeSingle();
  if (error) throw error;
  const course = data as CmsCourse | null;
  if (!course || isLegacySeedCourseId(course.id)) return null;
  return (await attachPublicCourseTeachers([course]))[0] ?? null;
}

export async function getPublicTeacher(id: string | null | undefined) {
  if (!id) return null;
  const { data, error } = await publicCms().from("cms_teachers").select("*").eq("id", id).eq("active", true).maybeSingle();
  if (error) return null;
  return data as CmsTeacher | null;
}
