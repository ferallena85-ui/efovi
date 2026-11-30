export type ResourceArticleSection = {
  title: string;
  paragraphs: string[];
};

export type ResourceArticle = {
  number: number;
  slug: string;
  title: string;
  introduction: string;
  image: string;
  imageAlt: string;
  sections: ResourceArticleSection[];
};

const originalResourceArticles: ResourceArticle[] = [
  {
    "number": 1,
    "slug": "comprender-pensamientos-transformar-emociones",
    "title": "Comprender nuestros pensamientos para transformar nuestras emociones",
    "introduction": "Pensar y sentir no son procesos separados. La forma en que interpretamos una situación influye en la emoción que aparece, y esa emoción condiciona luego nuestra manera de actuar. Este recurso propone observar ese circuito con más claridad para responder de forma consciente, sin negar lo que sentimos ni quedar atrapados en reacciones automáticas.",
    "image": "/recursos-gratis/pensamientos-emociones.png",
    "imageAlt": "Persona reflexionando en un espacio de acompañamiento",
    "sections": [
      {
        "title": "Pensamiento, interpretación y emoción",
        "paragraphs": [
          "Una misma situación puede generar emociones muy distintas en dos personas. Lo que cambia no siempre es el hecho externo, sino la interpretación que cada una construye a partir de sus experiencias, expectativas y creencias. Por eso, comprender una emoción también implica preguntarnos qué significado le estamos dando a lo que ocurre.",
          "Los pensamientos automáticos suelen aparecer con tanta rapidez que los confundimos con la realidad. Frases internas como \"seguro va a salir mal\", \"no me valoran\" o \"debería poder con todo\" pueden aumentar ansiedad, enojo o frustración. Detectarlos no significa discutir con nosotros mismos, sino volver visible un proceso que normalmente opera en segundo plano.",
          "Una práctica útil es separar tres elementos: qué pasó, qué pensé y qué sentí. Esa pausa permite distinguir los hechos de las conclusiones. Cuando dejamos de tratar cada pensamiento como una verdad definitiva, se abre la posibilidad de elegir una lectura más equilibrada y una respuesta emocional menos impulsiva."
        ]
      },
      {
        "title": "Identificar patrones mentales que se repiten",
        "paragraphs": [
          "Con el tiempo desarrollamos maneras habituales de interpretar lo que nos sucede. Algunas personas tienden a anticipar lo peor; otras se responsabilizan de todo o leen un error puntual como una prueba de fracaso general. Estos patrones no son defectos personales: son atajos mentales aprendidos que pueden revisarse cuando dejan de ser útiles.",
          "Observar la repetición es más productivo que juzgar el contenido. Si ante situaciones diferentes aparece siempre la misma idea -por ejemplo, \"no soy suficiente\"-, conviene preguntarse qué experiencias alimentan esa conclusión y en qué momentos se activa con mayor fuerza. Reconocer el patrón ayuda a no confundir una vieja interpretación con el presente.",
          "Podemos empezar registrando durante algunos días los pensamientos que aparecen en momentos emocionalmente intensos. Luego conviene buscar palabras absolutas como \"siempre\", \"nunca\", \"todos\" o \"nadie\". No se trata de prohibirlas, sino de revisar si describen con precisión la situación o si están amplificando innecesariamente su impacto."
        ]
      },
      {
        "title": "Reformular sin negar lo que sentimos",
        "paragraphs": [
          "Transformar un pensamiento no consiste en reemplazar una idea difícil por una frase positiva que no creemos. Una reformulación útil debe ser realista. En lugar de \"todo va a salir perfecto\", puede ser más honesto pensar: \"no sé cómo va a resultar, pero puedo prepararme y responder paso a paso\".",
          "La emoción necesita ser reconocida antes de ser regulada. Si sentimos miedo, enojo o tristeza, conviene nombrarlo con precisión y preguntarnos qué necesidad o valor está señalando. Cuando la emoción deja de ser un enemigo, podemos escuchar su información sin permitir que decida automáticamente por nosotros.",
          "Una buena pregunta de reformulación es: \"¿qué otra explicación posible existe?\". También ayuda pensar qué le diríamos a una persona querida en la misma situación. Estas preguntas ensanchan la perspectiva y reducen la tendencia a quedar atrapados en una única lectura de los hechos."
        ]
      },
      {
        "title": "Convertir la conciencia en una nueva respuesta",
        "paragraphs": [
          "La comprensión se vuelve transformadora cuando modifica la conducta. Después de reconocer el pensamiento y regular la emoción, el paso siguiente es elegir una acción coherente con lo que realmente queremos construir. A veces será conversar; otras, poner un límite, pedir ayuda, esperar antes de responder o simplemente no actuar desde la urgencia.",
          "Cambiar una respuesta automática requiere repetición. Es normal reconocer el patrón después de haber reaccionado; con práctica, empezamos a detectarlo durante la reacción y, más adelante, antes de actuar. Ese pequeño margen entre estímulo y respuesta es uno de los espacios más concretos donde se desarrolla la libertad personal.",
          "Como ejercicio final, elegí una situación reciente que haya despertado una emoción intensa. Escribí el hecho, el pensamiento principal, la emoción, una interpretación alternativa y una acción posible. No busques una respuesta perfecta: buscá una respuesta más consciente, más precisa y más alineada con la persona que querés ser."
        ]
      }
    ]
  },
  {
    "number": 2,
    "slug": "encontrar-sentido-momentos-dificiles",
    "title": "Encontrar sentido incluso en los momentos difíciles",
    "introduction": "Las dificultades no siempre pueden evitarse ni explicarse, pero sí podemos explorar la forma en que nos posicionamos frente a ellas. Encontrar sentido no significa justificar el dolor ni romantizarlo: significa descubrir valores, vínculos, decisiones y direcciones que permiten atravesar una experiencia difícil sin quedar definidos únicamente por ella.",
    "image": "/recursos-gratis/sentido-momentos-dificiles.png",
    "imageAlt": "Persona recorriendo un camino hacia la luz",
    "sections": [
      {
        "title": "El sentido no es una explicación perfecta",
        "paragraphs": [
          "Cuando atravesamos una pérdida, una frustración o una etapa de incertidumbre, es común buscar una causa que ordene todo. Sin embargo, hay situaciones que no ofrecen una explicación suficiente. El sentido puede aparecer no como respuesta a \"por qué pasó\", sino como una orientación respecto de \"cómo quiero vivir ahora que esto pasó\".",
          "Esta diferencia evita convertir la búsqueda de sentido en una obligación. No necesitamos encontrar una enseñanza inmediata en cada experiencia dolorosa. A veces el primer paso es simplemente reconocer lo ocurrido, permitirnos sentir y sostener las necesidades básicas mientras recuperamos perspectiva.",
          "Con el tiempo, algunas personas descubren que una experiencia difícil clarificó prioridades, profundizó vínculos o despertó capacidades que antes no reconocían. Eso no vuelve deseable el sufrimiento. Señala, más bien, que la vida humana conserva posibilidades de respuesta incluso cuando no elegimos las circunstancias."
        ]
      },
      {
        "title": "Reconocer lo que todavía podemos elegir",
        "paragraphs": [
          "En una crisis suele reducirse nuestro campo de acción, pero rara vez desaparece por completo. Quizás no podamos cambiar un hecho, pero sí decidir a quién pedir ayuda, qué conversación tener, qué hábito sostener o qué responsabilidad asumir hoy. Volver a lo elegible devuelve una medida concreta de agencia.",
          "La pregunta \"¿qué depende de mí en este momento?\" ayuda a diferenciar preocupación de acción. Cuando dedicamos toda la energía a aquello que no controlamos, aumenta la sensación de impotencia. Cuando identificamos una decisión pequeña y realista, la experiencia comienza a adquirir dirección.",
          "Elegir también implica aceptar límites. No todo se resuelve con voluntad. Hay momentos para actuar y otros para esperar, descansar o recibir acompañamiento. La responsabilidad madura no exige control total; consiste en responder con honestidad dentro del margen real que la situación permite."
        ]
      },
      {
        "title": "Valores que pueden convertirse en brújula",
        "paragraphs": [
          "El sentido suele relacionarse con aquello que consideramos valioso: cuidar, aprender, crear, amar, servir, construir, reparar, comprender. Cuando una etapa difícil desordena nuestros planes, los valores pueden funcionar como una brújula más estable que los resultados inmediatos.",
          "Por ejemplo, si valoramos la presencia, quizás no podamos solucionar el problema de alguien, pero sí estar disponibles. Si valoramos el crecimiento, podemos buscar una habilidad necesaria para la nueva etapa. Si valoramos la dignidad, podemos decidir no responder desde el resentimiento aunque tengamos motivos para sentir enojo.",
          "Elegir un valor no elimina el dolor, pero orienta la conducta. Una pregunta sencilla es: \"¿qué cualidad quiero encarnar mientras atravieso esto?\". La respuesta puede ser paciencia, valentía, compasión, responsabilidad o perseverancia. Luego podemos traducir esa palabra en una acción concreta para el día."
        ]
      },
      {
        "title": "Construir sentido paso a paso",
        "paragraphs": [
          "El sentido rara vez llega como una revelación única. Con frecuencia se construye acumulando pequeñas decisiones coherentes. Una conversación, una rutina, un proyecto, una ayuda ofrecida o aceptada pueden convertirse en piezas de una nueva narrativa sobre nuestra vida.",
          "También es importante permitir que el significado cambie. Lo que hoy entendemos de una experiencia puede ser diferente dentro de un año. La madurez consiste en sostener preguntas abiertas sin apurarnos a cerrar la historia antes de tiempo.",
          "Como práctica, escribí tres columnas: \"lo que no puedo cambiar\", \"lo que sí puedo elegir\" y \"qué valor quiero cuidar\". Elegí después una acción pequeña para las próximas 24 horas. El sentido no siempre empieza con una respuesta grande; muchas veces comienza con un próximo paso suficientemente claro."
        ]
      }
    ]
  },
  {
    "number": 3,
    "slug": "espiritualidad-kabbalah-mundo-interior",
    "title": "Espiritualidad y Kabbalah: una mirada hacia nuestro mundo interior",
    "introduction": "La Kabbalah propone una lectura profunda de la vida interior, del deseo y de la relación entre lo visible y lo que no siempre percibimos de nosotros mismos. Este recurso ofrece una introducción general y respetuosa a algunos de sus ejes, no como un conjunto de fórmulas mágicas, sino como una invitación al estudio, la conciencia y la responsabilidad personal.",
    "image": "/recursos-gratis/espiritualidad-kabbalah.png",
    "imageAlt": "Escena contemplativa de estudio y conocimiento interior",
    "sections": [
      {
        "title": "La espiritualidad como trabajo de conciencia",
        "paragraphs": [
          "La espiritualidad puede entenderse como una forma de relación con el sentido, los valores y la trascendencia. En la tradición cabalística, esa búsqueda no se limita a experiencias extraordinarias: también se expresa en la manera cotidiana de vincularnos, elegir, estudiar y orientar nuestros deseos.",
          "Mirar hacia adentro no significa desconectarse del mundo. Por el contrario, la introspección cobra valor cuando mejora nuestra capacidad de responder a la realidad. Observar un impulso, una intención o una reacción puede revelar qué parte de nosotros está conduciendo la conducta y qué posibilidad de crecimiento aparece allí.",
          "El trabajo interior requiere paciencia. No todo lo que descubrimos resulta cómodo, y no todo se transforma inmediatamente. La práctica consiste en aumentar la conciencia para que la acción sea menos automática y más alineada con principios que consideramos verdaderos y valiosos."
        ]
      },
      {
        "title": "El deseo como fuerza que necesita dirección",
        "paragraphs": [
          "Uno de los grandes temas de la Kabbalah es el deseo. Desear no es presentado simplemente como un problema a eliminar, sino como una fuerza central de la experiencia humana. La cuestión es hacia dónde se dirige ese deseo, qué intención lo acompaña y qué tipo de persona construimos al perseguirlo.",
          "Podemos desear reconocimiento, seguridad, conocimiento, placer, conexión o crecimiento. Ninguno de esos movimientos necesita ser negado automáticamente. La observación comienza al preguntar qué estamos buscando realmente detrás de un objetivo y qué efecto produce esa búsqueda sobre nosotros y sobre los demás.",
          "Cuando el deseo se vuelve consciente, aparece la posibilidad de ordenarlo. A veces descubrimos que perseguimos algo por comparación, miedo o vacío; otras veces reconocemos un deseo auténtico que pide compromiso. La dirección espiritual surge cuando dejamos de reaccionar solamente a lo inmediato y elegimos una intención más amplia."
        ]
      },
      {
        "title": "Recibir, compartir y transformar la intención",
        "paragraphs": [
          "En el lenguaje cabalístico, recibir y dar no son categorías simples de bueno y malo. Recibir también es necesario: recibimos vida, conocimiento, ayuda, afecto y oportunidades. La pregunta relevante es qué hacemos con aquello que recibimos y si nuestra relación con el mundo queda encerrada únicamente en la satisfacción individual.",
          "Transformar la intención puede comenzar en acciones pequeñas. Estudiar para comprender y también para aportar; trabajar para sostenernos y también para construir; escuchar no solo para responder, sino para encontrarnos con el otro. La misma acción externa puede adquirir un sentido distinto cuando cambia la intención que la sostiene.",
          "Esta mirada evita pensar la espiritualidad como escape. La materia, el trabajo, los vínculos y los desafíos cotidianos pueden convertirse en espacios de práctica. Lo espiritual se vuelve concreto cuando nuestras decisiones expresan mayor responsabilidad, conciencia y capacidad de compartir."
        ]
      },
      {
        "title": "Una práctica sencilla de autoobservación",
        "paragraphs": [
          "Para iniciar un trabajo interior no hacen falta experiencias excepcionales. Podemos elegir una situación cotidiana que se repita: una discusión, una frustración, una necesidad de aprobación o una dificultad para esperar. El objetivo es observar qué deseo aparece y qué reacción suele seguirlo.",
          "Luego podemos formular tres preguntas: \"¿qué estoy buscando realmente?\", \"¿qué intención guía mi respuesta?\" y \"¿qué opción ampliaría mi conciencia en lugar de reducirla?\". No siempre habrá una respuesta inmediata, pero sostener la pregunta ya modifica la relación con el impulso.",
          "El estudio espiritual gana profundidad cuando se combina con práctica, humildad y revisión constante. Este recurso puede ser un punto de entrada para seguir explorando textos, maestros y tradiciones con seriedad, evitando reducir la Kabbalah a promesas rápidas y recuperando su dimensión de transformación interior."
        ]
      }
    ]
  },
  {
    "number": 4,
    "slug": "mindfulness-habitar-momento-presente",
    "title": "Mindfulness: aprender a habitar el momento presente",
    "introduction": "Mindfulness es la práctica de prestar atención de manera intencional a la experiencia presente, con una actitud abierta y menos reactiva. No busca vaciar la mente ni eliminar pensamientos, sino desarrollar una relación diferente con ellos. Este recurso presenta una forma sencilla de incorporar esa atención a la vida cotidiana.",
    "image": "/recursos-gratis/mindfulness-presente.png",
    "imageAlt": "Persona meditando junto a un lago sereno",
    "sections": [
      {
        "title": "Estar presentes no es dejar de pensar",
        "paragraphs": [
          "La mente recuerda, anticipa, compara y planifica. Es parte de su función. El problema aparece cuando pasamos largos períodos absorbidos por esos contenidos sin registrar lo que sucede aquí y ahora. Mindfulness propone reconocer dónde está nuestra atención y traerla de regreso deliberadamente.",
          "Practicar presencia no significa mantener la concentración perfecta. Cada vez que notamos que la mente se fue y volvemos a la respiración, al cuerpo o a una actividad, estamos ejercitando precisamente la capacidad que queremos desarrollar. La distracción no invalida la práctica; forma parte de ella.",
          "La atención presente puede cultivarse en momentos simples: caminar, beber agua, ducharnos, escuchar a alguien o comer. Elegir una actividad cotidiana y realizarla durante algunos minutos sin alternar con el teléfono ni otras tareas es una manera concreta de entrenar presencia."
        ]
      },
      {
        "title": "Usar la respiración como punto de apoyo",
        "paragraphs": [
          "La respiración es un recurso accesible porque siempre ocurre en el presente. No necesitamos modificarla para observarla. Podemos notar el aire entrando y saliendo, el movimiento del abdomen o el contacto del aire en la nariz. El objetivo no es respirar de una manera especial, sino tener un ancla para la atención.",
          "Cuando aparezcan pensamientos, sonidos o sensaciones, podemos registrarlos brevemente y regresar. Una etiqueta mental sencilla -\"pensamiento\", \"sonido\", \"tensión\"- puede ayudar a reconocer la experiencia sin seguirla automáticamente. Después, volvemos a la respiración.",
          "Dos o tres minutos diarios pueden ser un comienzo suficiente. La regularidad suele ser más importante que la duración. Con el tiempo, esa capacidad de volver a un punto de apoyo puede trasladarse a momentos de presión, conversaciones difíciles o decisiones que requieren mayor claridad."
        ]
      },
      {
        "title": "Observar sin reaccionar de inmediato",
        "paragraphs": [
          "Entre una sensación y una reacción existe un espacio que a veces pasa desapercibido. Mindfulness ayuda a ampliarlo. Podemos notar, por ejemplo, que aparece irritación antes de responder, o ansiedad antes de revisar compulsivamente el teléfono. Reconocer el impulso ya introduce una posibilidad de elección.",
          "La actitud de observación no equivale a indiferencia. Podemos tomar en serio lo que sentimos sin convertirlo automáticamente en conducta. Decir internamente \"hay enojo\" es distinto de asumir \"tengo que actuar desde el enojo\". Esa diferencia es pequeña en palabras, pero importante en la práctica.",
          "Cuando la emoción es intensa, puede ser útil localizarla en el cuerpo: presión en el pecho, calor, mandíbula tensa, respiración corta. Describir sensaciones concretas suele reducir la tendencia a alimentar historias mentales adicionales y nos devuelve información sobre el momento presente."
        ]
      },
      {
        "title": "Integrar mindfulness a la vida cotidiana",
        "paragraphs": [
          "Una práctica sostenible debe poder convivir con la vida real. Podemos establecer recordatorios simples: tres respiraciones conscientes antes de abrir el correo, un minuto de pausa antes de una reunión o caminar una cuadra prestando atención a los sentidos. La intención es crear puntos de presencia dentro del día.",
          "También conviene observar la expectativa de \"hacerlo bien\". Si convertimos mindfulness en otra exigencia, perdemos parte de su sentido. La práctica propone curiosidad, no rendimiento. Algunos días habrá mayor calma; otros, inquietud. Ambas experiencias pueden ser observadas.",
          "Como ejercicio final, elegí una rutina diaria y transformala durante una semana en tu práctica de presencia. Definí una señal clara -por ejemplo, el primer café del día- y durante dos minutos registrá respiración, sensaciones, sonidos y pensamientos. Al terminar, preguntate qué cambió al estar realmente allí."
        ]
      }
    ]
  },
  {
    "number": 5,
    "slug": "que-quiero-realmente-para-mi-vida",
    "title": "¿Qué quiero realmente para mi vida?",
    "introduction": "Preguntarnos qué queremos puede parecer sencillo, pero muchas decisiones están atravesadas por expectativas ajenas, hábitos, comparaciones y miedos. Este recurso propone ordenar esa pregunta sin buscar una respuesta definitiva. La meta es diferenciar deseos, valores y prioridades para construir una dirección personal más consciente.",
    "image": "/recursos-gratis/que-quiero-para-mi-vida.png",
    "imageAlt": "Persona eligiendo entre distintos caminos",
    "sections": [
      {
        "title": "Diferenciar deseo propio y expectativa externa",
        "paragraphs": [
          "Desde muy temprano recibimos ideas sobre lo que significa tener éxito, formar una familia, trabajar, estudiar o vivir correctamente. Esas referencias pueden ser valiosas, pero también pueden volverse guiones automáticos. Preguntarnos qué queremos requiere revisar qué decisiones nacen de convicciones propias y cuáles responden principalmente a la necesidad de aprobación.",
          "Una señal útil es observar cómo cambia nuestro deseo cuando imaginamos que nadie va a verlo ni felicitarlo. Si una meta pierde por completo su atractivo sin reconocimiento externo, quizás convenga explorar qué función estaba cumpliendo. No significa abandonarla, sino comprender mejor la motivación.",
          "También podemos preguntarnos qué elecciones sentimos que \"deberíamos\" hacer. La palabra debería no siempre es negativa: a veces expresa responsabilidad. Pero cuando aparece acompañada de resentimiento, vacío o desconexión persistente, puede indicar que necesitamos revisar la dirección."
        ]
      },
      {
        "title": "Reconocer valores que queremos sostener",
        "paragraphs": [
          "Los objetivos son destinos concretos; los valores describen cómo queremos vivir mientras avanzamos. Podemos querer cambiar de trabajo, pero detrás de esa meta quizás haya un valor de autonomía, aprendizaje o estabilidad. Identificarlo amplía las opciones y evita reducir toda la vida a un único resultado.",
          "Algunos valores frecuentes son libertad, familia, creatividad, conocimiento, servicio, salud, honestidad, aventura o seguridad. No hay una combinación universal. Lo importante es reconocer cuáles tienen peso real para nosotros y cómo se expresan actualmente en la agenda, las decisiones y los vínculos.",
          "Una forma de ordenar prioridades es elegir cinco valores y luego reducirlos a tres. El ejercicio obliga a distinguir lo importante de lo simplemente deseable. Después podemos preguntar: \"¿mi semana actual refleja estos tres valores o solo digo que son importantes?\"."
        ]
      },
      {
        "title": "Imaginar una vida concreta, no idealizada",
        "paragraphs": [
          "A veces pensamos el futuro mediante imágenes generales: \"quiero ser libre\", \"quiero estar bien\" o \"quiero vivir de lo que me gusta\". Para que esas ideas orienten decisiones, necesitan convertirse en escenas más concretas: cómo sería un día habitual, qué responsabilidades aceptaríamos y qué costos tendría esa elección.",
          "Toda dirección implica renuncias. Elegir más independencia puede significar asumir incertidumbre; priorizar estabilidad puede limitar ciertas oportunidades; dedicar tiempo a un proyecto reduce tiempo disponible para otros. Una visión madura incluye tanto lo atractivo como el precio que estamos dispuestos a pagar.",
          "Podemos escribir una descripción de un martes cualquiera dentro de tres años. No un día extraordinario, sino uno normal: dónde vivimos, qué trabajo hacemos, con quién compartimos tiempo, qué ritmo tiene el día y qué problemas seguimos teniendo. Esa imagen suele revelar deseos más realistas que una lista de logros."
        ]
      },
      {
        "title": "Convertir dirección en decisiones presentes",
        "paragraphs": [
          "No necesitamos resolver toda nuestra vida para empezar a movernos. Una dirección suficientemente clara puede traducirse en experimentos: tomar un curso, hablar con alguien del área, ordenar finanzas, reducir un compromiso o reservar tiempo semanal para un proyecto. La acción produce información que la reflexión sola no puede ofrecer.",
          "Es útil distinguir decisiones reversibles de decisiones difíciles de revertir. Las primeras permiten probar con bajo riesgo; las segundas merecen más análisis. Esta distinción reduce la presión de sentir que cada paso define el futuro de manera permanente.",
          "Como cierre, escribí una frase que complete: \"Durante los próximos seis meses quiero acercarme a una vida con más...\". Elegí después una acción semanal que exprese esa dirección. No hace falta tener un mapa completo; hace falta que el próximo paso sea coherente con lo que hoy reconocés como importante."
        ]
      }
    ]
  },
  {
    "number": 6,
    "slug": "del-deseo-a-la-accion",
    "title": "Del deseo a la acción: cómo construir objetivos posibles",
    "introduction": "Desear un cambio es el comienzo, pero no siempre alcanza para sostenerlo. Los objetivos se vuelven posibles cuando traducimos una intención general en acciones específicas, medibles y compatibles con nuestra realidad. Este recurso propone una metodología sencilla para pasar de la motivación inicial a un proceso concreto y sostenible.",
    "image": "/recursos-gratis/deseo-a-la-accion.png",
    "imageAlt": "Planificación visual de objetivos y pequeños pasos",
    "sections": [
      {
        "title": "Transformar una intención en un objetivo claro",
        "paragraphs": [
          "Frases como \"quiero cuidarme más\", \"quiero estudiar\" o \"quiero ordenar mis finanzas\" expresan una dirección, pero no indican qué hacer mañana. Un objetivo útil define una conducta o resultado observable, un plazo razonable y un criterio que permita saber si estamos avanzando.",
          "La claridad no significa rigidez. Podemos comenzar con una formulación provisional y ajustarla a medida que aprendemos. Por ejemplo, \"quiero leer más\" puede convertirse en \"leer veinte minutos, cuatro días por semana, durante el próximo mes\". La segunda versión facilita la acción y la evaluación.",
          "También conviene preguntar por qué ese objetivo importa. Una meta desconectada de un valor profundo suele depender demasiado de la motivación momentánea. Cuando entendemos qué queremos proteger, construir o experimentar a través del objetivo, aumenta la capacidad de sostenerlo cuando aparecen dificultades."
        ]
      },
      {
        "title": "Diseñar pasos suficientemente pequeños",
        "paragraphs": [
          "Los objetivos grandes suelen fracasar cuando el primer paso exige demasiada energía, tiempo o confianza. Dividir la meta reduce fricción. Si queremos desarrollar una habilidad, quizás el primer paso no sea completar un programa completo, sino elegir el material, reservar un horario y realizar una primera sesión breve.",
          "Un buen paso inicial debería poder realizarse incluso en un día imperfecto. Esto no significa apuntar bajo, sino diseñar continuidad. La repetición de acciones pequeñas crea evidencia personal de que el cambio es posible y permite aumentar la dificultad de manera gradual.",
          "Podemos usar la pregunta: \"¿cuál es la versión más pequeña de esta acción que todavía cuenta?\". Cinco minutos de lectura, una llamada, una página escrita o una caminata corta pueden parecer poco, pero funcionan como puertas de entrada a un comportamiento que luego puede expandirse."
        ]
      },
      {
        "title": "Anticipar obstáculos y preparar respuestas",
        "paragraphs": [
          "Planificar no es imaginar que todo saldrá bien. Es prever dificultades probables y decidir cómo responder antes de que aparezcan. Si sabemos que llegamos cansados a determinada hora, quizás convenga mover la actividad. Si una tarea depende de otra persona, podemos definir una alternativa para no detener todo el proceso.",
          "Una herramienta simple es el formato \"si ocurre X, entonces haré Y\". Por ejemplo: \"si no puedo entrenar cuarenta minutos, haré quince\" o \"si pierdo una sesión de estudio, retomo al día siguiente sin compensar con una carga excesiva\". Estas decisiones previas reducen la improvisación bajo presión.",
          "También conviene distinguir obstáculo de abandono. Un día difícil, una semana irregular o un resultado menor al esperado no invalidan el objetivo. La capacidad de retomar es más importante que la perfección. Un sistema sostenible incluye una forma clara de volver después de una interrupción."
        ]
      },
      {
        "title": "Medir progreso y ajustar sin castigarnos",
        "paragraphs": [
          "Lo que no se observa suele diluirse. Llevar un registro simple permite saber qué funciona. No hace falta una aplicación sofisticada: una hoja, un calendario o una nota pueden registrar días de práctica, tareas completadas o avances concretos.",
          "La revisión debería servir para aprender, no para juzgar. Cada semana podemos preguntar qué facilitó el progreso, qué lo dificultó y qué ajuste conviene hacer. A veces la meta era demasiado ambiciosa; otras veces faltaba una señal, un horario o un entorno adecuado.",
          "Como ejercicio final, elegí un deseo actual y escribí: objetivo para 30 días, primer paso, obstáculo más probable, respuesta prevista y forma de registro. Después definí qué harás en las próximas 24 horas. El objetivo empieza a existir cuando deja de ser solo una idea y entra en el calendario."
        ]
      }
    ]
  },
  {
    "number": 7,
    "slug": "patrones-familiares-que-repetimos",
    "title": "Patrones familiares que repetimos sin darnos cuenta",
    "introduction": "Las familias transmiten mucho más que historias y costumbres: también aprendemos formas de comunicarnos, resolver conflictos, expresar afecto, manejar el dinero o relacionarnos con la autoridad. Este recurso invita a observar esos aprendizajes sin culpar a nadie, con el objetivo de distinguir qué queremos conservar y qué necesitamos transformar.",
    "image": "/recursos-gratis/patrones-familiares.png",
    "imageAlt": "Tres generaciones compartiendo un momento familiar",
    "sections": [
      {
        "title": "Aprendemos relaciones antes de poder explicarlas",
        "paragraphs": [
          "Durante la infancia observamos constantemente cómo se vinculan las personas significativas. Incluso sin instrucciones explícitas, aprendemos qué se hace con el enojo, cómo se pide ayuda, qué temas se evitan o quién suele asumir determinadas responsabilidades. Esos aprendizajes pueden convertirse en modelos automáticos para la vida adulta.",
          "Un patrón no es necesariamente negativo. Podemos heredar capacidad de trabajo, solidaridad, humor, cuidado o perseverancia. La mirada consciente incluye reconocer recursos, no solo dificultades. Comprender la historia familiar con matices evita reducirla a una lista de errores.",
          "El problema aparece cuando una respuesta aprendida se sigue aplicando aunque ya no sea adecuada. Callar para evitar conflictos, controlar para sentir seguridad o asumir responsabilidades ajenas pueden haber tenido una función en otro contexto, pero hoy generar desgaste."
        ]
      },
      {
        "title": "Detectar repeticiones sin convertirlas en destino",
        "paragraphs": [
          "Una buena forma de reconocer patrones es observar situaciones que producen una sensación conocida: \"otra vez estoy en lo mismo\". Puede repetirse el tipo de vínculo, la dificultad para poner límites, una forma de discutir o la tendencia a abandonar proyectos en determinado momento.",
          "Después conviene describir la secuencia sin interpretarla demasiado: qué ocurre, qué hago, qué hace la otra persona y cómo termina. Ver la estructura repetida ayuda a identificar el punto donde existe margen de intervención.",
          "Reconocer una repetición no significa que estemos condenados a continuarla. Los patrones aprendidos tienen fuerza porque son familiares, no porque sean inevitables. La conciencia, nuevas experiencias y vínculos diferentes pueden ampliar el repertorio de respuestas disponibles."
        ]
      },
      {
        "title": "Separar comprensión de justificación",
        "paragraphs": [
          "Comprender de dónde viene una conducta puede generar compasión, pero no obliga a aceptarla. Podemos entender que alguien aprendió una determinada forma de reaccionar y, al mismo tiempo, establecer límites. La historia explica parte de una conducta; no elimina la responsabilidad presente.",
          "Lo mismo vale para nosotros. Saber que una respuesta fue aprendida no debería convertirse en excusa para sostenerla. La pregunta útil es: \"ahora que lo veo, ¿qué responsabilidad tengo sobre lo que hago con esto?\". Esa perspectiva combina comprensión con capacidad de cambio.",
          "Evitar la culpabilización también facilita conversaciones más productivas. En lugar de \"en mi familia siempre hicieron todo mal\", podemos formular: \"aprendí a evitar el conflicto y hoy quiero practicar conversaciones más directas\". El foco pasa del juicio al aprendizaje."
        ]
      },
      {
        "title": "Elegir qué conservar y qué transformar",
        "paragraphs": [
          "Toda historia familiar contiene elementos que podemos honrar y otros que necesitamos revisar. Hacer esta distinción permite construir identidad sin sentir que crecer exige rechazar nuestras raíces. Podemos agradecer lo recibido y, al mismo tiempo, tomar decisiones diferentes.",
          "Una práctica útil es completar dos listas: \"esto quiero llevar conmigo\" y \"esto quiero hacer de otra manera\". Después elegimos un solo patrón de la segunda lista y definimos una conducta alternativa observable. Si el patrón es callar, la alternativa puede ser expresar una necesidad con respeto una vez durante la semana.",
          "Los cambios relacionales suelen ser graduales porque modifican sistemas acostumbrados a funcionar de cierta manera. No siempre los demás responderán como esperamos. Lo importante es sostener una conducta más consciente y, cuando el tema sea complejo o doloroso, considerar acompañamiento profesional adecuado."
        ]
      }
    ]
  },
  {
    "number": 8,
    "slug": "aprender-a-escuchar-transforma-vinculos",
    "title": "Aprender a escuchar también transforma los vínculos",
    "introduction": "Escuchar es más que permanecer en silencio mientras otra persona habla. Implica suspender por un momento nuestra respuesta automática, intentar comprender el significado de lo que el otro expresa y verificar si realmente entendimos. Este recurso explora herramientas simples para convertir la escucha en una forma concreta de cuidado y conexión.",
    "image": "/recursos-gratis/aprender-a-escuchar.png",
    "imageAlt": "Dos personas conversando con escucha y empatía",
    "sections": [
      {
        "title": "Escuchar no es preparar la respuesta",
        "paragraphs": [
          "Muchas conversaciones ocurren con dos personas esperando su turno para hablar. Mientras el otro se expresa, pensamos en cómo defendernos, qué consejo dar o qué experiencia propia contar. Esta reacción es humana, pero reduce nuestra capacidad de captar lo que realmente está siendo comunicado.",
          "La escucha comienza al dirigir la atención hacia el otro. Podemos observar sus palabras, tono, pausas y contexto sin asumir que sabemos lo que quiere decir. A veces una persona necesita una solución; otras, ser comprendida. Preguntar antes de aconsejar evita responder a una necesidad que no existe.",
          "Una práctica sencilla consiste en esperar uno o dos segundos antes de responder. Ese pequeño silencio ayuda a procesar lo escuchado y disminuye la tendencia a interrumpir. También comunica que la conversación no es una competencia por ocupar el espacio."
        ]
      },
      {
        "title": "Reflejar y verificar lo que entendimos",
        "paragraphs": [
          "Parafrasear es una herramienta poderosa: resumir con nuestras palabras lo que creemos haber entendido y preguntar si es correcto. Frases como \"si te entendí bien...\" o \"parece que lo que más te preocupó fue...\" reducen malentendidos y permiten que la otra persona corrija nuestra interpretación.",
          "Reflejar no significa estar de acuerdo. Podemos comprender una perspectiva sin compartirla. Esta diferencia es clave en conversaciones difíciles, porque evita pensar que validar la experiencia del otro implica renunciar a nuestra propia posición.",
          "También conviene escuchar emociones y necesidades, no solo hechos. Detrás de una queja puede haber cansancio, miedo, deseo de reconocimiento o necesidad de límites. Preguntar con curiosidad suele ser más útil que inferir rápidamente la intención."
        ]
      },
      {
        "title": "Escuchar cuando existe desacuerdo",
        "paragraphs": [
          "El desacuerdo activa mecanismos defensivos. Cuando sentimos que nuestra posición está amenazada, tendemos a seleccionar solo la información que confirma lo que pensamos. Por eso, escuchar en conflicto requiere una intención deliberada de comprender antes de refutar.",
          "Podemos buscar primero el punto válido de la posición ajena, aunque sea pequeño. Reconocerlo baja la tensión y demuestra que no estamos rechazando a la persona completa por una diferencia. Después podemos expresar nuestra perspectiva usando hechos, necesidades y límites concretos.",
          "Si la activación emocional es demasiado alta, continuar hablando puede empeorar la situación. Pedir una pausa con compromiso de retomar es distinto de abandonar la conversación. Una escucha madura también reconoce cuándo no estamos en condiciones de escuchar bien."
        ]
      },
      {
        "title": "Crear vínculos donde ambas voces tengan lugar",
        "paragraphs": [
          "La buena escucha no debería convertirse en un rol unilateral donde una persona siempre contiene y la otra siempre descarga. Los vínculos saludables necesitan reciprocidad. Escuchar al otro y también expresar lo propio permite construir una relación donde ambas experiencias tienen legitimidad.",
          "Podemos revisar nuestras conversaciones importantes preguntándonos cuánto preguntamos, cuánto asumimos, cuánto interrumpimos y cuánto expresamos con claridad. No se trata de medir cada diálogo, sino de reconocer tendencias que pueden estar afectando la conexión.",
          "Como ejercicio, elegí una conversación próxima y proponete un objetivo concreto: hacer dos preguntas antes de dar una opinión, resumir lo entendido o evitar interrumpir. Después registrá qué cambió en la calidad del intercambio. Escuchar mejor suele transformar no solo lo que entendemos, sino también la forma en que somos escuchados."
        ]
      }
    ]
  },
  {
    "number": 9,
    "slug": "relacion-emociones-y-cuerpo",
    "title": "¿Qué relación existe entre nuestras emociones y el cuerpo?",
    "introduction": "Las emociones también se experimentan corporalmente: respiración, tensión muscular, ritmo cardíaco, postura, energía y otras sensaciones pueden cambiar según el contexto. Este recurso propone desarrollar conciencia sobre esas señales sin atribuir automáticamente enfermedades a causas emocionales. El cuerpo puede aportar información valiosa, pero los síntomas persistentes requieren evaluación profesional cuando corresponde.",
    "image": "/recursos-gratis/emociones-y-cuerpo.png",
    "imageAlt": "Persona conectando con sus sensaciones corporales",
    "sections": [
      {
        "title": "Toda emoción tiene una dimensión corporal",
        "paragraphs": [
          "Cuando sentimos miedo, alegría, vergüenza o enojo no solo aparecen pensamientos. El organismo participa mediante cambios fisiológicos que preparan para responder. Podemos notar aceleración, calor, frío, presión, relajación o necesidad de movimiento. Aprender a registrar estas señales mejora el reconocimiento emocional.",
          "Muchas personas identifican primero una sensación física y recién después la emoción. Un nudo en el estómago puede aparecer antes de que reconozcamos nerviosismo; los hombros tensos pueden señalar estrés acumulado. Observar esa secuencia ayuda a detectar estados internos antes de que alcancen gran intensidad.",
          "No existe un mapa universal donde cada sensación corresponda exactamente a una emoción. El contexto y la historia personal importan. La misma aceleración cardíaca puede aparecer por entusiasmo, miedo, ejercicio o múltiples causas físicas. Por eso conviene observar sin sacar conclusiones apresuradas."
        ]
      },
      {
        "title": "Estrés, activación y recuperación",
        "paragraphs": [
          "Ante una demanda, el organismo activa recursos para responder. Esa activación es normal y puede ser útil. La dificultad aparece cuando el estado de alerta se mantiene durante demasiado tiempo o no alterna con períodos suficientes de recuperación, descanso y seguridad.",
          "Registrar señales tempranas permite intervenir antes. Respiración superficial, irritabilidad, fatiga, tensión mandibular o dificultad para desconectarse pueden ser indicios de que necesitamos revisar ritmos y hábitos. No son diagnósticos por sí mismos, pero pueden funcionar como información para el autocuidado.",
          "Las estrategias de recuperación pueden incluir sueño adecuado, movimiento, pausas, respiración lenta, contacto social y reducción de sobrecarga. Si existe un síntoma nuevo, intenso o persistente, la observación emocional no reemplaza la consulta médica o psicológica correspondiente."
        ]
      },
      {
        "title": "Poner nombre a lo que el cuerpo registra",
        "paragraphs": [
          "La conciencia corporal puede entrenarse con una exploración breve. Cerramos los ojos si resulta cómodo y recorremos mentalmente distintas zonas: rostro, cuello, pecho, abdomen, manos y piernas. En cada una describimos sensaciones sin intentar cambiarlas inmediatamente.",
          "Después podemos preguntar qué emoción podría estar presente y qué contexto la acompaña. La formulación \"podría ser\" es importante porque evita convertir una hipótesis en certeza. El objetivo es ampliar información, no diagnosticar el cuerpo a partir de una sensación.",
          "Nombrar con precisión suele mejorar la regulación. Diferenciar frustración de tristeza, alerta de miedo o cansancio de desmotivación permite elegir respuestas más adecuadas. El cuerpo aporta pistas, y el lenguaje ayuda a organizarlas."
        ]
      },
      {
        "title": "Escuchar el cuerpo con criterio y cuidado",
        "paragraphs": [
          "Escuchar el cuerpo significa atender señales reales sin caer en interpretaciones mágicas o deterministas. Una molestia puede coincidir con un período emocional intenso y aun así tener causas físicas que requieren evaluación. Ambas dimensiones pueden considerarse sin excluirse entre sí.",
          "Una práctica responsable combina autoobservación con hábitos de salud y consulta profesional cuando corresponde. Podemos registrar cuándo aparece una sensación, qué estaba ocurriendo, cuánto dura y qué la modifica. Esa información también puede ser útil para conversar con un profesional.",
          "Como cierre, realizá durante una semana un registro breve de tres momentos al día: sensación corporal predominante, emoción posible y necesidad actual. El objetivo no es encontrar una causa oculta, sino aumentar la capacidad de percibir cómo estamos y responder con mayor cuidado."
        ]
      }
    ]
  },
  {
    "number": 10,
    "slug": "cuerpo-territorio-de-conciencia",
    "title": "El cuerpo como territorio de conciencia",
    "introduction": "Habitamos el cuerpo todo el tiempo, pero gran parte del día podemos vivir desconectados de sus señales. Recuperar conciencia corporal significa registrar postura, respiración, cansancio, energía, tensión y movimiento con curiosidad. Este recurso propone utilizar el cuerpo como una vía de presencia y autoconocimiento, sin reducir toda experiencia física a una explicación emocional.",
    "image": "/recursos-gratis/cuerpo-territorio-conciencia.png",
    "imageAlt": "Persona practicando movimiento y respiración consciente",
    "sections": [
      {
        "title": "Volver al cuerpo para volver al presente",
        "paragraphs": [
          "El cuerpo siempre está ocurriendo en el presente. Mientras la mente puede viajar al pasado o al futuro, las sensaciones corporales ofrecen un punto de contacto con lo que sucede ahora. Notar los pies apoyados, el peso del cuerpo o el ritmo de la respiración puede ser una forma simple de regresar.",
          "Esta atención no requiere relajarnos inmediatamente. Podemos descubrir tensión, cansancio o inquietud. La práctica comienza por reconocer lo que está, no por imponer un estado ideal. A veces la conciencia produce calma; otras veces simplemente aporta información más precisa.",
          "Incorporar pequeños chequeos durante el día ayuda a recuperar esta conexión. Preguntarnos \"¿cómo está mi cuerpo ahora?\" antes de cambiar de actividad puede revelar necesidades básicas que veníamos postergando: agua, movimiento, descanso, alimento o una pausa."
        ]
      },
      {
        "title": "Postura, respiración y estado interno",
        "paragraphs": [
          "La postura y la respiración se modifican con nuestro estado y también pueden influir en cómo lo atravesamos. Bajo presión podemos encogernos, sostener el aire o tensar músculos sin advertirlo. Detectar esos cambios permite experimentar ajustes suaves, sin convertirlos en una obligación de sentirnos bien.",
          "Podemos probar una pausa de un minuto: aflojar hombros, apoyar ambos pies y permitir una exhalación un poco más lenta. Después observamos si algo cambia. El objetivo no es controlar el organismo, sino ofrecer condiciones para recuperar regulación.",
          "También es útil reconocer preferencias personales. Algunas personas se regulan mejor caminando; otras necesitan quietud. Escuchar el cuerpo implica descubrir qué recursos concretos funcionan para nosotros en diferentes contextos, en lugar de seguir fórmulas universales."
        ]
      },
      {
        "title": "El movimiento como forma de información",
        "paragraphs": [
          "Mover el cuerpo no solo sirve para ejercitarlo. Caminar, estirar, bailar o cambiar de posición puede ayudarnos a percibir emociones y necesidades que pasan inadvertidas cuando permanecemos inmóviles durante horas. El movimiento cambia la perspectiva sensorial y puede abrir espacio mental.",
          "Podemos observar qué movimientos aparecen espontáneamente: necesidad de estirarnos, apretar las manos, balancearnos o caminar. No toda señal necesita interpretación psicológica; a veces el cuerpo simplemente pide cambiar de posición. La conciencia consiste en registrar antes de ignorar automáticamente.",
          "Una práctica breve es caminar cinco minutos sin teléfono, prestando atención al contacto de los pies, el balanceo de brazos y los sonidos del entorno. Al finalizar, podemos notar si cambió la calidad de atención, la energía o el estado emocional."
        ]
      },
      {
        "title": "Construir una relación más respetuosa con el cuerpo",
        "paragraphs": [
          "La conciencia corporal también implica revisar cómo hablamos de nuestro cuerpo. Si solo lo observamos para corregirlo, juzgarlo o exigirle rendimiento, la relación puede volverse hostil. Una mirada más respetuosa reconoce función, límites y necesidades, además de apariencia.",
          "Cuidar el cuerpo no significa controlarlo por completo. Enfermedad, cansancio y cambios físicos forman parte de la experiencia humana. Escuchar sus señales con criterio incluye buscar atención profesional ante síntomas persistentes o preocupantes y evitar explicaciones simplistas que responsabilicen a la persona por enfermar.",
          "Como ejercicio final, elegí tres momentos fijos del día para hacer un chequeo de treinta segundos. Registrá postura, respiración, tensión, energía y una necesidad concreta. Con el tiempo, esta práctica puede convertir el cuerpo en un territorio más conocido y menos ignorado dentro de la vida cotidiana."
        ]
      }
    ]
  }
];

/* The public mock library intentionally contains the ten original articles. */
export const resourceArticles = originalResourceArticles;

export function getResourceArticle(slug: string) {
  return resourceArticles.find((resource) => resource.slug === slug);
}

/*
const newArticleBlueprints = [
  {
    number: 11, slug: "como-reconocer-lo-que-estas-sintiendo",
    introduction: "Reconocer una emoción es una habilidad que se aprende. Muchas veces notamos primero tensión, impulso o cansancio y recién después podemos poner en palabras lo que ocurre. Este recurso propone una pausa práctica para observar el cuerpo, nombrar la experiencia y comprender qué necesidad o valor puede estar señalando, sin juzgar ni convertir una emoción en una verdad definitiva.",
    sections: [
      ["Detenerte antes de interpretar", "La primera práctica consiste en hacer una pausa breve antes de buscar explicaciones. Cuando bajamos el ritmo podemos distinguir mejor sensaciones, pensamientos y emociones.", "Observá qué ocurrió justo antes del cambio interno y describí solamente los hechos. Evitar conclusiones apresuradas permite escuchar con mayor precisión.", "Probá completar la frase: ‘En este momento noto…’. Incluí una sensación corporal, un pensamiento y una emoción posible."],
      ["Ampliar el vocabulario emocional", "Decir solamente ‘bien’ o ‘mal’ limita la información disponible. Diferenciar inquietud, frustración, tristeza, alivio o entusiasmo ayuda a elegir una respuesta más adecuada.", "No necesitás encontrar una palabra perfecta. Podés formular una hipótesis y corregirla a medida que observás cómo evoluciona la experiencia.", "Elegí tres palabras emocionales y asignales una intensidad de uno a diez. Esa escala ayuda a registrar cambios sin dramatizar ni minimizar."],
      ["Escuchar el mensaje sin obedecer el impulso", "Las emociones pueden señalar necesidades, límites o valores importantes, pero no determinan automáticamente qué debemos hacer. Sentir enojo no obliga a atacar; sentir miedo no obliga a retirarse.", "Preguntate qué información aporta la emoción y qué acción cuidaría mejor la situación. Esa distancia entre sentir y actuar fortalece la regulación.", "Antes de responder, ensayá una exhalación lenta y nombrá dos alternativas posibles. Elegir conscientemente es distinto de reaccionar por urgencia."],
      ["Construir un registro cotidiano", "La conciencia emocional mejora con observaciones breves y repetidas. Un registro permite descubrir contextos, necesidades y patrones que suelen pasar inadvertidos.", "Anotá situación, emoción, intensidad, sensación corporal y respuesta elegida. No uses el registro para evaluarte, sino para conocerte.", "Revisá la semana buscando repeticiones y recursos que funcionaron. Si una emoción resulta intensa o persistente, considerá buscar acompañamiento profesional."],
    ],
  },
  {
    number: 12, slug: "cinco-preguntas-para-volver-a-vos",
    introduction: "El piloto automático permite resolver muchas tareas, pero también puede alejarnos de nuestras necesidades y prioridades. Estas cinco preguntas ofrecen una pausa sencilla para reconocer cómo estás, qué estás sosteniendo y qué próximo paso resulta coherente con tu momento actual. No buscan respuestas perfectas: abren un espacio de escucha y orientación personal.",
    sections: [
      ["¿Cómo estoy realmente?", "Responder con honestidad requiere ir más allá de la respuesta automática. Observá tu energía, tu cuerpo, tus emociones y el ritmo que venís sosteniendo.", "Podés encontrar estados contradictorios: entusiasmo y cansancio, gratitud y preocupación. Reconocer esa complejidad evita reducir tu experiencia a una sola etiqueta.", "Escribí durante dos minutos sin corregirte. Después subrayá la frase que mejor describe tu presente."],
      ["¿Qué necesito en este momento?", "Una necesidad no siempre indica una acción inmediata, pero aporta dirección. Puede tratarse de descanso, claridad, apoyo, espacio, movimiento o una conversación pendiente.", "Diferenciá necesidad de solución. Necesitar seguridad no significa que exista una garantía total; quizás puedas crear una condición pequeña que aumente estabilidad.", "Elegí una necesidad prioritaria y pensá una forma realista de atenderla durante las próximas veinticuatro horas."],
      ["¿Qué estoy haciendo por costumbre?", "Algunas rutinas siguen activas aunque ya no acompañen el momento actual. Observarlas no exige abandonar todo, sino revisar qué conserva sentido.", "Preguntate qué decisión tomarías si no necesitaras sostener expectativas ajenas. La respuesta puede revelar ajustes pendientes.", "Identificá una acción automática y probá una alternativa pequeña durante una semana. Registrá el efecto antes de decidir si conservarla."],
      ["¿Cuál es mi próximo paso posible?", "Volver a vos también implica traducir conciencia en acción. Un paso posible es específico, pequeño y compatible con los recursos disponibles.", "Evitá convertir la reflexión en una lista imposible. Elegir una prioridad suele ser más transformador que acumular propósitos.", "Completá: ‘Durante los próximos siete días voy a… porque quiero cuidar…’. Revisá luego qué aprendiste, no solo si cumpliste."],
    ],
  },
  {
    number: 13, slug: "limites-sanos-sin-culpa",
    introduction: "Los límites permiten diferenciar responsabilidades, expresar necesidades y cuidar la calidad de los vínculos. Ponerlos puede despertar culpa, especialmente cuando aprendimos a asociar disponibilidad con afecto. Este recurso propone comprender el límite como información clara y respetuosa, no como castigo ni distancia automática.",
    sections: [
      ["Qué es y qué no es un límite", "Un límite comunica qué podemos ofrecer, aceptar o sostener. No controla la conducta de otra persona: aclara nuestra posición y las decisiones que podemos tomar.", "Tampoco es una amenaza. Los límites saludables buscan previsibilidad y cuidado, mientras que el castigo intenta producir miedo o sometimiento.", "Pensá en una situación repetida y escribí qué parte depende de vos. Esa distinción es la base de un límite aplicable."],
      ["Reconocer señales de saturación", "Irritación, agotamiento o resentimiento pueden aparecer cuando aceptamos más de lo que podemos sostener. Son señales para revisar acuerdos, no pruebas de que alguien sea culpable.", "Detectar esas señales temprano permite conversar antes de explotar o alejarnos abruptamente. El cuerpo suele advertir antes que las palabras.", "Registrá tres situaciones recientes en las que dijiste sí queriendo decir no. Identificá qué temor o expectativa influyó."],
      ["Comunicar con claridad y respeto", "Un límite claro utiliza mensajes concretos: qué ocurre, qué necesitás y qué harás. Las explicaciones interminables suelen abrir negociaciones que vuelven confuso el mensaje.", "Podés ser amable sin abandonar tu posición. La otra persona puede sentirse incómoda y aun así el límite seguir siendo válido.", "Ensayá una frase breve: ‘No puedo hacer eso hoy; puedo ofrecerte…’. Practicar reduce la ansiedad de la conversación real."],
      ["Atravesar la culpa y sostener el acuerdo", "La culpa no siempre indica que hicimos algo incorrecto. A veces aparece porque estamos cambiando una forma conocida de relacionarnos.", "Sostener un límite requiere coherencia y revisión. Si no funciona, podemos ajustarlo sin desautorizar la necesidad que lo originó.", "Después de comunicarlo, observá qué emoción aparece y recordá el valor que querés cuidar. Si existe violencia o riesgo, buscá apoyo especializado."],
    ],
  },
  {
    number: 14, slug: "encontrar-sentido-en-momentos-de-cambio",
    introduction: "Los cambios importantes interrumpen referencias conocidas y pueden despertar incertidumbre, entusiasmo, duelo o temor. Encontrar sentido no implica forzar una explicación positiva, sino reconocer valores y decisiones capaces de orientar el tránsito. Este recurso invita a mirar lo que termina, lo que permanece y lo que puede comenzar a construirse.",
    sections: [
      ["Reconocer la transición", "Todo cambio externo necesita una adaptación interna. Incluso una oportunidad deseada puede implicar despedidas, aprendizaje y pérdida de certezas.", "Nombrar la transición permite dejar de exigirnos una normalidad inmediata. Adaptarse es un proceso, no una falla de organización.", "Escribí qué cambió, qué terminó y qué todavía continúa. Ver permanencias ofrece una base para atravesar lo nuevo."],
      ["Distinguir control de influencia", "La incertidumbre aumenta cuando intentamos controlar variables que no dependen de nosotros. Separar control, influencia y aceptación ordena la energía disponible.", "Quizás no puedas decidir el resultado, pero sí cómo prepararte, con quién conversar o qué hábito sostener. La agencia suele aparecer en acciones pequeñas.", "Dividí una hoja en tres columnas y ubicá allí tus preocupaciones. Elegí una acción correspondiente al área de influencia."],
      ["Volver a los valores", "Cuando los planes cambian, los valores pueden mantener dirección. Cuidado, aprendizaje, honestidad o compromiso pueden expresarse de distintas maneras según el contexto.", "Un valor no garantiza comodidad, pero ayuda a decidir qué clase de respuesta queremos construir. También permite revisar opciones sin perder identidad.", "Elegí dos valores para esta etapa y describí una conducta observable que represente cada uno durante la semana."],
      ["Construir una narrativa abierta", "El significado de un cambio se comprende con el tiempo. No es necesario cerrar rápidamente la historia ni convertir la dificultad en una enseñanza obligatoria.", "Podemos sostener una narrativa abierta: reconocer lo vivido, actuar en el presente y permitir que surjan comprensiones nuevas.", "Escribí una carta breve desde el presente hacia tu versión de dentro de seis meses. Incluí qué querés haber cuidado, no solamente qué esperás haber logrado."],
    ],
  },
  {
    number: 15, slug: "pausa-consciente-tres-minutos",
    introduction: "Tres minutos no resuelven todas las demandas del día, pero pueden interrumpir la reacción automática y devolvernos capacidad de elección. Esta pausa consciente combina postura, respiración y observación del estado interno. Puede practicarse en distintos momentos y no exige alcanzar calma perfecta: su objetivo es recuperar presencia.",
    sections: [
      ["Primer minuto: reconocer", "Detené la actividad si el contexto lo permite y apoyá los pies. Preguntate qué pensamientos, emociones y sensaciones están presentes.", "No intentes corregir inmediatamente lo que encontrás. La práctica consiste en reconocer el punto de partida con curiosidad.", "Nombrá en silencio tres elementos: ‘estoy pensando…’, ‘estoy sintiendo…’ y ‘en mi cuerpo noto…’."],
      ["Segundo minuto: respirar", "Llevá la atención al movimiento natural de la respiración. No hace falta tomar aire de manera exagerada ni controlar cada ciclo.", "Permití que la exhalación sea apenas más lenta, manteniendo comodidad. Si aparece distracción, volvé a una sensación concreta del aire.", "Contá cinco respiraciones completas. Si respirar conscientemente genera malestar, elegí como ancla los pies o los sonidos del entorno."],
      ["Tercer minuto: ampliar", "Expandí la atención desde la respiración hacia todo el cuerpo y el espacio alrededor. Observá postura, apoyos y sonidos.", "Preguntate qué necesitás para continuar con mayor cuidado. Tal vez sea agua, movimiento, ordenar una prioridad o pedir ayuda.", "Elegí una intención breve para la actividad siguiente. La pausa termina con una dirección, no con la obligación de sentirte distinto."],
      ["Integrar la pausa al día", "La práctica se vuelve accesible cuando se asocia a momentos reconocibles: antes de una reunión, después de trasladarte o al cambiar de tarea.", "No evalúes su utilidad solamente por el nivel de calma. También puede ayudarte a detectar cansancio, prevenir una reacción o decidir con más claridad.", "Elegí dos momentos fijos durante una semana. Al finalizar, registrá qué notaste y qué ajustes concretos surgieron de esas pausas."],
    ],
  },
  {
    number: 16, slug: "deseo-intencion-y-conciencia",
    introduction: "El deseo moviliza gran parte de nuestras decisiones, pero no siempre observamos la intención que lo acompaña. Este recurso ofrece una aproximación formativa al trabajo interior: reconocer qué buscamos, cómo elegimos y qué efectos producen nuestras acciones. No propone respuestas absolutas ni fórmulas mágicas, sino preguntas para estudiar la experiencia con responsabilidad.",
    sections: [
      ["Observar el deseo", "Desear es parte de la experiencia humana. Podemos buscar seguridad, reconocimiento, conocimiento, conexión o crecimiento, y cada movimiento contiene información.", "La práctica no consiste en juzgar el deseo, sino en reconocerlo con honestidad. Lo que permanece oculto suele conducir la conducta de manera automática.", "Elegí un deseo actual y completá: ‘quiero esto porque imagino que me dará…’. Observá qué necesidad aparece detrás."],
      ["Reconocer la intención", "Dos acciones similares pueden tener intenciones diferentes. Ayudar puede surgir del cuidado, del miedo al rechazo o de la necesidad de controlar.", "La intención tampoco es completamente pura o fija. Podemos descubrir motivos mezclados y elegir cuál queremos fortalecer.", "Antes de una decisión, preguntate qué efecto buscás producir en vos y en otras personas. Esa pausa amplía la conciencia ética."],
      ["Crear un espacio para elegir", "Entre impulso y acción puede construirse un margen de observación. Tradiciones de trabajo interior describen esa pausa como una oportunidad de transformación.", "Postergar una reacción no significa negar el deseo. Permite decidir cómo expresarlo de manera coherente con valores más amplios.", "Cuando aparezca un impulso intenso, probá esperar tres respiraciones y formular dos respuestas posibles. Registrá qué cambia al no actuar inmediatamente."],
      ["Llevar la conciencia a lo cotidiano", "El trabajo interior adquiere sentido cuando se expresa en conversaciones, hábitos y decisiones comunes. La conciencia no necesita quedar separada de la vida práctica.", "Revisar el día permite reconocer momentos de reacción y elección sin convertir la práctica en autoexigencia. La transformación suele ser gradual.", "Al final de la jornada, elegí una decisión y observá deseo, intención, acción y consecuencia. Usá lo aprendido para ensayar una respuesta más consciente mañana."],
    ],
  },
] as const;

const newResourceArticles: ResourceArticle[] = newArticleBlueprints.map((blueprint) => {
  const resource = freeResources.find((item) => item.slug === blueprint.slug)!;
  return { number: blueprint.number, slug: blueprint.slug, title: resource.title, introduction: blueprint.introduction, image: resource.image, imageAlt: resource.imageAlt, sections: blueprint.sections.map(([title, ...paragraphs]) => ({ title, paragraphs: [...paragraphs] })) };
});

export const resourceArticles = [...originalResourceArticles, ...newResourceArticles];

export function getResourceArticle(slug: string) {
  return resourceArticles.find((resource) => resource.slug === slug);
}
import { freeResources } from "./resources-data";
*/
