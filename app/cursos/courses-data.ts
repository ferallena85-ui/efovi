export type CourseAccessMode =
  | "free"
  | "paid"
  | "included_in_membership";

export type Course = {
  id: string;
  slug: string;
  title: string;
  image: string;
  text: string;
  button: string;
  accessModes: CourseAccessMode[];
  priceUsd: number;
  currency?: string;
  discountPercent?: number;
  categories: CourseCategory[];
  includedPlan?: "membership_courses" | "membership_complete";
  featured?: boolean;
  badge?: string | null;
  buttonHref?: string;
  coverAlt?: string;
};

export type CourseCategory =
  | "Emociones"
  | "Autoconocimiento"
  | "Vínculos"
  | "Psicología y sentido"
  | "Liderazgo"
  | "Espiritualidad";

export const courses: Course[] = [
  {
    id: "course-001",
    slug: "liderazgo-personal",
    title: "Liderazgo Personal",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80",
    text: "Herramientas para tomar decisiones, liderar procesos y fortalecer la visión personal.",
    button: "Ver Más",
    accessModes: ["free"],
    priceUsd: 0,
    categories: ["Liderazgo", "Autoconocimiento"],
  },
  {
    id: "course-002",
    slug: "inteligencia-emocional",
    title: "Inteligencia Emocional",
    image:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80",
    text: "Recursos para reconocer emociones, ordenar vinculos y responder con mayor claridad.",
    button: "Ver Más",
    accessModes: ["free"],
    priceUsd: 0,
    categories: ["Emociones", "Autoconocimiento"],
  },
  {
    id: "course-003",
    slug: "introduccion-kabbalah",
    title: "Introducción a la Kabbalah",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80",
    text: "Una aproximacion inicial al pensamiento espiritual y sus aplicaciones para la vida cotidiana.",
    button: "Ver Más",
    accessModes: ["paid", "included_in_membership"],
    priceUsd: 3,
    categories: ["Espiritualidad", "Autoconocimiento"],
    includedPlan: "membership_courses",
  },
  {
    id: "course-004",
    slug: "comunicacion-efectiva",
    title: "Comunicación Efectiva",
    image:
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=900&q=80",
    text: "Practicas para expresar ideas, escuchar mejor y construir conversaciones transformadoras.",
    button: "Ver Más",
    accessModes: ["paid", "included_in_membership"],
    priceUsd: 5,
    categories: ["Vínculos", "Liderazgo"],
    includedPlan: "membership_courses",
  },
  {
    id: "course-005",
    slug: "gestion-proposito",
    title: "Gestión del Propósito",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80",
    text: "Metodos para descubrir talentos, ordenar metas y avanzar con direccion.",
    button: "Ver Más",
    accessModes: ["paid", "included_in_membership"],
    priceUsd: 8,
    discountPercent: 15,
    categories: ["Autoconocimiento", "Liderazgo"],
    includedPlan: "membership_courses",
  },
  {
    id: "course-006",
    slug: "desarrollo-habitos",
    title: "Desarrollo de Hábitos",
    image:
      "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=900&q=80",
    text: "Estrategias concretas para sostener rutinas de aprendizaje, bienestar y crecimiento.",
    button: "Ver Más",
    accessModes: ["paid", "included_in_membership"],
    priceUsd: 10,
    discountPercent: 15,
    categories: ["Autoconocimiento"],
    includedPlan: "membership_courses",
  },
  {
    id: "course-007", slug: "autoconocimiento-empezar-a-conocerte", title: "Autoconocimiento: empezar a conocerte",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
    text: "Un recorrido introductorio para observar quién sos, reconocer patrones y construir una relación más consciente con vos mismo.",
    button: "Ver Más", accessModes: ["free"], priceUsd: 0,
    categories: ["Autoconocimiento", "Psicología y sentido"],
  },
  {
    id: "course-008", slug: "gestion-emocional-vida-cotidiana", title: "Gestión emocional en la vida cotidiana",
    image: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=900&q=80",
    text: "Aprendé a reconocer tus emociones, comprender su mensaje y desarrollar herramientas concretas para regularlas saludablemente.",
    button: "Ver Más", accessModes: ["paid", "included_in_membership"], priceUsd: 6,
    categories: ["Emociones", "Autoconocimiento"], includedPlan: "membership_courses",
  },
  {
    id: "course-009", slug: "vinculos-conscientes-limites-sanos", title: "Vínculos conscientes y límites sanos",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
    text: "Comprendé cómo te vinculás, expresá tus necesidades y construí relaciones saludables desde límites claros y conscientes.",
    button: "Ver Más", accessModes: ["paid", "included_in_membership"], priceUsd: 7,
    categories: ["Vínculos", "Emociones", "Autoconocimiento"], includedPlan: "membership_courses",
  },
  {
    id: "course-010", slug: "comunicacion-consciente-resolucion-conflictos", title: "Comunicación consciente y resolución de conflictos",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
    text: "Desarrollá herramientas para escuchar, comunicarte con claridad y abordar conversaciones difíciles de forma constructiva.",
    button: "Ver Más", accessModes: ["paid", "included_in_membership"], priceUsd: 8,
    categories: ["Vínculos", "Liderazgo"], includedPlan: "membership_courses",
  },
  {
    id: "course-011", slug: "psicologia-sentido-introduccion-logoterapia", title: "Psicología del sentido: introducción a la Logoterapia",
    image: "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=900&q=80",
    text: "Una introducción formativa al pensamiento de Viktor Frankl y sus preguntas sobre libertad, responsabilidad, propósito y sentido.",
    button: "Ver Más", accessModes: ["paid", "included_in_membership"], priceUsd: 9,
    categories: ["Psicología y sentido", "Autoconocimiento"], includedPlan: "membership_complete",
  },
  {
    id: "course-012", slug: "kabbalah-practica-conciencia-transformacion", title: "Kabbalah práctica: conciencia y transformación",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80",
    text: "Conceptos de la Kabbalah aplicados de manera respetuosa al trabajo interior, el deseo, la conciencia y la transformación cotidiana.",
    button: "Ver Más", accessModes: ["paid", "included_in_membership"], priceUsd: 10,
    categories: ["Espiritualidad", "Autoconocimiento"], includedPlan: "membership_complete",
  },
];
