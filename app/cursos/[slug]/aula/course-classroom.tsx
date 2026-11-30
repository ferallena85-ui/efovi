"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ClassroomModule, CourseClassroomData } from "../../course-classroom-data";

function Progress({ course }: { course: CourseClassroomData }) {
  return <section className="border-b border-violet-100 bg-white px-4 py-7 sm:px-6 lg:px-8" aria-label="Progreso del curso">
    <div className="mx-auto max-w-7xl">
      <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.18em] text-violet-600">Tu progreso</p><h1 className="mt-1 text-2xl font-black text-violet-950 sm:text-3xl">{course.title}</h1></div><p className="shrink-0 text-lg font-black text-violet-800">{course.progress}% completado</p></div>
      <div className="relative mt-7 flex items-center justify-between" aria-label="Cinco módulos completados">
        <div className="absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-violet-200" /><div className="absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-violet-700" />
        {course.modules.map((module) => <span key={module.id} className="relative flex h-9 w-9 items-center justify-center rounded-full bg-violet-700 text-xs font-black text-white shadow-md shadow-violet-950/15 sm:h-11 sm:w-11 sm:text-sm" title={`Módulo ${module.number} completado`}>✓ {module.number}</span>)}
      </div>
      <div className="mt-7 rounded-xl bg-violet-50 p-4 text-sm leading-6 text-violet-950"><p className="font-bold">Para obtener tu certificado deberás completar los cinco módulos y alcanzar al menos un 90% de aprobación en el cuestionario de cada módulo.</p><p className="mt-1 text-xs text-violet-700">Podrás volver a realizar las evaluaciones si no alcanzás el porcentaje requerido.</p></div>
    </div>
  </section>;
}

function ModuleMenu({ modules, activeId, select }: { modules: ClassroomModule[]; activeId: string; select: (id: string) => void }) {
  return <>
    <div className="lg:hidden"><label htmlFor="module-selector" className="mb-2 block text-xs font-black uppercase tracking-[0.14em] text-violet-700">Seleccionar módulo</label><select id="module-selector" value={activeId} onChange={(event) => select(event.target.value)} className="w-full rounded-xl border border-violet-200 bg-white px-4 py-3 font-bold text-violet-950 outline-none focus:border-violet-500">{modules.map((module) => <option key={module.id} value={module.id}>✓ Módulo {module.number} — {module.title}</option>)}</select></div>
    <aside className="hidden lg:block"><div className="sticky top-24 rounded-2xl border border-violet-100 bg-white p-3 shadow-sm shadow-violet-950/5"><p className="px-3 pb-3 pt-2 text-xs font-black uppercase tracking-[0.16em] text-violet-600">Contenido del curso</p>{modules.map((module) => <details key={module.id} open={module.id === activeId} className="group border-t border-violet-100"><summary onClick={(event) => { event.preventDefault(); select(module.id); }} className={`cursor-pointer list-none rounded-xl px-3 py-4 ${module.id === activeId ? "bg-violet-100" : "hover:bg-violet-50"}`}><p className="text-sm font-black text-violet-950">✓ Módulo {module.number}</p><p className="mt-1 text-xs leading-5 text-slate-600">{module.title}</p></summary>{module.id === activeId ? <ul className="space-y-2 px-5 pb-4 text-xs text-slate-500"><li>Video del módulo</li><li>Material de estudio</li><li>Cuestionario</li></ul> : null}</details>)}</div></aside>
  </>;
}

function Video({ module, image }: { module: ClassroomModule; image: string }) {
  return <section className="mt-8" aria-label={`Video del módulo ${module.number}`}><div className="group relative aspect-video overflow-hidden rounded-2xl bg-violet-950 shadow-xl shadow-violet-950/15"><Image src={image} alt="" fill sizes="(max-width: 1023px) 100vw, 70vw" className="object-cover opacity-45" /><div className="absolute inset-0 bg-gradient-to-t from-violet-950/85 via-violet-950/25 to-violet-950/20" /><div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-white"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-2xl text-violet-950 shadow-xl transition group-hover:scale-105" aria-hidden="true">▶</span><p className="mt-5 text-xl font-black sm:text-2xl">Video del Módulo {module.number}</p><p className="mt-2 text-sm text-violet-100">Duración aproximada: {module.videoDuration}</p></div></div></section>;
}

function Material({ module }: { module: ClassroomModule }) {
  return <section className="mt-8 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm shadow-violet-950/5 sm:p-8"><p className="text-xs font-black uppercase tracking-[0.15em] text-violet-600">Material de estudio — Módulo {module.number}</p><div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-sm font-black text-violet-800">PDF</span><div className="flex-1"><h3 className="text-xl font-black text-violet-950">Material complementario</h3><p className="mt-2 text-sm leading-6 text-slate-600">Resumen conceptual, ideas principales y ejercicios correspondientes a este módulo.</p></div><button type="button" aria-disabled="true" className="min-h-11 rounded-full border border-violet-200 px-5 py-3 text-sm font-black text-violet-800">Descargar PDF</button></div></section>;
}

function Quiz({ module }: { module: ClassroomModule }) {
  return <section className="mt-8 rounded-2xl border border-violet-100 bg-violet-50/70 p-6 sm:p-8"><h3 className="text-2xl font-black text-violet-950">Cuestionario del módulo</h3><p className="mt-2 text-sm leading-6 text-slate-600">Poné a prueba lo aprendido antes de continuar.</p><div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-white p-4"><p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">Resultado</p><p className="mt-2 text-3xl font-black text-violet-950">{module.quiz.result}%</p></div><div className="rounded-xl bg-white p-4"><p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">Estado</p><p className="mt-2 text-lg font-black text-emerald-700">✓ Aprobado</p></div><div className="rounded-xl bg-white p-4"><p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">Requisito</p><p className="mt-2 text-lg font-black text-violet-950">{module.quiz.passingScore}%</p></div></div><button type="button" className="mt-6 min-h-11 rounded-full bg-white px-5 py-3 text-sm font-black text-violet-800 shadow-sm">Volver a realizar cuestionario</button></section>;
}

export function CourseClassroom({ course }: { course: CourseClassroomData }) {
  const [activeId, setActiveId] = useState(course.modules[0].id);
  const activeIndex = course.modules.findIndex((module) => module.id === activeId);
  const activeModule = course.modules[activeIndex];
  const next = () => { if (activeIndex < course.modules.length - 1) { setActiveId(course.modules[activeIndex + 1].id); window.scrollTo({ top: 280, behavior: "smooth" }); } };
  return <main className="min-h-screen overflow-x-hidden bg-[#f8f6fb] text-slate-800">
    <Progress course={course} />
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-9 lg:px-8 lg:py-10">
      <ModuleMenu modules={course.modules} activeId={activeId} select={setActiveId} />
      <div className="min-w-0">
        <header><p className="text-xs font-black uppercase tracking-[0.18em] text-violet-600">Módulo {activeModule.number} de {course.modules.length}</p><h2 className="mt-2 text-3xl font-black tracking-tight text-violet-950 sm:text-5xl">{activeModule.title}</h2><p className="mt-6 font-bold text-violet-950">En este módulo vas a trabajar:</p><ul className="mt-4 grid gap-3 sm:grid-cols-2">{activeModule.topics.map((topic) => <li key={topic} className="flex gap-3 rounded-xl bg-white p-4 text-sm leading-6 shadow-sm shadow-violet-950/5"><span className="font-black text-violet-600">✓</span><span>{topic}</span></li>)}</ul></header>
        <Video module={activeModule} image={course.image} /><Material module={activeModule} /><Quiz module={activeModule} />
        <section className="mt-8 flex flex-col gap-5 rounded-2xl bg-violet-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8"><p className="text-xl font-black">✓ Módulo completado</p><button type="button" onClick={next} className="min-h-12 rounded-full bg-white px-7 py-3 text-sm font-black text-violet-950">{activeIndex === course.modules.length - 1 ? "Finalizar curso" : "Continuar al siguiente módulo"}</button></section>
        {course.certificate.unlocked ? <section className="mt-10 rounded-2xl border border-violet-200 bg-[linear-gradient(145deg,#ffffff,#eee0fb)] p-7 text-center shadow-lg shadow-violet-950/8 sm:p-10"><p className="text-4xl" aria-hidden="true">🎓</p><h2 className="mt-4 text-3xl font-black text-violet-950 sm:text-4xl">¡Felicitaciones, {course.certificate.studentName}!</h2><p className="mt-4 text-lg text-slate-600">Completaste satisfactoriamente el curso {course.title}.</p><p className="mt-3 font-black text-violet-800">Tu certificado ya está disponible.</p><Link href={`/cursos/${course.slug}/certificado`} className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-[#5f168f] px-7 py-3 text-sm font-black text-white hover:bg-[#3b0d6b]">Ver mi certificado</Link></section> : null}
      </div>
    </div>
  </main>;
}
