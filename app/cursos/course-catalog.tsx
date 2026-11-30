"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CourseCard } from "./course-card";
import type { Course } from "./courses-data";

type CatalogCourse = Course & { teacher: { name: string }; coverAlt?: string };
export function CourseCatalog({ courses, initialFree = false, initialCategory, settings }: { courses: CatalogCourse[]; initialFree?: boolean; initialCategory?: string; settings?: { eyebrow: string; title: string; intro: string; featured_title: string } }) {
  const categories = ["Todos", ...new Set(courses.flatMap((course) => course.categories))];
  const [active, setActive] = useState(initialCategory && categories.includes(initialCategory) ? initialCategory : "Todos");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const baseCourses = initialFree ? courses.filter((course) => course.accessModes.includes("free")) : courses;
  const visible = active === "Todos" ? baseCourses : baseCourses.filter((course) => course.categories.some((category) => category === active));
  const newCourses = courses.filter((course) => course.featured);
  useEffect(() => {
    if (newCourses.length < 2) return;
    const timer = window.setInterval(
      () => setFeaturedIndex((current) => (current + 1) % newCourses.length),
      2000,
    );
    return () => window.clearInterval(timer);
  }, [newCourses.length]);
  const featuredCourse = newCourses[featuredIndex];

  return <>
    <section className="px-4 pb-10 pt-14 sm:px-6 sm:pb-14 sm:pt-20 lg:px-8"><div className="mx-auto max-w-7xl"><header className="mx-auto max-w-3xl text-center"><p className="text-xs font-black uppercase tracking-[0.24em] text-violet-700 sm:text-sm">{settings?.eyebrow ?? "Encontrá tu próximo paso"}</p><h1 className="mt-3 text-3xl font-black tracking-tight text-violet-950 sm:text-5xl">{settings?.title ?? "Encontrá el curso para tu momento"}</h1><p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">{settings?.intro ?? "Explorá nuestras propuestas de formación y elegí el recorrido que mejor acompañe tu proceso."}</p></header></div></section>
    <section className="px-4 pb-5 sm:px-6 lg:px-8" aria-label="Nuevos cursos destacados"><div className="mx-auto max-w-7xl"><p className="mb-4 text-xs font-black uppercase tracking-[0.24em] text-violet-700 sm:text-sm">Nuevos cursos</p>{featuredCourse ? <div className="relative overflow-hidden rounded-2xl bg-violet-950 shadow-xl shadow-violet-950/15">
      <div className="grid min-h-[390px] md:grid-cols-[52%_48%] md:min-h-[380px]"><Link href={`/cursos/${featuredCourse.slug}`} className="relative aspect-video overflow-hidden bg-violet-50 md:aspect-auto md:min-h-0" aria-label={`Ver ${featuredCourse.title}`}><Image key={featuredCourse.image} src={featuredCourse.image} alt={`Portada de ${featuredCourse.title}`} fill priority sizes="(max-width: 767px) 100vw, 52vw" className="object-contain" /></Link><div className="flex flex-col justify-center bg-[linear-gradient(135deg,#35105f,#6f249e)] p-6 pb-16 text-white sm:p-9 sm:pb-16 lg:p-12"><h2 className="text-2xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">{featuredCourse.title}</h2><p className="mt-4 line-clamp-3 text-sm leading-6 text-violet-100 sm:text-base sm:leading-7">{featuredCourse.text}</p><Link href={`/cursos/${featuredCourse.slug}`} className="mt-6 inline-flex min-h-11 w-fit items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-black text-violet-950 transition hover:bg-violet-100">Ver</Link></div></div>
      <div className="absolute inset-x-0 top-[210px] z-10 flex -translate-y-1/2 items-center justify-between px-3 md:inset-x-auto md:left-[52%] md:top-1/2 md:w-28 md:-translate-x-1/2 md:px-0">
        <button type="button" onClick={() => setFeaturedIndex((featuredIndex - 1 + newCourses.length) % newCourses.length)} aria-label="Curso anterior" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-violet-950/30 text-lg text-white/85 shadow-sm backdrop-blur-sm transition hover:bg-violet-950/50 hover:text-white sm:h-12 sm:w-12">←</button>
        <button type="button" onClick={() => setFeaturedIndex((featuredIndex + 1) % newCourses.length)} aria-label="Curso siguiente" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-violet-950/30 text-lg text-white/85 shadow-sm backdrop-blur-sm transition hover:bg-violet-950/50 hover:text-white sm:h-12 sm:w-12">→</button>
      </div>
    </div> : null}</div></section>
    <section className="px-4 py-10 sm:px-6 sm:py-14 lg:px-8"><div className="mx-auto max-w-7xl"><div className="grid items-start gap-8 lg:grid-cols-[210px_minmax(0,1fr)]"><nav className="min-w-0 lg:sticky lg:top-24" aria-label="Categorías de cursos"><p className="hidden text-xs font-black uppercase tracking-[0.18em] text-violet-600 lg:block">Explorar por tema</p><div className="course-filter-scroll flex gap-2 overflow-x-auto pb-2 lg:mt-4 lg:flex-col lg:overflow-visible lg:pb-0">{categories.map((category) => <button key={category} type="button" onClick={() => setActive(category)} className={`min-h-10 shrink-0 rounded-full px-4 py-2 text-left text-xs font-bold transition lg:w-full lg:text-sm ${active === category ? "bg-[#5f168f] text-white shadow-md shadow-violet-950/15" : "border border-violet-100 bg-white text-violet-800 hover:bg-violet-50"}`}>{category}</button>)}</div></nav><div><p className="mb-5 text-sm font-bold text-slate-500">{visible.length} {visible.length === 1 ? "curso" : "cursos"}</p><div className="grid grid-cols-1 gap-7 sm:gap-9">{visible.map((course) => <CourseCard key={course.id} course={course} />)}</div>{visible.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-slate-600">No hay cursos disponibles en esta categoría por el momento.</p> : null}</div></div></div></section>
  </>;
}
