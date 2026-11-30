export const pageConfigDefinitions = {
  inicio: { label: "Inicio / Portada", description: "Administrá los textos y la visibilidad general de la Home.", blocks: ["Hero principal", "Introducción institucional", "Próximos eventos", "Formación integral", "Empezá por donde estés", "Cursos", "Recursos", "Encuentros", "Docentes", "Membresías", "CTA final"] },
  carrera: { label: "Carrera", description: "Configuración editorial de la página Carrera.", blocks: ["Encabezado", "Presentación", "Programa futuro", "CTA"] },
  recursos: { label: "Recursos Gratis", description: "Configuración del encabezado y catálogo de recursos.", blocks: ["Encabezado", "Categorías", "Recursos individuales", "CTA"] },
  docentes: { label: "Docentes", description: "Configuración del directorio de docentes.", blocks: ["Presentación", "Beneficios para miembros", "Filtros", "Directorio", "CTA final"] },
  encuentros: { label: "Encuentros en vivo", description: "Configuración de encuentros próximos y grabados.", blocks: ["Encabezado", "Filtros", "Encuentros", "Accesos", "CTA"] },
  eventos: { label: "Eventos", description: "Configuración editorial y visual de Eventos.", blocks: ["Carrusel", "Filtros", "Eventos", "Grabaciones"] },
  membresias: { label: "Membresía", description: "Configuración del plan único EFOVI.", blocks: ["Membresía EFOVI"] },
  navegacion: { label: "Navegación", description: "Preparación de etiquetas, orden y visibilidad del menú.", blocks: ["Menú principal", "Submenús", "Orden"] },
  multimedia: { label: "Multimedia", description: "Biblioteca central de archivos de EFOVI.", blocks: ["Imágenes", "Archivos", "Videos — Próximamente"] },
  configuracion: { label: "Configuración", description: "Datos generales y seguridad del administrador.", blocks: ["General", "Seguridad", "Sistema"] },
} as const;

export type PageConfigKey = keyof typeof pageConfigDefinitions;
export type PageConfigStatus = "draft" | "published" | "archived";
export type PageConfig = {
  page_key: PageConfigKey;
  title: string;
  subtitle: string;
  description: string;
  content: Record<string, boolean>;
  status: PageConfigStatus;
};

export function isPageConfigKey(value: string): value is PageConfigKey {
  return Object.prototype.hasOwnProperty.call(pageConfigDefinitions, value);
}

export function getDefaultPageConfig(pageKey: PageConfigKey): PageConfig {
  return {
    page_key: pageKey,
    title: "",
    subtitle: "",
    description: "",
    content: Object.fromEntries(pageConfigDefinitions[pageKey].blocks.map((block) => [block, true])),
    status: "draft",
  };
}

export function normalizePageConfig(pageKey: PageConfigKey, value: unknown): PageConfig {
  const fallback = getDefaultPageConfig(pageKey);
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;
  const source = value as Record<string, unknown>;
  const rawContent = source.content && typeof source.content === "object" && !Array.isArray(source.content)
    ? source.content as Record<string, unknown>
    : {};
  const content = { ...fallback.content };
  for (const [key, enabled] of Object.entries(rawContent)) {
    if (typeof enabled === "boolean") content[key] = enabled;
  }
  const rawStatus = source.status;
  return {
    page_key: pageKey,
    title: typeof source.title === "string" ? source.title : "",
    subtitle: typeof source.subtitle === "string" ? source.subtitle : "",
    description: typeof source.description === "string" ? source.description : "",
    content,
    status: rawStatus === "published" || rawStatus === "archived" ? rawStatus : "draft",
  };
}
