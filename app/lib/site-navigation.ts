export type NavigationChild = {
  label: string;
  href: string;
};

export type NavigationItem = {
  label: string;
  href: string;
  children: NavigationChild[];
};

export const therapistCategories = [
  { id: "terapia-cognitivo-conductual", label: "Terapia Cognitivo Conductual" },
  { id: "terapia-holistica", label: "Terapia Holística" },
  { id: "coaching-ontologico", label: "Coaching Ontológico" },
  { id: "logoterapia", label: "Logoterapia" },
  { id: "biodescodificacion", label: "Biodescodificación" },
  { id: "mindfulness-meditacion", label: "Mindfulness y Meditación" },
  { id: "constelaciones-familiares", label: "Constelaciones Familiares" },
  { id: "counseling-humanista", label: "Counseling Humanista" },
  { id: "terapia-corporal-emocional", label: "Terapia Corporal y Emocional" },
  { id: "coaching-personal-proposito", label: "Coaching Personal y Propósito" },
] as const;

export const resourceCategories = [
  { id: "all", label: "Todos los recursos" },
  { id: "psicologia-sentido", label: "Psicología y sentido" },
  { id: "espiritualidad-conciencia", label: "Espiritualidad y conciencia" },
  {
    id: "desarrollo-personal-proposito",
    label: "Desarrollo personal y propósito",
  },
  { id: "vinculos-familia", label: "Vínculos y familia" },
  { id: "cuerpo-emocion", label: "Cuerpo y emoción" },
] as const;

export const careerCategories: NavigationChild[] = [];
export const courseCategories: NavigationChild[] = [
  { label: "Todos los cursos", href: "/cursos" },
  { label: "Cursos gratis", href: "/cursos?acceso=free" },
];

// Preparado para sumar categorías reales desde los datos de Eventos.
export const eventCategories: NavigationChild[] = [
  { label: "Todos los eventos", href: "/eventos" },
];

export const siteNavigation: NavigationItem[] = [
  {
    label: "Inicio",
    href: "/",
    children: [],
  },
  {
    label: "Carreras",
    href: "/carrera",
    children: careerCategories,
  },
  {
    label: "Cursos",
    href: "/cursos",
    children: courseCategories,
  },
  {
    label: "Recursos gratis",
    href: "/recursos-gratis",
    children: resourceCategories
      .filter((category) => category.id !== "all")
      .map((category) => ({
        label: category.label,
        href: `/recursos-gratis?categoria=${category.id}`,
      })),
  },
  {
    label: "Docentes",
    href: "/docentes",
    children: [],
  },
  {
    label: "Eventos",
    href: "/eventos",
    children: eventCategories,
  },
  {
    label: "Podcast",
    href: "/podcast",
    children: [],
  },
];
