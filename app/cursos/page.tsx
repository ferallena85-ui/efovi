import type { Metadata } from "next";
import { cache } from "react";
import { CourseCatalog } from "./course-catalog";
import { getCoursePageSettings, getPublicCourses, publicCms, type CoursePageSettings } from "../lib/supabase-cms";

const fallbackSettings: CoursePageSettings = {
  id: true,
  eyebrow: "Encontrá tu próximo paso",
  title: "Encontrá el curso para tu momento",
  intro: "Explorá nuestras propuestas de formación y elegí el recorrido que mejor acompañe tu proceso.",
  featured_title: "Nuevos cursos",
  catalog_title: null,
  catalog_description: null,
  cta_title: null,
  cta_description: null,
  cta_label: null,
  cta_href: null,
  cta_visible: false,
  meta_title: "Cursos | EFOVI",
  meta_description: "Programas de formación para el crecimiento y el desarrollo integral.",
};

const loadSettings = cache(async function loadSettings() {
  try {
    return await getCoursePageSettings();
  } catch (error) {
    console.error("[courses.settings] No se pudo cargar la configuración del CMS.", error);
    return fallbackSettings;
  }
});

const loadCourses = cache(async function loadCourses() {
  try {
    return await getPublicCourses();
  } catch (error) {
    console.error("[courses.catalog] No se pudo cargar el catálogo del CMS.", error);
    return [];
  }
});

const loadCategories = cache(async function loadCategories() {
  try {
    const { data, error } = await publicCms().from("cms_section_categories").select("id,slug,name").eq("section_key", "cursos").eq("active", true).order("display_order");
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error("[courses.categories] No se pudieron cargar las categorías.", error);
    return [];
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await loadSettings();
  return { title: settings.meta_title, description: settings.meta_description };
}

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ acceso?: string | string[]; categoria?: string | string[] }> }) {
  const params=await searchParams;
  const requestedAccess = params.acceso;
  const access = Array.isArray(requestedAccess) ? requestedAccess[0] : requestedAccess;
  const requestedCategory=params.categoria;
  const category=Array.isArray(requestedCategory)?requestedCategory[0]:requestedCategory;
  const [courseRows, settings, categories] = await Promise.all([loadCourses(), loadSettings(), loadCategories()]);
  const categoryById = new Map(categories.map((item) => [item.id, item.name]));
  const selectedCategory = categories.find((item) => item.slug === category)?.name;
  const dynamicCourses = courseRows.map((row) => {
    const teacherName = row.teachers?.map(teacher => teacher.name).join(" · ") || (Array.isArray(row.teacher)
      ? row.teacher[0]?.name ?? ""
      : row.teacher?.name ?? "");
    return {
      teacher: { name: teacherName }, id: row.id, slug: row.slug, title: row.title, image: row.cover_url,
      coverAlt: row.cover_alt, text: row.short_description, button: row.button_label, buttonHref: row.button_href, badge: row.badge, featured: row.featured,
      accessModes: row.access_modes as ("free" | "paid" | "included_in_membership")[],
      priceUsd: Number(row.price_amount ?? row.price_usd), currency: row.currency || "USD",
      discountPercent: row.discount_percent ? Number(row.discount_percent) : undefined, categories: row.category_id && categoryById.has(row.category_id) ? [categoryById.get(row.category_id)!] : [],
      includedPlan: row.included_plan as "membership_courses" | "membership_complete" | undefined,
    };
  });
  return <main className="min-h-screen bg-[#fbf9ff] text-slate-950">
    <CourseCatalog courses={dynamicCourses} settings={settings} initialFree={access === "free"} initialCategory={selectedCategory} />
  </main>;
}
