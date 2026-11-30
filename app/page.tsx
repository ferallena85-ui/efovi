import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { HeroCarousel, type HeroSlide } from "./components/hero-carousel";
import { HorizontalCardCarousel } from "./components/horizontal-card-carousel";
import {
  UpcomingEventsCarousel,
  type UpcomingEventSlide,
} from "./components/upcoming-events-carousel";
import { getAllCourseDetails } from "./cursos/course-details-data";
import { getLiveEventsWithTeachers } from "./encuentros-en-vivo/live-events-data";
import { eventBanners } from "./eventos/events-data";
import { getEventStatus, isRecordingAvailable } from "./lib/event-lifecycle";
import { freeResources } from "./recursos-gratis/resources-data";
import { therapists } from "./terapeutas/therapists-data";
import { getHomeSections, type HomeSection } from "./lib/site-cms";
import { getPublicCourses, type CmsCourse } from "./lib/supabase-cms";
import { getCmsResources, type CmsResource } from "./lib/resource-cms";

const heroSlides: HeroSlide[] = [
  { image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=85", eyebrow: "Escuela de Formación para la Vida", title: "Escuela de Formación para la Vida", text: "Un espacio para conocerte, crecer y construir una vida con mayor conciencia, sentido y propósito." },
  { image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1800&q=85", eyebrow: "Desarrollo integral", title: "Aprender, crecer y transformar", text: "Un espacio para conocerte, crecer y construir una vida con mayor conciencia, sentido y propósito." },
  { image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1800&q=85", eyebrow: "Comunidad educativa", title: "Una escuela para el desarrollo integral", text: "Un espacio para conocerte, crecer y construir una vida con mayor conciencia, sentido y propósito." },
];

const featuredTeacherIds = ["therapist-001", "therapist-003", "therapist-004", "therapist-008"];
const pageWidth = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const primaryButton = "inline-flex min-h-11 items-center justify-center rounded-full bg-[#5f168f] px-6 py-3 text-sm font-black text-white transition hover:bg-[#3b0d6b]";

function Heading({ title, text, eyebrow }: { title: string; text?: string; eyebrow?: string }) {
  return <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
    {eyebrow ? <p className="mb-3 text-xs font-black uppercase tracking-[0.24em] text-violet-700 sm:text-sm">{eyebrow}</p> : null}
    <h2 className="text-3xl font-black tracking-tight text-violet-950 sm:text-5xl">{title}</h2>
    {text ? <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">{text}</p> : null}
  </div>;
}

function Mission({ section }: { section?: HomeSection }) {
  return <section id="mision" className="scroll-mt-20 bg-white py-16 sm:py-24">
    <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
      <Heading title={section?.title || "Una escuela para comprenderte, crecer y transformar tu manera de vivir"} text={section?.subtitle || undefined} />
      <p className="mx-auto max-w-4xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">EFOVI nace como un espacio de formación integral donde el desarrollo personal, los vínculos, el conocimiento y la espiritualidad se encuentran. Nuestro propósito es acercarte herramientas y experiencias que puedan ayudarte a conocerte mejor, comprender tu realidad y construir una vida con mayor conciencia, sentido y propósito.</p>
      <a href="#mision" className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full border border-violet-200 px-6 py-3 text-sm font-black text-violet-800 transition hover:bg-violet-50">Conocé nuestra misión</a>
    </div>
  </section>;
}

function UpcomingEvents({ section }: { section?: HomeSection }) {
  const slides: UpcomingEventSlide[] = [...eventBanners]
    .sort((a, b) => a.order - b.order)
    .slice(0, 3)
    .map((event) => ({
      id: `home-${event.id}`,
      kind: "PRESENCIAL",
      image: event.cardImage,
      imageAlt: `Fotografía del evento ${event.title}`,
      title: event.title,
      date: event.date,
      time: event.time,
      meta: event.location,
      description: event.description,
      href: "/eventos",
      action: "Ver evento",
      visualTheme: event.theme === "maraton" ? "coaching" : "default",
    }));

  return <section className="bg-[#fbf9ff] py-16 sm:py-24">
    <div className={pageWidth}>
      <Heading title={section?.title || "Próximos eventos"} text={section?.description || "Descubrí las próximas experiencias de EFOVI y elegí cómo querés participar."} eyebrow={section?.subtitle || undefined} />
      <UpcomingEventsCarousel slides={slides} />
    </div>
  </section>;
}

function OnDemandEvents({ section }: { section?: HomeSection }) {
  const events = eventBanners
    .filter((event) => getEventStatus(event) === "on-demand" && isRecordingAvailable(event))
    .slice(0, 4);
  if (!events.length) return null;

  return <section className="bg-white pb-16 sm:pb-24">
    <div className={pageWidth}>
      <Heading title={section?.title || "Mirá encuentros anteriores"} text={section?.description || "Reviví eventos y encuentros de EFOVI cuando quieras."} eyebrow={section?.subtitle || undefined} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <article key={event.id} className="overflow-hidden rounded-2xl border border-violet-100 bg-[#fbf9ff] shadow-sm shadow-violet-950/5">
        <div className="relative aspect-[16/9] bg-violet-100"><Image src={event.cardImage} alt={event.title} fill unoptimized sizes="(max-width: 639px) 100vw, 33vw" className="object-cover" /><span className="absolute left-3 top-3 rounded-full bg-violet-950 px-3 py-1.5 text-[0.65rem] font-black tracking-[0.12em] text-white">GRABADO</span></div>
        <div className="p-5"><h3 className="text-xl font-black leading-tight text-violet-950">{event.title}</h3><p className="mt-2 text-sm font-bold text-violet-700">{event.recordingDuration}</p><p className="mt-3 text-xs font-bold uppercase tracking-[0.08em] text-violet-600">Disponible para ver cuando quieras</p><p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{event.description}</p><Link href={`/eventos/${event.slug}`} className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full bg-[#5f168f] px-5 py-2 text-sm font-black text-white">Ver grabación</Link></div>
      </article>)}</div>
      <div className="mt-8 text-center"><Link href="/eventos?filter=on-demand" className="inline-flex min-h-11 items-center justify-center rounded-full border border-violet-200 px-6 py-3 text-sm font-black text-violet-800 hover:bg-violet-50">Ver todas las grabaciones</Link></div>
    </div>
  </section>;
}

function Career({ section }: { section?: HomeSection }) {
  return <section className="bg-violet-950 py-16 text-white sm:py-24">
    <div className={`${pageWidth} grid items-center gap-9 lg:grid-cols-2`}>
      <div className="relative min-h-[340px] overflow-hidden rounded-2xl sm:min-h-[460px]"><Image src="/carrera/nivel-1.jpeg" alt="Docente acompañando una clase de formación de EFOVI" fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-violet-950/45 to-transparent" /></div>
      <div>
        <p className="text-xs font-black uppercase tracking-[0.24em] text-violet-200 sm:text-sm">{section?.subtitle || "Un camino de formación más profundo"}</p>
        <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">{section?.title || "Formación Integral para la Vida"}</h2>
        <p className="mt-5 font-bold leading-7 text-violet-100">2 años · Modalidad online · Encuentros en vivo · Certificación EFOVI</p>
        <p className="mt-5 max-w-2xl text-base leading-8 text-violet-100/85 sm:text-lg">{section?.description || "La propuesta formativa más profunda de EFOVI: un recorrido para integrar conocimientos, fortalecer la vida interior y aplicar herramientas concretas de transformación personal."}</p>
        <Link href="/carrera" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-black text-violet-950 transition hover:bg-violet-100">Conocer la carrera</Link>
      </div>
    </div>
  </section>;
}

function StartingPoints({ courseImage, section }: { courseImage: string; section?: HomeSection }) {
  const items = [
    { title: "Recursos gratuitos", subtitle: "Descubrí EFOVI", text: "Contenidos breves para explorar nuevas perspectivas sobre vos mismo, tus emociones, tus vínculos y tu vida. Cada semana incorporamos nuevos recursos gratuitos para que siempre tengas algo nuevo por descubrir.", href: "/recursos-gratis", button: "Explorar recursos", image: freeResources[0].image, alt: freeResources[0].imageAlt },
    { title: "Cursos", subtitle: "Aprendé a tu ritmo", text: "Cursos online para profundizar en temáticas específicas junto a nuestros docentes. Periódicamente incorporamos nuevas propuestas para que puedas seguir aprendiendo y ampliando tu recorrido.", href: "/cursos", button: "Ver todos los cursos", image: courseImage, alt: "Clase online de EFOVI" },
    { title: "Carrera", subtitle: "Elegí un recorrido profundo", text: "Una formación integral cuyo temario se revisa y actualiza de manera continua, incorporando nuevas perspectivas, investigaciones y avances relevantes de las disciplinas que forman parte de EFOVI.", href: "/carrera", button: "Conocer la carrera", image: "/carrera/nivel-2.jpeg", alt: "Formación avanzada de EFOVI" },
  ];
  return <section className="bg-[#fbf9ff] py-16 sm:py-24"><div className={pageWidth}>
    <Heading title={section?.title || "Empezá por donde estés"} text={section?.description || "Elegí la forma de acercarte a EFOVI que mejor acompañe tu momento."} eyebrow={section?.subtitle || undefined} />
    <div className="grid gap-6 lg:grid-cols-3">{items.map((item) => <article key={item.title} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm shadow-violet-950/5">
      <div className="relative aspect-[16/10] overflow-hidden bg-violet-100"><Image src={item.image} alt={item.alt} fill sizes="(max-width: 1023px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-[1.025]" /></div>
      <div className="flex flex-1 flex-col p-6"><p className="text-xs font-black uppercase tracking-[0.18em] text-violet-700">{item.subtitle}</p><h3 className="mt-2 text-2xl font-black text-violet-950">{item.title}</h3><p className="mt-3 flex-1 text-sm leading-7 text-slate-600">{item.text}</p><Link href={item.href} className={`${primaryButton} mt-6`}>{item.button}</Link></div>
    </article>)}</div>
  </div></section>;
}

function Price({ course }: { course: CmsCourse }) {
  const amount = Number(course.price_amount ?? course.price_usd ?? 0);
  const currency = course.currency || "USD";
  if (amount === 0 || course.access_type === "free") return <p className="text-lg font-black text-violet-800">$0 · Gratis</p>;
  if (!course.discount_percent) return <p className="text-lg font-black text-violet-900">{currency} {amount}</p>;
  const price = amount * (1 - course.discount_percent / 100);
  return <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-black text-violet-800">{course.discount_percent}% OFF</span><span className="text-sm text-slate-500 line-through">{currency} {amount}</span><span className="text-lg font-black text-violet-900">{currency} {price.toFixed(2).replace(".", ",")}</span></div>;
}

function Courses({ courses, section }: { courses: CmsCourse[]; section?: HomeSection }) {
  return <section className="bg-white py-16 sm:py-24"><div className={pageWidth}>
    <Heading title={section?.title || "Cursos para comenzar"} text={section?.description || "Elegí una temática y empezá tu recorrido."} eyebrow={section?.subtitle || undefined} />
    <HorizontalCardCarousel label="Cursos para comenzar">
      {courses.map((course) => <article key={course.id} className="grid min-h-[235px] w-[88%] shrink-0 snap-start grid-cols-[42%_58%] overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm shadow-violet-950/5 sm:w-[72%] lg:w-[48%]">
        <div className="relative min-h-[235px] bg-violet-100"><Image src={course.cover_url} alt={course.cover_alt || course.title} fill sizes="(max-width: 639px) 38vw, (max-width: 1023px) 30vw, 20vw" className="object-cover" /></div>
        <div className="flex min-w-0 flex-col p-4 sm:p-5"><h3 className="line-clamp-2 text-lg font-black leading-tight text-violet-950 sm:text-2xl">{course.title}</h3><p className="mt-1 text-xs font-bold text-violet-700 sm:text-sm">{Array.isArray(course.teacher) ? course.teacher[0]?.name : course.teacher?.name}</p><p className="mt-4 text-[0.68rem] font-semibold text-violet-700 sm:text-xs">Incluido en membresías</p><div className="mt-1"><Price course={course} /></div><Link href={`/cursos/${course.slug}`} className="mt-auto inline-flex min-h-10 items-center justify-center rounded-full bg-[#5f168f] px-4 py-2 text-xs font-black text-white transition hover:bg-[#3b0d6b] sm:text-sm">Ver más</Link></div>
      </article>)}
    </HorizontalCardCarousel>
    <div className="mt-9 text-center"><Link href="/cursos" className="font-black text-violet-800 hover:text-violet-950">Ver todos los cursos →</Link></div>
  </div></section>;
}

function Resources({ resources, section }: { resources: CmsResource[]; section?: HomeSection }) {
  return <section className="bg-violet-50/60 py-16 sm:py-24"><div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
    <Heading title={section?.title || "Conocé EFOVI de forma gratuita"} text={section?.description || "Pequeños espacios de lectura y reflexión para comenzar hoy mismo."} eyebrow={section?.subtitle || undefined} />
    <HorizontalCardCarousel label="Recursos gratuitos destacados">
      {resources.map((resource, index) => <article key={resource.id} className="grid min-h-[230px] w-[88%] shrink-0 snap-start grid-cols-[42%_58%] overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm shadow-violet-950/5 sm:w-[72%] lg:w-[48%]">
        <div className="relative min-h-[230px] bg-violet-100">{resource.image_url ? <Image src={resource.image_url} alt={resource.image_alt || resource.title} fill sizes="(max-width: 639px) 38vw, (max-width: 1023px) 30vw, 20vw" className="object-cover" /> : null}</div>
        <div className="flex min-w-0 flex-col p-4 sm:p-5"><p className="text-[0.58rem] font-black uppercase tracking-[0.12em] text-violet-700 sm:text-xs">{index === 0 ? "5 min de lectura" : "6 min de lectura"}</p><h3 className="mt-2 line-clamp-3 text-base font-black leading-tight text-violet-950 sm:text-xl">{resource.title}</h3><p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">{resource.description}</p><Link href={`/recursos-gratis/${resource.slug}`} className="mt-auto inline-flex min-h-10 items-center justify-center rounded-full border border-violet-200 px-3 py-2 text-xs font-black text-violet-800 hover:bg-violet-50 sm:text-sm">Leer recurso</Link></div>
      </article>)}
    </HorizontalCardCarousel>
    <div className="mt-9 text-center"><Link href="/recursos-gratis" className="font-black text-violet-800 hover:text-violet-950">Ver todos los recursos gratuitos →</Link></div>
  </div></section>;
}

export function LiveEventLegacy() {
  const event = getLiveEventsWithTeachers()[0];
  return <section className="bg-white py-16 sm:py-24"><div className={pageWidth}>
    <Heading title="Encontrémonos en vivo" />
    <article className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#7622a6,#3b0d6b)] text-white shadow-xl shadow-violet-950/15 md:grid-cols-[0.85fr_1.15fr]">
      <div className="relative min-h-[320px] bg-violet-900 md:min-h-[440px]"><Image src={event.image} alt={event.teacher.imageAlt} fill sizes="(max-width: 767px) 100vw, 42vw" className="object-cover object-top" /><span className="absolute left-5 top-5 rounded-full bg-white px-3 py-1.5 text-xs font-black tracking-[0.14em] text-violet-950">{event.accessLabel}</span></div>
      <div className="flex flex-col justify-center p-7 sm:p-10"><p className="text-sm font-black uppercase tracking-[0.16em] text-violet-200">{event.date} · {event.time}</p><h3 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">{event.title}</h3>
        <dl className="mt-6 grid gap-3 text-sm text-violet-100 sm:grid-cols-2"><div><dt className="font-black text-white">Docente</dt><dd>{event.teacher.name}</dd></div><div><dt className="font-black text-white">Modalidad</dt><dd>{event.modality}</dd></div><div><dt className="font-black text-white">Acceso</dt><dd>{event.badge}</dd></div>{!event.isFree ? <div><dt className="font-black text-white">No miembros</dt><dd>{event.currency} {event.nonMemberPrice}</dd></div> : null}</dl>
        <Link href="/encuentros-en-vivo" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-black text-violet-950 hover:bg-violet-100 sm:w-fit">Quiero participar</Link>
      </div>
    </article>
    <div className="mt-8 text-center"><Link href="/encuentros-en-vivo" className="font-black text-violet-800 hover:text-violet-950">Ver todos los encuentros →</Link></div>
  </div></section>;
}

function LiveEvent({ section }: { section?: HomeSection }) {
  const events = getLiveEventsWithTeachers().slice(0, 3);
  return <section className="bg-white py-16 sm:py-24"><div className={pageWidth}>
    <Heading title={section?.title || "Encontrémonos en vivo"} text={section?.description || undefined} eyebrow={section?.subtitle || undefined} />
    <HorizontalCardCarousel label="Próximos encuentros en vivo">
      {events.map((event) => <article key={event.id} className={`grid min-h-[245px] w-[88%] shrink-0 snap-start grid-cols-[58%_42%] overflow-hidden rounded-2xl border shadow-sm shadow-violet-950/8 sm:w-[72%] lg:w-[48%] ${event.accessType === "career" ? "border-violet-700 bg-violet-950 text-white" : event.accessType === "members" ? "border-violet-200 bg-[#eee2fa] text-violet-950" : "border-violet-100 bg-white text-violet-950"}`}>
        <div className="flex min-w-0 flex-col p-4 sm:p-5"><span className="w-fit rounded-full bg-violet-100 px-2 py-1 text-[0.56rem] font-black uppercase tracking-[0.08em] text-violet-800">{event.accessLabel}</span><h3 className="mt-2 line-clamp-2 text-base font-black leading-tight sm:text-xl">{event.title}</h3><p className="mt-2 text-[0.64rem] font-bold sm:text-xs">{event.date} · {event.time}</p><p className="mt-2 line-clamp-1 text-[0.64rem] opacity-75 sm:text-xs">{event.teacher.name} · {event.modality}</p><div className="mt-3 text-xs font-bold">{event.isFree ? <p>Gratis</p> : <><p>{event.badge}</p><p className="mt-1 font-black">No miembros: {event.currency} {event.nonMemberPrice}</p></>}</div><Link href="/encuentros-en-vivo" className="mt-auto inline-flex min-h-10 items-center justify-center rounded-full bg-[#5f168f] px-3 py-2 text-xs font-black text-white transition hover:bg-[#3b0d6b]">Ver más</Link></div>
        <div className="relative min-h-[245px] bg-violet-100"><Image src={event.image} alt={event.teacher.imageAlt} fill sizes="(max-width: 639px) 38vw, (max-width: 1023px) 30vw, 20vw" className="object-cover object-top" /></div>
      </article>)}
    </HorizontalCardCarousel>
    <div className="mt-8 text-center"><Link href="/encuentros-en-vivo" className="font-black text-violet-800 hover:text-violet-950">Ver todos los encuentros →</Link></div>
  </div></section>;
}

export function Teachers() {
  const selected = featuredTeacherIds.map((id) => therapists.find((teacher) => teacher.id === id)).filter((teacher): teacher is (typeof therapists)[number] => Boolean(teacher));
  return <section className="bg-[#fbf9ff] py-16 sm:py-24"><div className={pageWidth}>
    <Heading title="Nuestros docentes" text="Profesionales y docentes de distintas disciplinas reunidos por una misma mirada: comprender al ser humano de manera integral." />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">{selected.map((teacher) => <article key={teacher.id} className="overflow-hidden rounded-2xl border border-violet-100 bg-white text-center shadow-sm shadow-violet-950/5"><div className="relative aspect-square bg-violet-100"><Image src={teacher.image} alt={teacher.imageAlt} fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover object-[center_28%]" /></div><div className="p-4 sm:p-5"><h3 className="text-lg font-black leading-tight text-violet-950 sm:text-xl">{teacher.name}</h3><p className="mt-2 text-sm leading-6 text-violet-700">{teacher.specialty}</p></div></article>)}</div>
    <div className="mt-9 text-center"><Link href="/terapeutas" className={primaryButton}>Conocer a nuestros docentes</Link></div>
  </div></section>;
}

function LegacyMemberships({ section }: { section?: HomeSection }) {
  const plans = [
    { title: "Plan Gratis", text: "Recursos y contenidos gratuitos.", extra: "Cursos individuales disponibles para compra.", price: null, featured: false },
    { title: "Membresía Cursos", text: "Todos los cursos + encuentros exclusivos para miembros.", extra: null, price: "$20.000 por mes", featured: false },
    { title: "Membresía Completa", text: "Cursos + encuentros + acceso a la carrera.", extra: null, price: "$35.000 por mes", featured: true },
  ];
  return <section className="bg-white py-16 sm:py-24"><div className={pageWidth}>
    <Heading title={section?.title || "Una plataforma, diferentes formas de aprender"} text={section?.description || "Accedé gratis, comprá solamente los cursos que te interesan o formá parte de EFOVI con una membresía."} eyebrow={section?.subtitle || undefined} />
    <div className="grid gap-5 md:grid-cols-3">{plans.map((plan) => <article key={plan.title} className={`rounded-2xl border p-6 text-center shadow-sm ${plan.featured ? "border-violet-700 bg-[linear-gradient(145deg,#7622a6,#3b0d6b)] text-white shadow-violet-950/15" : "border-violet-100 bg-[#fbf9ff] text-violet-950 shadow-violet-950/5"}`}><h3 className="text-xl font-black">{plan.title}</h3><p className={`mt-4 text-sm leading-7 ${plan.featured ? "text-violet-100" : "text-slate-600"}`}>{plan.text}</p>{plan.extra ? <p className="mt-2 text-sm leading-7 text-slate-600">{plan.extra}</p> : null}{plan.price ? <p className="mt-5 text-2xl font-black">{plan.price}</p> : null}</article>)}</div>
    <div className="mt-9 text-center"><Link href="/inscripcion" className="inline-flex min-h-12 items-center justify-center rounded-full border border-violet-200 px-7 py-3 text-sm font-black text-violet-800 hover:bg-violet-50">Comparar planes</Link></div>
  </div></section>;
}

function Memberships({ section }: { section?: HomeSection }) {
  return <section className="bg-white py-16 sm:py-24"><div className={pageWidth}><Heading title={section?.title || "Una membresía para todo tu camino"} text={section?.description || "Accedé a todos los cursos publicados, contenidos exclusivos y un 25% de descuento en consultas profesionales."} eyebrow={section?.subtitle || "MEMBRESÍA EFOVI"}/><article className="mx-auto max-w-2xl rounded-3xl border border-violet-700 bg-[linear-gradient(145deg,#7622a6,#3b0d6b)] p-8 text-center text-white shadow-xl shadow-violet-950/15"><h3 className="text-3xl font-black">Membresía EFOVI</h3><p className="mt-5 text-4xl font-black">$20.000 <span className="text-lg">/ mes</span></p><p className="mx-auto mt-5 max-w-xl leading-7 text-violet-100">Cursos, Recursos, Parashá, aula y seguimiento. Las consultas profesionales tienen un 25% de descuento y no están incluidas gratuitamente.</p><Link href="/membresia" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-8 py-3 font-black text-violet-950">Conocer la membresía</Link></article></div></section>;
}

function FinalCta({ section }: { section?: HomeSection }) {
  return <section className="bg-[linear-gradient(135deg,#180832,#5f168f_58%,#2b0c58)] py-16 text-white sm:py-24"><div className="mx-auto flex max-w-5xl flex-col items-center px-4 text-center sm:px-6 lg:px-8"><p className="text-xs font-black uppercase tracking-[0.24em] text-violet-100 sm:text-sm">{section?.subtitle || "Escuela de Formación para la Vida"}</p><h2 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">{section?.title || "Comenzá hoy tu camino de formación"}</h2><p className="mt-5 max-w-2xl text-base leading-8 text-violet-100 sm:text-lg">{section?.description || "Elegí por dónde empezar y construí tu propio recorrido dentro de EFOVI."}</p><Link href="/inscripcion" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-8 py-4 text-sm font-black text-violet-950 shadow-xl shadow-violet-950/20 hover:bg-violet-100">Inscribite ahora</Link></div></section>;
}

function Footer({ section }: { section?: HomeSection }) {
  return <footer className="bg-slate-950 py-12 text-white"><div className={`${pageWidth} flex items-center justify-center gap-5 sm:gap-9`}><Link href="/" aria-label="Inicio EFOVI" className="shrink-0"><Image src="/efovi-logo-oficial.jpeg" alt="EFOVI - Escuela de Formación para la Vida" width={500} height={200} className="h-auto w-32 rounded-sm object-contain sm:w-44" /></Link><p className="max-w-md text-sm leading-7 text-slate-300 sm:text-base">{section?.description || section?.title || "Formando personas para una vida con propósito."}</p></div></footer>;
}

function selectHomeItems<T extends { id: string; show_on_home?: boolean; home_sort_order?: number }>(items: T[], section?: HomeSection) {
  const ordered = [...items].sort((a, b) => (a.home_sort_order || 0) - (b.home_sort_order || 0));
  const selected = section?.selection_mode === "manual"
    ? section.selected_ids.map((id) => ordered.find((item) => item.id === id)).filter((item): item is T => Boolean(item))
    : ordered.filter((item) => item.show_on_home);
  return selected.slice(0, section?.max_items || 3);
}

export default async function Home() {
  await connection();
  const details = getAllCourseDetails();
  const [sections, publicCourses, publicResources] = await Promise.all([
    getHomeSections(),
    getPublicCourses().catch(() => [] as CmsCourse[]),
    getCmsResources(false).catch(() => [] as CmsResource[]),
  ]);
  const visible = sections.filter((section) => section.visible).sort((a, b) => a.sort_order - b.sort_order);
  const byKey = new Map(sections.map((section) => [section.section_key, section]));
  const courses = selectHomeItems(publicCourses, byKey.get("courses"));
  const resources = selectHomeItems(publicResources, byKey.get("resources"));

  return <main className="min-h-screen overflow-x-hidden bg-white text-slate-950">
    {visible.map((section) => {
      switch (section.section_key) {
        case "hero": {
          const slides = heroSlides.map((slide, index) => index === 0 ? { ...slide, eyebrow: section.subtitle || slide.eyebrow, title: section.title || slide.title, text: section.description || slide.text } : slide);
          return <HeroCarousel key={section.id} slides={slides} ariaLabel="Presentación de EFOVI" showActions={false} />;
        }
        case "mission": return <Mission key={section.id} section={section} />;
        case "upcoming-events": return <UpcomingEvents key={section.id} section={section} />;
        case "recordings": return <OnDemandEvents key={section.id} section={section} />;
        case "career": return <Career key={section.id} section={section} />;
        case "starting-points": return <StartingPoints key={section.id} section={section} courseImage={publicCourses[0]?.cover_url || details[0].image} />;
        case "courses": return courses.length ? <Courses key={section.id} section={section} courses={courses} /> : null;
        case "resources": return resources.length ? <Resources key={section.id} section={section} resources={resources} /> : null;
        case "live-events": return null;
        case "memberships": return <Memberships key={section.id} section={section} />;
        case "final-cta": return <FinalCta key={section.id} section={section} />;
        case "footer": return <Footer key={section.id} section={section} />;
        default: return null;
      }
    })}
  </main>;
}
