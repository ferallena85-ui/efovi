export type CourseAccessType = "free" | "paid" | "membership" | "paid_membership";

export type CourseModuleContent = {
  id?: string;
  title: string;
  duration: string;
  topics: string[];
  video_url?: string;
  pdf_path?: string;
  pdf_name?: string;
  materials?: CourseMaterial[];
  quiz?: CourseQuizQuestion[];
};

export type CourseMaterial = {
  id: string;
  title: string;
  material_type: "video" | "pdf" | "image" | "link";
  storage_path: string | null;
  external_url: string | null;
  file_name: string;
  mime_type: string;
  position: number;
};

export type CourseQuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correct_option: number;
};

export function createEmptyQuiz(): CourseQuizQuestion[] {
  return [];
}

export function createEmptyModule(): CourseModuleContent {
  return { id: crypto.randomUUID(), title: "", duration: "", topics: ["", "", "", "", ""], video_url: "", pdf_path: "", pdf_name: "", materials: [], quiz: createEmptyQuiz() };
}

export type CourseDetailContent = {
  level: string;
  duration: string;
  module_count: number;
  modality: string;
  certificate: string;
  about: string;
  youtube_url: string;
  learning_outcomes: string[];
  skills: string[];
  modules: CourseModuleContent[];
  audience_title: string;
  audience_description: string;
  audience_items: string[];
};

export function createEmptyCourseDetail(): CourseDetailContent {
  return {
    level: "",
    duration: "",
    module_count: 0,
    modality: "Online · A tu ritmo",
    certificate: "Incluido",
    about: "",
    youtube_url: "",
    learning_outcomes: ["", "", "", "", ""],
    skills: ["", "", "", ""],
    modules: [],
    audience_title: "Este curso puede ser para vos si...",
    audience_description: "",
    audience_items: ["", "", "", ""],
  };
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function strings(value: unknown, keepEmpty = false) {
  if (!Array.isArray(value)) return [];
  const result = value.map(text);
  return keepEmpty ? result : result.filter(Boolean);
}

export function normalizeCourseDetail(value: unknown, keepEmpty = false): CourseDetailContent {
  const fallback = createEmptyCourseDetail();
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const modules = Array.isArray(source.modules) ? source.modules.map((item) => {
    const moduleValue = item && typeof item === "object" && !Array.isArray(item) ? item as Record<string, unknown> : {};
    const rawQuiz = Array.isArray(moduleValue.quiz) ? moduleValue.quiz : [];
    const quiz = rawQuiz.map((item) => {
      const raw = item && typeof item === "object" ? item as Record<string, unknown> : {};
      const options = strings(raw.options, true).slice(0, 4);
      while (options.length < 2) options.push("");
      return { id: text(raw.id) || crypto.randomUUID(), prompt: text(raw.prompt), options, correct_option: Math.min(options.length - 1, Math.max(0, Math.trunc(Number(raw.correct_option) || 0))) };
    });
    const materials = Array.isArray(moduleValue.materials) ? moduleValue.materials.map((item, index) => {
      const material = item && typeof item === "object" && !Array.isArray(item) ? item as Record<string, unknown> : {};
      const materialType = ["video","pdf","image","link"].includes(text(material.material_type)) ? text(material.material_type) as CourseMaterial["material_type"] : text(material.mime_type).startsWith("image/") ? "image" : "pdf";
      return { id: text(material.id) || crypto.randomUUID(), title: text(material.title), material_type: materialType, storage_path: text(material.storage_path) || null, external_url: text(material.external_url) || null, file_name: text(material.file_name), mime_type: text(material.mime_type) || (materialType === "image" ? "image/jpeg" : "application/pdf"), position: Math.max(0, Math.trunc(Number(material.position) || index)) };
    }).filter((material) => material.storage_path || material.external_url) : [];
    return { id: text(moduleValue.id) || crypto.randomUUID(), title: text(moduleValue.title), duration: text(moduleValue.duration), topics: strings(moduleValue.topics, keepEmpty), video_url: text(moduleValue.video_url), pdf_path: text(moduleValue.pdf_path), pdf_name: text(moduleValue.pdf_name), materials, quiz };
  }).filter((moduleValue) => keepEmpty || moduleValue.title || moduleValue.duration || moduleValue.topics.length) : [];
  const requestedCount = Number(source.module_count);
  return {
    level: text(source.level),
    duration: text(source.duration),
    module_count: Number.isFinite(requestedCount) && requestedCount >= 0 ? Math.trunc(requestedCount) : modules.length,
    modality: keepEmpty ? text(source.modality) : text(source.modality) || fallback.modality,
    certificate: keepEmpty ? text(source.certificate) : text(source.certificate) || fallback.certificate,
    about: text(source.about),
    youtube_url: text(source.youtube_url),
    learning_outcomes: strings(source.learning_outcomes, keepEmpty),
    skills: strings(source.skills, keepEmpty),
    modules,
    audience_title: keepEmpty ? text(source.audience_title) : text(source.audience_title) || fallback.audience_title,
    audience_description: text(source.audience_description),
    audience_items: strings(source.audience_items, keepEmpty),
  };
}

export function getYouTubeVideoId(url: string) {
  const raw = url.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") id = parsed.searchParams.get("v") ?? "";
      else if (parsed.pathname.startsWith("/embed/") || parsed.pathname.startsWith("/shorts/")) id = parsed.pathname.split("/")[2] ?? "";
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(url: string) {
  const id = getYouTubeVideoId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
