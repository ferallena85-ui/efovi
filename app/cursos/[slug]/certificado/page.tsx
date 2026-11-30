import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourseClassroom } from "../../course-classroom-data";
import { getPublicCourseBySlug } from "../../../lib/supabase-cms";

export const metadata: Metadata = {
  title: "Certificado de Liderazgo Personal | EFOVI",
  description: "Certificado demostrativo de finalización emitido por EFOVI.",
};

export default async function CertificatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cmsCourse = await getPublicCourseBySlug(slug).catch(() => null);
  if (!cmsCourse || cmsCourse.certificate_enabled === false) notFound();
  const course = getCourseClassroom(slug);
  if (!course?.certificate.unlocked) notFound();
  const certificate = course.certificate;

  return <main className="min-h-screen overflow-x-hidden bg-[#eee8f4] px-3 py-8 text-violet-950 sm:px-6 sm:py-12 lg:px-8">
    <div className="mx-auto mb-5 flex max-w-6xl items-center justify-between gap-4">
      <Link href={`/cursos/${course.slug}/aula`} className="text-sm font-black text-violet-800 hover:text-violet-950">← Volver al aula</Link>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-600">Vista demostrativa</p>
    </div>
    <article className="relative mx-auto aspect-[4/3] w-full overflow-hidden border border-violet-200 bg-white p-[3.5%] shadow-2xl shadow-violet-950/15 sm:hidden" aria-label="Certificado de Finalización">
      <div className="pointer-events-none absolute inset-[2%] border border-violet-200" />
      <div className="pointer-events-none absolute -left-[8%] -top-[15%] h-1/2 w-1/2 rounded-full bg-violet-100/70 blur-2xl" />
      <div className="relative flex h-full flex-col text-center">
        <div>
          <p className="text-[3.3vw] font-black leading-none tracking-[0.2em] text-[#5f168f]">EFOVI</p>
          <p className="mt-[1%] text-[1.45vw] font-bold uppercase tracking-[0.12em] text-violet-700">Escuela de Formación para la Vida</p>
          <h1 className="mt-[2.5%] text-[3vw] font-black leading-none">Certificado de Finalización</h1>
          <p className="mt-[2%] text-[1.35vw] uppercase tracking-[0.12em] text-slate-500">Se certifica que</p>
          <p className="mt-[0.5%] text-[5vw] font-black leading-none text-[#5f168f]">{certificate.studentName}</p>
          <p className="mt-[1.5%] text-[1.65vw] text-slate-600">ha completado satisfactoriamente el curso</p>
          <h2 className="mt-[0.5%] text-[3.5vw] font-black leading-none">{certificate.courseTitle}</h2>
          <p className="mt-[1.5%] text-[1.45vw] font-bold text-slate-600">Duración: {certificate.estimatedDuration} · {certificate.completedModules} módulos · {certificate.completionDate}</p>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-[7%]">
          <div><p className="font-serif text-[2.2vw] italic leading-none text-violet-800">Carolina Méndez</p><div className="mx-auto mt-[3%] h-px w-4/5 bg-violet-400" /><p className="mt-[2%] text-[1.45vw] font-black leading-none">{certificate.teacherName}</p><p className="mt-[2%] text-[1.2vw] leading-none text-slate-600">{certificate.teacherProfession} · Docente</p></div>
          <div><p className="font-serif text-[2.2vw] italic leading-none text-violet-800">Dirección Académica</p><div className="mx-auto mt-[3%] h-px w-4/5 bg-violet-400" /><p className="mt-[2%] text-[1.45vw] font-black leading-none">Dirección Académica</p><p className="mt-[2%] text-[1.2vw] leading-none text-slate-600">EFOVI — Escuela de Formación para la Vida</p></div>
        </div>
        <div className="mt-[2.5%] border-t border-violet-100 pt-[1.5%]"><p className="font-mono text-[1.2vw] text-slate-600">Código: {certificate.code}</p><p className="mt-[0.8%] text-[0.95vw] leading-tight text-slate-500">Certificado privado de finalización emitido por EFOVI. No constituye un título oficial ni habilita para el ejercicio de profesiones reguladas.</p></div>
      </div>
    </article>
    <article className="relative mx-auto hidden max-w-6xl overflow-hidden border border-violet-200 bg-white p-5 shadow-2xl shadow-violet-950/15 sm:block sm:p-10 lg:p-16" aria-label="Certificado de Finalización">
      <div className="pointer-events-none absolute inset-3 border border-violet-200 sm:inset-5" />
      <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-violet-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-fuchsia-100/60 blur-3xl" />
      <div className="relative text-center">
        <p className="text-3xl font-black tracking-[0.22em] text-[#5f168f] sm:text-5xl">EFOVI</p>
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.15em] text-violet-700 sm:text-sm">Escuela de Formación para la Vida</p>
        <div className="mx-auto mt-8 h-px w-32 bg-violet-300" />
        <h1 className="mt-8 text-3xl font-black tracking-tight sm:text-5xl">Certificado de Finalización</h1>
        <p className="mt-8 text-sm uppercase tracking-[0.14em] text-slate-500">Se certifica que</p>
        <p className="mt-3 text-4xl font-black text-[#5f168f] sm:text-6xl">{certificate.studentName}</p>
        <p className="mt-6 text-base text-slate-600 sm:text-lg">ha completado satisfactoriamente el curso</p>
        <h2 className="mt-3 text-3xl font-black sm:text-5xl">{certificate.courseTitle}</h2>
        <div className="mx-auto mt-8 flex max-w-2xl flex-col justify-center gap-2 text-sm font-bold text-slate-600 sm:flex-row sm:gap-6"><span>Duración estimada: {certificate.estimatedDuration}</span><span>{certificate.completedModules} módulos completados</span></div>
        <p className="mt-3 text-sm text-slate-500">Fecha de finalización: {certificate.completionDate}</p>
      </div>

      <div className="relative mt-14 grid gap-10 text-center sm:grid-cols-2 sm:gap-16">
        <div><p className="font-serif text-2xl italic text-violet-800">Carolina Méndez</p><div className="mx-auto mt-2 h-px max-w-56 bg-violet-400" /><p className="mt-3 font-black">{certificate.teacherName}</p><p className="mt-1 text-sm text-slate-600">{certificate.teacherProfession}</p><p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-violet-700">Docente del curso</p></div>
        <div><p className="font-serif text-2xl italic text-violet-800">Dirección Académica</p><div className="mx-auto mt-2 h-px max-w-56 bg-violet-400" /><p className="mt-3 font-black">Dirección Académica</p><p className="mt-1 text-sm text-slate-600">EFOVI — Escuela de Formación para la Vida</p></div>
      </div>

      <div className="relative mt-12 flex flex-col items-center justify-between gap-5 border-t border-violet-100 pt-6 sm:flex-row sm:text-left">
        <div><p className="text-xs font-black uppercase tracking-[0.12em] text-violet-700">Código de certificado</p><p className="mt-1 font-mono text-sm text-slate-600">{certificate.code}</p></div>
        <div className="flex h-20 w-20 items-center justify-center border border-dashed border-violet-300 bg-violet-50 text-center text-[0.6rem] font-bold uppercase tracking-[0.1em] text-violet-500">Espacio<br />QR</div>
      </div>
      <p className="relative mt-7 border-t border-violet-100 pt-5 text-center text-[0.68rem] leading-5 text-slate-500">Certificado privado de finalización emitido por EFOVI — Escuela de Formación para la Vida. No constituye un título oficial ni habilita para el ejercicio de profesiones reguladas.</p>
    </article>
  </main>;
}
