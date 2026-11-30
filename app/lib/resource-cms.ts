import "server-only";
import { adminCms, publicCms } from "./supabase-cms";

export type ResourceSection = {
  id: string; title: string; content: string; image_url: string | null;
  image_path: string | null; image_alt: string; display_order: number;
};
export type ResourceCategory = {
  id: string; slug: string; name: string; active: boolean; display_order: number;
  created_at?: string; updated_at?: string;
};
export type CmsResource = {
  id: string; slug: string; title: string; subtitle: string; description: string;
  category: string; category_id?: string | null; category_label: string; media_type: "none" | "image" | "video";
  image_url: string | null; image_path: string | null; image_alt: string;
  video_url: string | null; introduction: string; general_content: string;
  button_label: string; items: ResourceSection[]; status: "draft" | "published";
  visible: boolean; featured: boolean; display_order: number; deleted_at: string | null;
  show_on_home: boolean; home_sort_order: number;
  review_status?: "not_required" | "draft" | "pending_review" | "approved" | "rejected";
  access_level?: "free" | "members";
  created_at?: string; updated_at?: string;
};
export type ResourcePageSettings = { eyebrow: string; title: string; subtitle: string; description: string };

const text = (source: Record<string, unknown>, key: string) =>
  typeof source[key] === "string" ? (source[key] as string).trim() : "";

export function normalizeResourceSection(value: unknown, index = 0): ResourceSection {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return {
    id: text(source, "id") || crypto.randomUUID(), title: text(source, "title"),
    content: text(source, "content"), image_url: text(source, "image_url") || null,
    image_path: text(source, "image_path") || null, image_alt: text(source, "image_alt"),
    display_order: Number.isFinite(Number(source.display_order)) ? Math.max(0, Math.trunc(Number(source.display_order))) : index,
  };
}

export function normalizeResource(value: unknown): CmsResource {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const media = source.media_type;
  const items = Array.isArray(source.items) ? source.items.map(normalizeResourceSection).sort((a, b) => a.display_order - b.display_order) : [];
  return {
    id: text(source, "id"), slug: text(source, "slug"), title: text(source, "title"),
    subtitle: text(source, "subtitle"), description: text(source, "description"),
    category: text(source, "category") || "psicologia-sentido", category_id: text(source, "category_id") || null,
    category_label: text(source, "category_label") || "Psicología y sentido",
    media_type: media === "image" || media === "video" ? media : "none",
    image_url: text(source, "image_url") || null, image_path: text(source, "image_path") || null,
    image_alt: text(source, "image_alt"), video_url: text(source, "video_url") || null,
    introduction: text(source, "introduction") || text(source, "description"),
    general_content: text(source, "general_content"), button_label: text(source, "button_label") || "Leer más",
    items, status: source.status === "published" ? "published" : "draft",
    visible: source.visible !== false, featured: source.featured === true,
    display_order: Math.max(0, Math.trunc(Number(source.display_order) || 0)),
    show_on_home: source.show_on_home === true,
    home_sort_order: Math.max(0, Math.trunc(Number(source.home_sort_order) || 0)),
    review_status: ["draft","pending_review","approved","rejected"].includes(text(source,"review_status")) ? text(source,"review_status") as CmsResource["review_status"] : "not_required",
    access_level: source.access_level === "members" ? "members" : "free",
    deleted_at: text(source, "deleted_at") || null,
    created_at: text(source, "created_at") || undefined, updated_at: text(source, "updated_at") || undefined,
  };
}

export function normalizeResourceCategory(value: unknown): ResourceCategory {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return {
    id: text(source, "id"), slug: text(source, "slug"), name: text(source, "name"),
    active: source.active !== false, display_order: Math.max(0, Math.trunc(Number(source.display_order) || 0)),
    created_at: text(source, "created_at") || undefined, updated_at: text(source, "updated_at") || undefined,
  };
}

export async function getCmsResources(admin = false) {
  const client = adminCms();
  let query = client.from("cms_resources").select("*").is("deleted_at", null).order("display_order");
  if (!admin) query = query.eq("status", "published").eq("visible", true);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(normalizeResource);
}
export async function getCmsResourceBySlug(slug: string) {
  const { data, error } = await publicCms().from("cms_resources").select("*").eq("slug", slug)
    .eq("status", "published").eq("visible", true).is("deleted_at", null).maybeSingle();
  if (error) throw error;
  return data ? normalizeResource(data) : null;
}
export async function getCatalogResourceBySlug(slug:string){const{data,error}=await adminCms().from("cms_resources").select("*").eq("slug",slug).eq("status","published").eq("visible",true).is("deleted_at",null).maybeSingle();if(error)throw error;return data?normalizeResource(data):null;}
export async function getResourceCategories(admin = false) {
  const client = admin ? adminCms() : publicCms();
  let query = client.from("cms_section_categories").select("*").eq("section_key", "recursos").order("display_order");
  if (!admin) query = query.eq("active", true);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(normalizeResourceCategory);
}
export async function getResourcePageSettings(): Promise<ResourcePageSettings> {
  const { data, error } = await publicCms().from("cms_page_configs").select("*").eq("page_key", "recursos").maybeSingle();
  if (error) throw error;
  return {
    eyebrow: typeof data?.subtitle === "string" && data.subtitle ? data.subtitle : "Recursos EFOVI",
    title: typeof data?.title === "string" && data.title ? data.title : "Recursos gratis",
    subtitle: "",
    description: typeof data?.description === "string" && data.description ? data.description : "Contenido para acompañarte en tu camino de bienestar, conocimiento, desarrollo personal y transformación.",
  };
}
export async function getPublicResourceCatalog() {
  const [resources, categories, settings] = await Promise.all([getCmsResources(false), getResourceCategories(false), getResourcePageSettings()]);
  return { resources, categories, settings };
}
