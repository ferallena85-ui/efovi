import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getYouTubeEmbedUrl, normalizeCourseDetail, type CourseAccessType } from "../../lib/course-content";
import { getPublicCourseBySlug } from "../../lib/supabase-cms";
import { CourseEnrollmentAction } from "./course-enrollment-action";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

async function loadCourse(slug: string) {
  try { return await getPublicCourseBySlug(slug); } catch { return null; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await loadCourse((await params).slug);
  if (!course) return {};
  const detail = normalizeCourseDetail(course.detail_content);
  return { title: `${course.title} | EFOVI`, description: detail.about || course.short_description };
}

function money(amount: number, currency: string) {
  if (currency === "USD") return `USD ${amount.toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
  return new Intl.NumberFormat("es-AR", { style:"currency", currency:currency||"ARS", maximumFractionDigits:2 }).format(amount);
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const course = await loadCourse(slug);
  if (!course) notFound();
  const detail = normalizeCourseDetail(course.detail_content);
  const teachers = course.teachers ?? [];
  const accessType = (course.access_type || (course.access_modes.includes("free") ? "free" : course.access_modes.includes("included_in_membership") ? "paid_membership" : "paid")) as CourseAccessType;
  const price = Number(course.price_amount ?? course.price_usd ?? 0);
  const currency = course.currency || "USD";
  const isFree = accessType === "free";
  const membership = accessType === "membership" || accessType === "paid_membership";
  const accessLabel = course.access_text || (isFree ? "Gratis" : accessType === "membership" ? "Incluido en membresía EFOVI" : membership ? `${money(price,currency)} o incluido en membresía EFOVI` : money(price,currency));
  const video = getYouTubeEmbedUrl(detail.youtube_url);

  return <main className="min-h-screen overflow-x-hidden bg-white text-slate-800">
    <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#260851,#5f168f_58%,#9a58c9)] px-4 py-14 text-white sm:px-6 sm:py-20 lg:px-8"><div className="absolute -left-20 top-0 -z-10 h-72 w-72 rounded-full bg-fuchsia-300/20 blur-3xl"/><div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]"><div><p className="text-xs font-black uppercase tracking-[.24em] text-violet-100">Curso online · A tu ritmo</p><h1 className="mt-4 text-4xl font-black leading-[1.06] sm:text-6xl lg:text-7xl">{course.title}</h1><p className="mt-5 max-w-2xl text-lg text-violet-100">{course.short_description}</p>{teachers.length>0&&<p className="mt-5 text-lg text-violet-100">Dictado por {teachers.map((teacher,index)=><span key={teacher.id}><Link href={`/docentes/${teacher.slug}`} className="font-black text-white underline-offset-4 hover:underline">{teacher.name}</Link>{index<teachers.length-1?" · ":""}</span>)}</p>}</div><div className="relative aspect-video overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-2xl"><Image src={course.cover_url} alt={course.cover_alt || `Portada de ${course.title}`} fill priority sizes="(max-width:1023px) 100vw,48vw" className="object-contain"/></div></div></section>
    <section className="border-b border-violet-100 bg-[#fbf9ff] px-4 py-8"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{[["Nivel",detail.level],["Duración estimada",detail.duration],["Módulos",String(detail.module_count||detail.modules.length)],["Modalidad",detail.modality],...(course.certificate_enabled!==false?[["Certificado","Incluido"]]:[])].filter(([,value])=>value).map(([label,value])=><div key={label} className="rounded-xl border border-violet-100 bg-white p-4 shadow-sm"><p className="text-[.68rem] font-black uppercase tracking-[.15em] text-violet-600">{label}</p><p className="mt-2 text-sm font-bold text-violet-950">{value}</p></div>)}</div></section>
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <section className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px]"><div><h2 className="text-3xl font-black text-violet-950 sm:text-4xl">Sobre este curso</h2><div className="mt-6 whitespace-pre-line text-lg leading-9 text-slate-600">{detail.about||course.short_description}</div></div><aside className="rounded-2xl border border-violet-100 bg-[#f5edff] p-6 shadow-lg"><p className="text-sm font-semibold text-violet-800">{membership&&"Incluido en membresías EFOVI"}</p><p className="mt-3 text-3xl font-black text-violet-950">{accessLabel}</p></aside></section>
      {video&&<section className="mt-16"><h2 className="text-3xl font-black text-violet-950">Video introductorio</h2><div className="mt-6 aspect-video overflow-hidden rounded-2xl bg-black shadow-xl"><iframe src={video} title={`Video introductorio de ${course.title}`} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div></section>}
      {(detail.learning_outcomes.length>0||detail.skills.length>0)&&<div className="mt-16 grid gap-8 lg:grid-cols-2">{detail.learning_outcomes.length>0&&<section className="rounded-2xl border border-violet-100 p-6 sm:p-8"><h2 className="text-3xl font-black text-violet-950">¿Qué vas a aprender?</h2><ul className="mt-6 space-y-4">{detail.learning_outcomes.map((item,index)=><li key={`${item}-${index}`} className="flex gap-3 leading-7 text-slate-600"><span className="font-black text-violet-700">✓</span>{item}</li>)}</ul></section>}{detail.skills.length>0&&<section className="rounded-2xl border border-violet-100 bg-[#fbf9ff] p-6 sm:p-8"><h2 className="text-3xl font-black text-violet-950">¿Qué vas a desarrollar?</h2><div className="mt-6 grid grid-cols-2 gap-3">{detail.skills.map((item,index)=><div key={`${item}-${index}`} className="rounded-xl bg-white p-4 text-center text-sm font-black text-violet-950 shadow-sm">{item}</div>)}</div></section>}</div>}
      {detail.modules.length>0&&<section className="mt-16"><h2 className="text-3xl font-black text-violet-950 sm:text-4xl">Programa</h2><div className="mt-7 space-y-3">{detail.modules.map((module,index)=><details key={`${module.title}-${index}`} className="group rounded-xl border border-violet-100"><summary className="flex cursor-pointer list-none items-center justify-between px-5 py-5 font-black text-violet-950"><span><span className="mr-3 text-violet-500">{String(index+1).padStart(2,"0")}</span>{module.title}</span><span>▼</span></summary><div className="border-t border-violet-100 px-5 py-5"><p className="text-xs font-black uppercase tracking-[.14em] text-violet-600">Duración aproximada: {module.duration||"A definir"}</p>{module.topics.length>0&&<ol className="mt-4 space-y-3 text-sm text-slate-600">{module.topics.map((topic,topicIndex)=><li key={`${topic}-${topicIndex}`} className="flex gap-3"><b className="text-violet-500">{topicIndex+1}.</b>{topic}</li>)}</ol>}</div></details>)}</div></section>}
      {course.certificate_enabled!==false&&<section className="mt-16 grid overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-xl lg:grid-cols-[.85fr_1.15fr]"><div className="flex min-h-72 items-center justify-center bg-[linear-gradient(145deg,#efe3ff,#d7b6ef)] p-8"><div className="rounded-xl border-4 border-double border-violet-400 bg-white p-7 text-center"><b className="text-violet-950">Certificado de finalización</b></div></div><div className="flex flex-col justify-center p-7 sm:p-10"><h2 className="text-3xl font-black text-violet-950">Certificá tu recorrido</h2><p className="mt-5 text-lg text-slate-600">Al completar el curso recibirás un Certificado de Finalización emitido por EFOVI.</p></div></section>}
      {teachers.length>0&&<section className="mt-16"><h2 className="text-3xl font-black text-violet-950">{teachers.length===1?"Tu docente":"Tus docentes"}</h2><div className="mt-7 grid gap-5 md:grid-cols-2">{teachers.map(teacher=><Link key={teacher.id} href={`/docentes/${teacher.slug}`} className="group flex flex-col items-center gap-6 rounded-2xl border border-violet-100 bg-[#fbf9ff] p-6 text-center transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg sm:flex-row sm:text-left"><div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-full bg-violet-100">{teacher.image_url?<Image src={teacher.image_url} alt={teacher.image_alt||teacher.name} fill sizes="128px" className="object-cover"/>:<span className="flex h-full w-full items-center justify-center text-3xl font-black text-violet-700">{teacher.name.charAt(0)}</span>}</div><div><h3 className="text-2xl font-black text-violet-950 group-hover:text-violet-700">{teacher.name}</h3><p className="mt-2 font-bold text-violet-700">{teacher.profession}</p><p className="mt-1 text-sm text-slate-600">{teacher.specialty}</p><p className="mt-4 line-clamp-4 text-sm leading-6 text-slate-600">{teacher.description}</p><span className="mt-4 inline-flex text-sm font-black text-violet-800">Ver perfil →</span></div></Link>)}</div></section>}
      <section className="mt-16 rounded-2xl bg-[linear-gradient(135deg,#3a0c68,#721fa2)] p-7 text-white sm:p-10"><div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center"><div><h2 className="text-3xl font-black">¿Querés empezar?</h2><p className="mt-4 text-2xl font-black">{accessLabel}</p></div><CourseEnrollmentAction slug={course.slug} isFree={isFree} paidHref={`/checkout/curso/${course.slug}`}/></div></section>
    </div>
  </main>;
}
