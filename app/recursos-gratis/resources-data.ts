import { resourceCategories } from "../lib/site-navigation";

export { resourceCategories };

export type ResourceCategoryId = string;

export type ResourceCategoryFilter = string;

export type FreeResource = {
  id: string;
  title: string;
  description: string;
  category: ResourceCategoryId;
  categoryLabel: string;
  image: string;
  imageAlt: string;
  slug: string;
  publishedAt: string;
  buttonLabel?: string;
  membersOnly?: boolean;
};

type ResourceSeed = Omit<FreeResource, "publishedAt"> & { publishedAt?: string };

const resourceSeeds: ResourceSeed[] = [
  {
    id: "resource-001",
    title:
      "Comprender nuestros pensamientos para transformar nuestras emociones",
    description:
      "Una introducción sencilla a la relación entre pensamientos, emociones y conductas, y cómo comenzar a observar nuestros patrones cotidianos.",
    category: "psicologia-sentido",
    categoryLabel: "Psicología y sentido",
    image: "/recursos-gratis/pensamientos-emociones.png",
    imageAlt: "Persona reflexionando en un espacio de acompañamiento",
    slug: "comprender-pensamientos-transformar-emociones",
  },
  {
    id: "resource-002",
    title: "Encontrar sentido incluso en los momentos difíciles",
    description:
      "Una mirada introductoria desde la logoterapia sobre el propósito, la libertad interior y nuestra capacidad de elegir una actitud frente a las circunstancias.",
    category: "psicologia-sentido",
    categoryLabel: "Psicología y sentido",
    image: "/recursos-gratis/sentido-momentos-dificiles.png",
    imageAlt: "Persona recorriendo un camino hacia la luz",
    slug: "encontrar-sentido-momentos-dificiles",
  },
  {
    id: "resource-003",
    title: "Espiritualidad y Kabbalah: una mirada hacia nuestro mundo interior",
    description:
      "Una introducción al trabajo interior y a la búsqueda de una conciencia más profunda desde una perspectiva espiritual.",
    category: "espiritualidad-conciencia",
    categoryLabel: "Espiritualidad y conciencia",
    image: "/recursos-gratis/espiritualidad-kabbalah.png",
    imageAlt: "Escena contemplativa de estudio y conocimiento interior",
    slug: "espiritualidad-kabbalah-mundo-interior",
  },
  {
    id: "resource-004",
    title: "Mindfulness: aprender a habitar el momento presente",
    description:
      "Principios básicos para comenzar a desarrollar atención plena y reducir la dispersión mental en la vida cotidiana.",
    category: "espiritualidad-conciencia",
    categoryLabel: "Espiritualidad y conciencia",
    image: "/recursos-gratis/mindfulness-presente.png",
    imageAlt: "Persona meditando junto a un lago sereno",
    slug: "mindfulness-habitar-momento-presente",
  },
  {
    id: "resource-005",
    title: "¿Qué quiero realmente para mi vida?",
    description:
      "Preguntas y herramientas para comenzar a reconocer deseos, prioridades y objetivos personales con mayor claridad.",
    category: "desarrollo-personal-proposito",
    categoryLabel: "Desarrollo personal y propósito",
    image: "/recursos-gratis/que-quiero-para-mi-vida.png",
    imageAlt: "Persona eligiendo entre distintos caminos",
    slug: "que-quiero-realmente-para-mi-vida",
  },
  {
    id: "resource-006",
    title: "Del deseo a la acción: cómo construir objetivos posibles",
    description:
      "Una guía introductoria para transformar una intención en pequeños pasos concretos y sostenibles.",
    category: "desarrollo-personal-proposito",
    categoryLabel: "Desarrollo personal y propósito",
    image: "/recursos-gratis/deseo-a-la-accion.png",
    imageAlt: "Planificación visual de objetivos y pequeños pasos",
    slug: "del-deseo-a-la-accion",
  },
  {
    id: "resource-007",
    title: "Patrones familiares que repetimos sin darnos cuenta",
    description:
      "Una mirada inicial sobre cómo determinadas dinámicas familiares pueden influir en nuestras relaciones y decisiones actuales.",
    category: "vinculos-familia",
    categoryLabel: "Vínculos y familia",
    image: "/recursos-gratis/patrones-familiares.png",
    imageAlt: "Tres generaciones compartiendo un momento familiar",
    slug: "patrones-familiares-que-repetimos",
  },
  {
    id: "resource-008",
    title: "Aprender a escuchar también transforma los vínculos",
    description:
      "Una introducción a la escucha empática y a nuevas maneras de construir relaciones más conscientes.",
    category: "vinculos-familia",
    categoryLabel: "Vínculos y familia",
    image: "/recursos-gratis/aprender-a-escuchar.png",
    imageAlt: "Dos personas conversando con escucha y empatía",
    slug: "aprender-a-escuchar-transforma-vinculos",
  },
  {
    id: "resource-009",
    title: "¿Qué relación existe entre nuestras emociones y el cuerpo?",
    description:
      "Una aproximación al vínculo entre experiencias emocionales, percepción corporal y bienestar integral.",
    category: "cuerpo-emocion",
    categoryLabel: "Cuerpo y emoción",
    image: "/recursos-gratis/emociones-y-cuerpo.png",
    imageAlt: "Persona conectando con sus sensaciones corporales",
    slug: "relacion-emociones-y-cuerpo",
  },
  {
    id: "resource-010",
    title: "El cuerpo como territorio de conciencia",
    description:
      "Ejercicios y conceptos básicos para comenzar a escuchar las señales corporales y desarrollar una mayor conexión con nosotros mismos.",
    category: "cuerpo-emocion",
    categoryLabel: "Cuerpo y emoción",
    image: "/recursos-gratis/cuerpo-territorio-conciencia.png",
    imageAlt: "Persona practicando movimiento y respiración consciente",
    slug: "cuerpo-territorio-de-conciencia",
  },
];

export const freeResources: FreeResource[] = resourceSeeds.map((resource, index) => ({
  ...resource,
  publishedAt: resource.publishedAt ?? new Date(Date.UTC(2026, 6, index + 1, 15)).toISOString(),
}));

export function getResourcesByNewest(resources: FreeResource[] = freeResources) {
  return [...resources].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export function getLatestResources(limit = 6) {
  return getResourcesByNewest().slice(0, limit);
}
