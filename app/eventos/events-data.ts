import type { EventLifecycle } from "../lib/event-lifecycle";

export type EventBanner = EventLifecycle & {
  id: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  image: string;
  cardImage: string;
  order: number;
  layout: "left" | "right";
  theme: "maraton" | "coaching" | "pausa" | "constelaciones" | "exito";
  bannerCopy?: boolean;
  teacher: string;
  duration: string;
  modality: "Presencial" | "Online en vivo";
  benefits?: string[];
  materials?: string[];
};

export const eventBanners: EventBanner[] = [
  {
    id: "event-maraton-coaching",
    slug: "maraton-de-coaching",
    title: "MARATÓN DE COACHING",
    description:
      "Una experiencia intensiva de transformación, aprendizaje y práctica. Una jornada para experimentar herramientas de coaching, reflexión y desarrollo personal.",
    date: "Próximamente",
    time: "Encuentro en vivo",
    location: "EFOVI",
    image:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1800&q=88",
    cardImage:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=88",
    order: 1,
    layout: "left",
    theme: "maraton",
    bannerCopy: true,
    teacher: "Equipo docente EFOVI",
    duration: "Jornada intensiva",
    modality: "Presencial",
    benefits: ["Herramientas de coaching", "Ejercicios prácticos", "Espacios de reflexión", "Dinámicas de desarrollo personal"],
    statusMode: "upcoming",
    hasRecording: false,
    accessType: "individual_purchase",
    individualPrice: 18,
    currency: "USD",
  },
  {
    id: "event-pausa",
    slug: "pausa",
    title: "PAUSA",
    description:
      "Una experiencia para reconectar con vos desde el cuerpo, la mente y el alma. Un espacio pensado para regalarte tiempo, bienestar y presencia.",
    date: "Domingo 21 de septiembre",
    time: "16:00 a 20:00 hs",
    location: "Santa Fe Capital",
    image: "/events/pausa-evento.jpeg",
    cardImage: "/events/pausa-evento-foto.jpeg",
    order: 2,
    layout: "left",
    theme: "pausa",
    teacher: "Equipo docente EFOVI",
    duration: "4 horas",
    modality: "Presencial",
    statusMode: "automatic",
    startsAt: "2026-09-21T16:00:00-03:00",
    endsAt: "2026-09-21T20:00:00-03:00",
    hasRecording: false,
    accessType: "free",
    currency: "USD",
  },
  {
    id: "event-constelaciones-familiares",
    slug: "constelaciones-familiares",
    title: "Constelaciones Familiares",
    description:
      "Una experiencia para comprender vínculos, sanar dinámicas y abrir nuevas miradas dentro de tu sistema familiar.",
    date: "Sábado 28 de septiembre",
    time: "15:30 a 19:30 hs",
    location: "Santa Fe Capital",
    image: "/events/constelaciones-familiares.jpeg",
    cardImage: "/events/constelaciones-familiares-foto.jpeg",
    order: 3,
    layout: "right",
    theme: "constelaciones",
    teacher: "Equipo docente EFOVI",
    duration: "4 horas",
    modality: "Presencial",
    statusMode: "automatic",
    startsAt: "2026-09-28T15:30:00-03:00",
    endsAt: "2026-09-28T19:30:00-03:00",
    hasRecording: false,
    accessType: "individual_purchase",
    individualPrice: 15,
    currency: "USD",
  },
  {
    id: "event-principios-exito-personal",
    slug: "principios-exito-personal",
    title: "Principios para el Éxito Personal",
    description:
      "Herramientas para fortalecer tu enfoque, ordenar tus metas y desarrollar hábitos que impulsen tu crecimiento personal.",
    date: "Viernes 3 de octubre",
    time: "18:00 a 21:00 hs",
    location: "Santa Fe Capital",
    image: "/events/principios-exito-personal.jpeg",
    cardImage: "/events/principios-exito-personal-foto.jpeg",
    order: 4,
    layout: "left",
    theme: "exito",
    teacher: "Equipo docente EFOVI",
    duration: "3 horas",
    modality: "Presencial",
    statusMode: "automatic",
    startsAt: "2026-10-03T18:00:00-03:00",
    endsAt: "2026-10-03T21:00:00-03:00",
    hasRecording: true,
    recordingDuration: "2 h 35 min",
    recordingAvailableFrom: "2026-10-04T10:00:00-03:00",
    accessType: "membership_complete",
    individualPrice: 12,
    currency: "USD",
  },
  {
    id: "event-liderazgo-consciente",
    slug: "liderazgo-consciente",
    title: "Liderazgo consciente",
    description: "Un encuentro para revisar cómo lideramos, tomamos decisiones y acompañamos procesos con claridad, propósito y responsabilidad.",
    date: "Realizado el 18 de julio de 2026",
    time: "Grabación disponible",
    location: "Online",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1800&q=88",
    cardImage: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=88",
    order: 5,
    layout: "right",
    theme: "coaching",
    teacher: "Carolina Méndez",
    duration: "2 h",
    modality: "Online en vivo",
    statusMode: "on-demand",
    hasRecording: true,
    recordingDuration: "1 h 52 min",
    recordingAvailableFrom: "2026-07-19T10:00:00-03:00",
    accessType: "membership_courses",
    individualPrice: 8,
    currency: "USD",
    materials: ["Guía de reflexión descargable"],
  },
  {
    id: "event-vinculos-conscientes",
    slug: "vinculos-conscientes",
    title: "Vínculos conscientes",
    description: "Herramientas prácticas para comunicarnos con mayor claridad, reconocer límites y construir relaciones más cuidadas.",
    date: "Realizado el 6 de agosto de 2026",
    time: "Grabación disponible",
    location: "Online",
    image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1800&q=88",
    cardImage: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=88",
    order: 6,
    layout: "left",
    theme: "constelaciones",
    teacher: "Andrés Molina",
    duration: "90 minutos",
    modality: "Online en vivo",
    statusMode: "on-demand",
    hasRecording: true,
    recordingDuration: "1 h 24 min",
    recordingAvailableFrom: "2026-08-07T10:00:00-03:00",
    recordingAvailableUntil: "2026-09-07T23:59:59-03:00",
    accessType: "free",
    currency: "USD",
  },
  {
    id: "event-sentido-proposito",
    slug: "sentido-y-proposito",
    title: "Sentido y propósito",
    description: "Una clase especial para explorar preguntas esenciales y transformar deseos en decisiones con dirección personal.",
    date: "Realizado el 12 de agosto de 2026",
    time: "Grabación disponible",
    location: "Online",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=88",
    cardImage: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=88",
    order: 7,
    layout: "right",
    theme: "pausa",
    teacher: "Sebastián Romero",
    duration: "2 horas",
    modality: "Online en vivo",
    statusMode: "on-demand",
    hasRecording: true,
    recordingDuration: "1 h 46 min",
    recordingAvailableFrom: "2026-08-13T10:00:00-03:00",
    accessType: "membership_complete",
    individualPrice: 10,
    currency: "USD",
  },
];

export function getEventBySlug(slug: string) {
  return eventBanners.find((event) => event.slug === slug);
}
