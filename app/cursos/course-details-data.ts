import { courses, type Course } from "./courses-data";
import { therapists, type Therapist } from "../terapeutas/therapists-data";

export type CourseDetailContent = {
  courseId: string;
  teacherId: string;
  introduction: string;
  level: string;
  duration: string;
  modules: string[];
  learningOutcomes: string[];
  skills: string[];
  audience: string[];
  certificate: {
    included: true;
    label: string;
    disclaimer: string;
  };
  membershipIncluded: boolean;
};

export type CourseDetail = Course &
  CourseDetailContent & {
    teacher: Therapist;
  };

const courseDetails: CourseDetailContent[] = [
  {
    courseId: "course-001",
    teacherId: "therapist-003",
    introduction:
      "Liderar la propia vida implica reconocer qué decisiones estamos tomando, qué dirección queremos construir y cómo respondemos cuando aparecen obstáculos. Este curso propone un recorrido práctico para fortalecer la autonomía, ordenar prioridades y desarrollar una forma de liderazgo basada en la responsabilidad personal. A lo largo de los módulos vas a explorar tu manera de decidir, comunicar objetivos y sostener acciones coherentes con tus valores. No se trata de alcanzar una versión ideal de vos mismo, sino de comprender tus recursos actuales y utilizarlos con mayor claridad. Las herramientas pueden aplicarse a proyectos, vínculos, estudios y situaciones cotidianas donde necesites elegir, organizarte o acompañar procesos de cambio.",
    level: "Inicial",
    duration: "5 horas estimadas",
    modules: [
      "Liderarse antes de liderar",
      "Emociones, pensamientos y decisiones",
      "Propósito, objetivos y dirección",
      "Comunicación y vínculos",
      "Liderazgo aplicado a la vida",
    ],
    learningOutcomes: [
      "Reconocer tu estilo personal al tomar decisiones.",
      "Definir prioridades alineadas con tus valores.",
      "Construir una visión clara para proyectos personales.",
      "Comunicar objetivos con mayor seguridad y precisión.",
      "Diseñar acciones concretas para sostener tu dirección.",
    ],
    skills: ["Autoconocimiento", "Liderazgo", "Toma de decisiones", "Comunicación"],
    audience: [
      "Querés asumir un rol más activo en tus decisiones.",
      "Necesitás ordenar prioridades y proyectos personales.",
      "Buscás fortalecer confianza sin recurrir a fórmulas rígidas.",
      "Te interesa desarrollar herramientas iniciales de liderazgo.",
    ],
    certificate: {
      included: true,
      label: "Certificado de finalización",
      disclaimer:
        "Certificación privada de cursado. No constituye un título oficial ni una habilitación para el ejercicio de profesiones reguladas.",
    },
    membershipIncluded: true,
  },
  {
    courseId: "course-002",
    teacherId: "therapist-001",
    introduction:
      "Las emociones forman parte de cada decisión, vínculo y experiencia cotidiana, aunque no siempre sepamos reconocerlas o expresarlas. Este curso ofrece una introducción clara a la inteligencia emocional para comprender qué sentimos, cómo influyen nuestros pensamientos y qué alternativas tenemos frente a una reacción automática. El recorrido combina conceptos fundamentales con prácticas de observación aplicables a conversaciones, momentos de presión y situaciones personales. Vas a aprender a ampliar tu vocabulario emocional, identificar señales corporales y desarrollar respuestas más conscientes. El objetivo no es controlar ni eliminar emociones, sino escuchar su información, regular su intensidad cuando sea necesario y relacionarte con vos mismo y con otras personas de una manera más precisa y cuidadosa.",
    level: "Inicial",
    duration: "6 horas estimadas",
    modules: [
      "Comprender el mundo emocional",
      "Reconocer y nombrar nuestras emociones",
      "Pensamientos, emociones y conducta",
      "Herramientas para responder de manera consciente",
      "Integrar la inteligencia emocional a la vida cotidiana",
    ],
    learningOutcomes: [
      "Diferenciar emociones, pensamientos y conductas.",
      "Ampliar tu capacidad para nombrar lo que sentís.",
      "Reconocer señales corporales asociadas a la emoción.",
      "Aplicar recursos básicos de regulación emocional.",
      "Comunicar estados internos con mayor claridad.",
    ],
    skills: ["Conciencia emocional", "Regulación emocional", "Empatía", "Autoobservación"],
    audience: [
      "Querés comprender mejor tus reacciones emocionales.",
      "Buscás comunicar lo que sentís con mayor claridad.",
      "Te interesa incorporar herramientas para momentos de presión.",
      "Querés iniciar un recorrido de autoconocimiento emocional.",
    ],
    certificate: {
      included: true,
      label: "Certificado de finalización",
      disclaimer:
        "Certificación privada de cursado. No constituye un título oficial ni una habilitación para el ejercicio de profesiones reguladas.",
    },
    membershipIncluded: true,
  },
  {
    courseId: "course-003",
    teacherId: "therapist-002",
    introduction:
      "La Kabbalah invita a observar la vida interior, el deseo y la intención con una mirada profunda y responsable. Este curso introductorio presenta algunos de sus conceptos esenciales en un lenguaje accesible, evitando fórmulas mágicas o promesas rápidas. El recorrido propone explorar la relación entre recibir, compartir, estudiar y transformar la manera en que respondemos a lo cotidiano. Vas a encontrar preguntas para reconocer qué impulsa tus elecciones y cómo orientar esa energía hacia una conciencia más amplia. No necesitás conocimientos previos: la propuesta es acercarte a una tradición de pensamiento espiritual con respeto, curiosidad y disposición al trabajo interior, vinculando lo aprendido con decisiones, vínculos y experiencias concretas de tu propia vida.",
    level: "Inicial",
    duration: "4 horas estimadas",
    modules: [
      "Una puerta de entrada a la Kabbalah",
      "El deseo como fuerza de la experiencia humana",
      "Recibir, compartir y transformar la intención",
      "Conciencia espiritual en la vida cotidiana",
      "Estudio y práctica para el trabajo interior",
    ],
    learningOutcomes: [
      "Comprender conceptos introductorios de la tradición cabalística.",
      "Observar el deseo y la intención detrás de tus acciones.",
      "Relacionar espiritualidad con responsabilidad cotidiana.",
      "Diferenciar trabajo interior de soluciones mágicas.",
      "Incorporar preguntas de autoobservación a tu práctica personal.",
    ],
    skills: ["Conciencia espiritual", "Pensamiento reflexivo", "Autoobservación", "Intención"],
    audience: [
      "Sentís curiosidad por una aproximación seria a la Kabbalah.",
      "Buscás profundizar tu mirada sobre el deseo y la intención.",
      "Te interesa vincular espiritualidad y vida cotidiana.",
      "Querés comenzar un proceso de estudio y reflexión interior.",
    ],
    certificate: {
      included: true,
      label: "Certificado de finalización",
      disclaimer:
        "Certificación privada de cursado. No constituye un título oficial ni una habilitación para el ejercicio de profesiones reguladas.",
    },
    membershipIncluded: true,
  },
  {
    courseId: "course-004",
    teacherId: "therapist-008",
    introduction:
      "Comunicarnos no consiste solamente en transmitir información: también implica escuchar, interpretar, expresar necesidades y construir acuerdos. Este curso aborda las dificultades habituales que aparecen cuando damos por sentado lo que la otra persona piensa, respondemos desde la defensiva o evitamos conversaciones necesarias. A través de un recorrido práctico vas a observar tu estilo de comunicación, entrenar escucha activa y aprender a formular mensajes más claros. Las herramientas están pensadas para vínculos personales, equipos y situaciones cotidianas donde necesites conversar con respeto sin renunciar a tu posición. El objetivo es desarrollar una comunicación más consciente, capaz de reducir malentendidos, sostener desacuerdos y generar intercambios donde las distintas voces puedan tener lugar.",
    level: "Inicial",
    duration: "5 horas estimadas",
    modules: [
      "Cómo construimos nuestros mensajes",
      "Escucha activa y comprensión del otro",
      "Expresar necesidades con claridad",
      "Conversaciones difíciles y desacuerdos",
      "Acuerdos y vínculos más conscientes",
    ],
    learningOutcomes: [
      "Reconocer hábitos que dificultan tus conversaciones.",
      "Aplicar herramientas de escucha activa y verificación.",
      "Expresar necesidades sin acusaciones ni ambigüedad.",
      "Sostener desacuerdos con mayor claridad y respeto.",
      "Construir acuerdos concretos en distintos vínculos.",
    ],
    skills: ["Escucha", "Comunicación", "Empatía", "Construcción de acuerdos"],
    audience: [
      "Querés mejorar conversaciones personales o laborales.",
      "Te cuesta expresar necesidades o establecer acuerdos.",
      "Buscás escuchar sin preparar inmediatamente una respuesta.",
      "Te interesa comprender mejor la dinámica de los vínculos.",
    ],
    certificate: {
      included: true,
      label: "Certificado de finalización",
      disclaimer:
        "Certificación privada de cursado. No constituye un título oficial ni una habilitación para el ejercicio de profesiones reguladas.",
    },
    membershipIncluded: true,
  },
  {
    courseId: "course-005",
    teacherId: "therapist-004",
    introduction:
      "Tener propósitos no significa conocer de antemano cada paso del camino. Muchas veces necesitamos distinguir deseos propios, expectativas externas y valores que pueden orientar nuestras decisiones. Este curso propone trabajar el propósito como una dirección que se construye, se revisa y se traduce en acciones posibles. Vas a explorar qué considerás valioso, cómo imaginar una vida concreta y qué decisiones presentes pueden acercarte a ella. También vas a reconocer límites, renuncias y obstáculos sin convertirlos en señales automáticas de fracaso. La propuesta resulta útil para quienes atraviesan cambios, necesitan ordenar prioridades o buscan recuperar sentido en sus proyectos. No ofrece respuestas universales: brinda preguntas y herramientas para diseñar una orientación personal más consciente.",
    level: "Intermedio",
    duration: "7 horas estimadas",
    modules: [
      "Propósito, sentido y dirección personal",
      "Distinguir deseos propios y expectativas externas",
      "Valores como brújula para decidir",
      "Del propósito a los objetivos posibles",
      "Revisar el camino y sostener la dirección",
    ],
    learningOutcomes: [
      "Diferenciar propósito, objetivo y expectativa externa.",
      "Identificar valores que orientan tus prioridades.",
      "Construir una visión personal concreta y realista.",
      "Traducir una dirección amplia en decisiones presentes.",
      "Revisar objetivos sin perder el sentido del recorrido.",
    ],
    skills: ["Claridad de objetivos", "Sentido personal", "Toma de decisiones", "Planificación"],
    audience: [
      "Estás revisando prioridades personales o profesionales.",
      "Querés distinguir tus deseos de expectativas ajenas.",
      "Buscás convertir una inquietud en una dirección posible.",
      "Te interesa tomar decisiones conectadas con tus valores.",
    ],
    certificate: {
      included: true,
      label: "Certificado de finalización",
      disclaimer:
        "Certificación privada de cursado. No constituye un título oficial ni una habilitación para el ejercicio de profesiones reguladas.",
    },
    membershipIncluded: true,
  },
  {
    courseId: "course-006",
    teacherId: "therapist-006",
    introduction:
      "Cambiar un hábito suele ser más complejo que tomar una decisión inicial. La motivación puede ayudarnos a comenzar, pero la continuidad depende de acciones pequeñas, señales claras y entornos que faciliten lo que queremos sostener. Este curso propone comprender cómo se forman los hábitos y diseñar cambios compatibles con la vida real. Vas a aprender a definir conductas observables, reducir la dificultad del primer paso y anticipar obstáculos frecuentes. También vas a revisar el progreso sin convertir cada interrupción en abandono. Las herramientas pueden aplicarse al estudio, bienestar, organización y proyectos personales. El objetivo no es construir rutinas perfectas, sino desarrollar sistemas flexibles que permitan empezar, retomar y avanzar con mayor conciencia a lo largo del tiempo.",
    level: "Inicial",
    duration: "6 horas estimadas",
    modules: [
      "Cómo se construyen los hábitos",
      "Señales, acciones y recompensas",
      "Diseñar pasos pequeños y sostenibles",
      "Obstáculos, interrupciones y capacidad de retomar",
      "Registrar el progreso y ajustar el sistema",
    ],
    learningOutcomes: [
      "Comprender los elementos que sostienen un hábito.",
      "Convertir intenciones generales en conductas observables.",
      "Diseñar pasos iniciales compatibles con tu realidad.",
      "Anticipar obstáculos y preparar alternativas posibles.",
      "Evaluar avances para ajustar sin castigarte.",
    ],
    skills: ["Constancia", "Planificación", "Autoobservación", "Regulación de la atención"],
    audience: [
      "Querés iniciar o sostener una rutina concreta.",
      "Te cuesta retomar después de una interrupción.",
      "Buscás organizar estudio, bienestar o proyectos personales.",
      "Preferís herramientas graduales antes que cambios extremos.",
    ],
    certificate: {
      included: true,
      label: "Certificado de finalización",
      disclaimer:
        "Certificación privada de cursado. No constituye un título oficial ni una habilitación para el ejercicio de profesiones reguladas.",
    },
    membershipIncluded: true,
  },
];

const newCourseBlueprints = [
  {
    courseId: "course-007", teacherId: "therapist-001", level: "Inicial", duration: "5 horas estimadas",
    introduction: "Conocerte no significa encontrar una definición cerrada sobre quién sos, sino aprender a observar con mayor claridad tus elecciones, necesidades y maneras habituales de responder. Este curso introductorio propone un recorrido cuidado para reconocer patrones sin juzgarte, identificar valores y descubrir recursos personales. A través de conceptos accesibles y ejercicios de reflexión, vas a construir una mirada más consciente sobre tu historia y tu presente. La propuesta no reemplaza acompañamiento profesional: ofrece herramientas educativas para formular mejores preguntas, comprender tus necesidades y orientar decisiones cotidianas con mayor coherencia.",
    modules: ["Observarte sin juzgarte", "Identificar patrones personales", "Valores y necesidades", "Fortalezas y áreas de crecimiento", "Construir una dirección personal"],
    learningOutcomes: ["Observar pensamientos y conductas con menor juicio.", "Reconocer patrones que se repiten en tu vida cotidiana.", "Distinguir valores, deseos y necesidades personales.", "Identificar fortalezas y oportunidades de crecimiento.", "Definir una dirección personal concreta y revisable."],
    skills: ["Autoobservación", "Claridad personal", "Reflexión", "Toma de decisiones"],
  },
  {
    courseId: "course-008", teacherId: "therapist-001", level: "Inicial", duration: "6 horas estimadas",
    introduction: "Las emociones aportan información sobre lo que vivimos, pero su intensidad puede dificultar la comprensión y la respuesta. Este curso propone reconocer señales emocionales, ampliar el vocabulario para nombrarlas y practicar recursos de regulación aplicables a situaciones reales. El objetivo no es controlar ni eliminar lo que sentís, sino desarrollar una relación más consciente con tu experiencia interna. Vas a explorar la conexión entre pensamientos, cuerpo y conducta, y a diseñar estrategias sencillas para responder con mayor claridad en conversaciones, decisiones y momentos de tensión cotidiana.",
    modules: ["Comprender las emociones", "Identificar qué estoy sintiendo", "Regulación emocional", "Pensamientos, emociones y conducta", "Herramientas para situaciones cotidianas"],
    learningOutcomes: ["Comprender la función informativa de las emociones.", "Nombrar con mayor precisión lo que sentís.", "Aplicar recursos básicos de regulación emocional.", "Reconocer la relación entre pensamiento, emoción y acción.", "Diseñar respuestas posibles para situaciones cotidianas."],
    skills: ["Conciencia emocional", "Regulación", "Autoobservación", "Respuesta consciente"],
  },
  {
    courseId: "course-009", teacherId: "therapist-007", level: "Inicial", duration: "6 horas estimadas",
    introduction: "Los vínculos se construyen con historias, expectativas, necesidades y acuerdos que muchas veces permanecen implícitos. Este curso invita a observar cómo te relacionás y a comprender el valor de los límites como una forma de cuidado mutuo. Vas a trabajar herramientas para expresar necesidades, reconocer responsabilidades y sostener conversaciones claras. La propuesta busca favorecer relaciones más conscientes sin ofrecer fórmulas universales: cada ejercicio te ayudará a revisar tus modos de vincularte y a construir acuerdos más respetuosos y realistas.",
    modules: ["Cómo construimos nuestros vínculos", "Necesidades y expectativas", "Aprender a establecer límites", "Responsabilidad afectiva", "Construir relaciones más conscientes"],
    learningOutcomes: ["Reconocer patrones presentes en tus vínculos.", "Diferenciar necesidades de expectativas implícitas.", "Comunicar límites con claridad y respeto.", "Comprender la responsabilidad afectiva.", "Construir acuerdos más conscientes."],
    skills: ["Límites", "Comunicación", "Responsabilidad afectiva", "Vínculos"],
  },
  {
    courseId: "course-010", teacherId: "therapist-008", level: "Intermedio", duration: "7 horas estimadas",
    introduction: "Una conversación difícil puede convertirse en conflicto cuando escuchamos para responder, interpretamos intenciones o reaccionamos antes de comprender. Este curso ofrece herramientas educativas para observar el propio estilo de comunicación, practicar escucha activa y expresar necesidades de manera asertiva. Vas a aprender a distinguir hechos de interpretaciones, regular la reacción emocional y construir acuerdos posibles. Las prácticas se aplican a vínculos personales y equipos, con una mirada orientada al respeto y la responsabilidad compartida.",
    modules: ["Cómo nos comunicamos", "Escucha activa", "Comunicación asertiva", "Conflicto y reacción emocional", "Conversaciones difíciles y acuerdos"],
    learningOutcomes: ["Reconocer hábitos que dificultan la comunicación.", "Aplicar técnicas de escucha activa.", "Expresar posiciones de manera asertiva.", "Regular reacciones durante un conflicto.", "Construir acuerdos claros y verificables."],
    skills: ["Escucha", "Asertividad", "Resolución de conflictos", "Acuerdos"],
  },
  {
    courseId: "course-011", teacherId: "therapist-004", level: "Inicial", duration: "7 horas estimadas",
    introduction: "Este curso presenta de forma introductoria algunas preguntas centrales del pensamiento de Viktor Frankl y la Logoterapia: la libertad posible, la responsabilidad, los valores y la búsqueda de sentido. El recorrido es educativo y no clínico; no propone diagnósticos ni reemplaza la atención de profesionales de la salud. A través de lecturas, conceptos y ejercicios reflexivos, vas a explorar cómo el sentido puede construirse en decisiones y acciones concretas, respetando la singularidad de cada experiencia y evitando respuestas simplistas frente al sufrimiento.",
    modules: ["Viktor Frankl y la pregunta por el sentido", "Libertad y responsabilidad", "Vacío existencial", "Valores y propósito", "Encontrar sentido en la vida cotidiana"],
    learningOutcomes: ["Conocer conceptos introductorios de la Logoterapia.", "Relacionar libertad posible y responsabilidad.", "Comprender de forma educativa la noción de vacío existencial.", "Explorar valores y propósito sin respuestas prefabricadas.", "Traducir preguntas de sentido a decisiones cotidianas."],
    skills: ["Reflexión existencial", "Responsabilidad", "Valores", "Sentido"],
  },
  {
    courseId: "course-012", teacherId: "therapist-002", level: "Inicial", duration: "7 horas estimadas",
    introduction: "La Kabbalah ofrece un lenguaje tradicional para reflexionar sobre el deseo, la intención y la transformación interior. Este curso presenta conceptos introductorios con un enfoque formativo y respetuoso, sin afirmaciones absolutas ni pretensiones científicas. Vas a explorar la diferencia entre reacción y elección, la idea de restricción consciente y formas de llevar la práctica espiritual a decisiones cotidianas. La propuesta invita al estudio, la reflexión y la responsabilidad personal, evitando promesas mágicas o resultados garantizados.",
    modules: ["Introducción a la conciencia desde la Kabbalah", "Deseo, recepción y otorgamiento", "Ego y transformación personal", "Restricción y elección consciente", "Llevar la espiritualidad a la vida cotidiana"],
    learningOutcomes: ["Comprender conceptos introductorios de la Kabbalah.", "Observar deseo e intención en decisiones propias.", "Reflexionar sobre ego y responsabilidad personal.", "Practicar una pausa antes de reaccionar.", "Integrar estudio espiritual y vida cotidiana."],
    skills: ["Conciencia", "Intención", "Elección", "Trabajo interior"],
  },
] as const;

const newCourseDetails: CourseDetailContent[] = newCourseBlueprints.map((item) => ({
  ...item,
  modules: [...item.modules],
  learningOutcomes: [...item.learningOutcomes],
  skills: [...item.skills],
  audience: ["Querés incorporar herramientas educativas a tu vida cotidiana.", "Buscás un recorrido gradual, reflexivo y aplicable.", "Te interesa aprender con una mirada responsable y respetuosa.", "Preferís propuestas que combinan conceptos y práctica personal."],
  certificate: { included: true, label: "Certificado de finalización", disclaimer: "Certificación privada de cursado. No constituye un título oficial ni una habilitación para el ejercicio de profesiones reguladas." },
  membershipIncluded: true,
}));

const allCourseDetails = [...courseDetails, ...newCourseDetails];

export function getCourseDetail(slug: string): CourseDetail | undefined {
  const course = courses.find((item) => item.slug === slug);
  if (!course) return undefined;
  const detail = allCourseDetails.find((item) => item.courseId === course.id);
  if (!detail) return undefined;
  const teacher = therapists.find((item) => item.id === detail.teacherId);
  if (!teacher) return undefined;
  return { ...course, ...detail, teacher };
}

export function getAllCourseDetails() {
  return courses
    .map((course) => getCourseDetail(course.slug))
    .filter((course): course is CourseDetail => Boolean(course));
}
