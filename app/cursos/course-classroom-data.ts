export type ModuleStatus = "pending" | "in_progress" | "completed";

export type CourseQuiz = {
  questions: Array<{
    id: string;
    prompt: string;
    options: string[];
    correctOption: number;
  }>;
  result: number;
  attempts: number;
  passingScore: number;
  passed: boolean;
};

export type ClassroomModule = {
  id: string;
  number: number;
  title: string;
  topics: string[];
  videoUrl: string | null;
  videoDuration: string;
  pdfUrl: string | null;
  quiz: CourseQuiz;
  progress: number;
  status: ModuleStatus;
  completed: boolean;
};

export type CourseCertificate = {
  unlocked: boolean;
  studentName: string;
  courseTitle: string;
  teacherName: string;
  teacherProfession: string;
  completionDate: string;
  estimatedDuration: string;
  completedModules: number;
  code: string;
  fileUrl: string | null;
};

export type CourseClassroomData = {
  id: string;
  slug: string;
  title: string;
  teacherId: string;
  teacherName: string;
  duration: string;
  image: string;
  modules: ClassroomModule[];
  progress: number;
  certificationRequirement: {
    completedModules: number;
    minimumQuizScore: number;
    retriesAllowed: boolean;
  };
  certificate: CourseCertificate;
};

export const mockStudent = {
  id: "student-demo-fernando",
  name: "Fernando",
  progress: 100,
  completedModules: 5,
  certificateUnlocked: true,
};

const quizCompleted: CourseQuiz = {
  questions: [],
  result: 100,
  attempts: 1,
  passingScore: 90,
  passed: true,
};

const completedCourseClassrooms: CourseClassroomData[] = [
  {
    id: "course-001",
    slug: "liderazgo-personal",
    title: "Liderazgo Personal",
    teacherId: "therapist-003",
    teacherName: "Carolina Méndez",
    duration: "5 horas estimadas",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85",
    progress: 100,
    certificationRequirement: {
      completedModules: 5,
      minimumQuizScore: 90,
      retriesAllowed: true,
    },
    certificate: {
      unlocked: true,
      studentName: "Fernando",
      courseTitle: "Liderazgo Personal",
      teacherName: "Carolina Méndez",
      teacherProfession: "Coach Ontológica",
      completionDate: "21 de agosto de 2026",
      estimatedDuration: "5 horas",
      completedModules: 5,
      code: "EFOVI-LP-2026-000001",
      fileUrl: null,
    },
    modules: [
      {
        id: "module-001",
        number: 1,
        title: "Liderarse antes de liderar",
        topics: [
          "Autoconocimiento como punto de partida.",
          "Reconocer fortalezas y áreas de crecimiento.",
          "Valores personales y coherencia.",
          "Responsabilidad sobre nuestras decisiones.",
          "Construir una mirada consciente sobre uno mismo.",
        ],
        videoUrl: null,
        videoDuration: "45 min",
        pdfUrl: null,
        quiz: { ...quizCompleted },
        progress: 100,
        status: "completed",
        completed: true,
      },
      {
        id: "module-002",
        number: 2,
        title: "Emociones, pensamientos y decisiones",
        topics: [
          "Comprender la relación entre pensamiento y emoción.",
          "Reconocer respuestas automáticas.",
          "Identificar patrones personales.",
          "Regular emociones frente a situaciones difíciles.",
          "Tomar decisiones con mayor conciencia.",
        ],
        videoUrl: null,
        videoDuration: "45 min",
        pdfUrl: null,
        quiz: { ...quizCompleted },
        progress: 100,
        status: "completed",
        completed: true,
      },
      {
        id: "module-003",
        number: 3,
        title: "Propósito, objetivos y dirección",
        topics: [
          "Diferenciar deseos, metas y propósito.",
          "Definir objetivos claros y posibles.",
          "Reconocer prioridades personales.",
          "Transformar intención en acción.",
          "Construir una dirección sostenible en el tiempo.",
        ],
        videoUrl: null,
        videoDuration: "45 min",
        pdfUrl: null,
        quiz: { ...quizCompleted },
        progress: 100,
        status: "completed",
        completed: true,
      },
      {
        id: "module-004",
        number: 4,
        title: "Comunicación y vínculos",
        topics: [
          "Escuchar antes de responder.",
          "Comunicar necesidades con claridad.",
          "Límites personales y respeto.",
          "Gestionar diferencias y conflictos.",
          "Construir vínculos desde una posición consciente.",
        ],
        videoUrl: null,
        videoDuration: "45 min",
        pdfUrl: null,
        quiz: { ...quizCompleted },
        progress: 100,
        status: "completed",
        completed: true,
      },
      {
        id: "module-005",
        number: 5,
        title: "Liderazgo aplicado a la vida",
        topics: [
          "Liderazgo como forma de vivir.",
          "Responsabilidad e influencia.",
          "Tomar decisiones en contextos de incertidumbre.",
          "Acompañar sin controlar.",
          "Diseñar un plan personal de liderazgo y crecimiento.",
        ],
        videoUrl: null,
        videoDuration: "45 min",
        pdfUrl: null,
        quiz: { ...quizCompleted },
        progress: 100,
        status: "completed",
        completed: true,
      },
    ],
  },
];

const topicTemplates = [
  "Introducción y contexto del tema.",
  "Conceptos principales explicados con ejemplos.",
  "Cómo reconocer este aspecto en la vida cotidiana.",
  "Ejercicio práctico de observación y reflexión.",
  "Síntesis y propuesta de integración personal.",
];

const availableCourseClassrooms: CourseClassroomData[] = getAllCourseDetails()
  .filter((course) => course.id !== "course-001")
  .map((course) => ({
    id: course.id,
    slug: course.slug,
    title: course.title,
    teacherId: course.teacher.id,
    teacherName: course.teacher.name,
    duration: course.duration,
    image: course.image,
    progress: 0,
    certificationRequirement: { completedModules: 5, minimumQuizScore: 90, retriesAllowed: true },
    certificate: {
      unlocked: false,
      studentName: mockStudent.name,
      courseTitle: course.title,
      teacherName: course.teacher.name,
      teacherProfession: course.teacher.profession,
      completionDate: "",
      estimatedDuration: course.duration,
      completedModules: 0,
      code: `EFOVI-${course.id.toUpperCase()}-PENDIENTE`,
      fileUrl: null,
    },
    modules: course.modules.map((title, index) => ({
      id: `${course.id}-module-${index + 1}`,
      number: index + 1,
      title,
      topics: topicTemplates.map((topic, topicIndex) => topicIndex === 1 ? `${topic} Desarrollo aplicado a “${title}”.` : topic),
      videoUrl: null,
      videoDuration: "45 min",
      pdfUrl: null,
      quiz: { questions: [], result: 0, attempts: 0, passingScore: 90, passed: false },
      progress: 0,
      status: "pending" as const,
      completed: false,
    })),
  }));

export const courseClassrooms = [...completedCourseClassrooms, ...availableCourseClassrooms];

export function getCourseClassroom(slug: string) {
  return courseClassrooms.find((course) => course.slug === slug);
}
import { getAllCourseDetails } from "./course-details-data";
