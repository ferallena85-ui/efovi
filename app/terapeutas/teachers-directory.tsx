"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Therapist } from "./therapists-data";

const filters = ["Todos", "Autoconocimiento", "Emociones", "Propósito", "Vínculos", "Liderazgo", "Espiritualidad", "Desarrollo personal", "Psicología", "Terapia cognitiva", "Logoterapia", "Coaching ontológico", "Kabbalah", "Enfoques integrativos"] as const;
const primaryFilters = ["Todos", "Psicología", "Coaching ontológico", "Espiritualidad", "Desarrollo personal"] as const;
type TeacherFilter = (typeof filters)[number];

function TeacherCard({ teacher }: { teacher: Therapist }) {
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-violet-100 bg-white p-1.5 shadow-sm shadow-violet-950/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-950/10 sm:rounded-2xl sm:p-2">
    <div className="relative aspect-square overflow-hidden rounded-lg bg-violet-50 sm:aspect-[4/3] sm:rounded-xl"><Image src={teacher.image} alt={teacher.imageAlt} fill sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 25vw" className="object-cover object-[center_28%] transition duration-500 group-hover:scale-[1.025]" /></div>
    <div className="flex flex-1 flex-col px-2 pb-2 pt-3 sm:px-3 sm:pb-3 sm:pt-4"><h3 className="line-clamp-2 text-sm font-black leading-4 text-violet-950 sm:text-xl sm:leading-tight">{teacher.name}</h3><p className="mt-1 line-clamp-2 text-[0.68rem] font-bold leading-4 text-violet-700 sm:text-sm">{teacher.profession}</p><button type="button" data-profile-slug={teacher.profileSlug} className="mt-4 inline-flex min-h-9 w-full items-center justify-center rounded-lg bg-violet-50 px-2 py-2 text-xs font-black text-violet-800 transition hover:bg-violet-100 sm:mt-5 sm:min-h-11 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm" aria-label={`Ver perfil de ${teacher.name}`}>Ver perfil <span className="ml-1 sm:ml-2" aria-hidden="true">→</span></button></div>
  </article>;
}

export function TeachersDirectory({ teachers }: { teachers: Therapist[] }) {
  const [activeFilter, setActiveFilter] = useState<TeacherFilter>("Todos");
  const [showAllFilters, setShowAllFilters] = useState(false);
  const visibleTeachers = useMemo(() => activeFilter === "Todos" ? teachers : teachers.filter((teacher) => teacher.categories.includes(activeFilter)), [activeFilter, teachers]);
  const compactFilters: TeacherFilter[] = primaryFilters.includes(activeFilter as (typeof primaryFilters)[number]) ? [...primaryFilters] : [...primaryFilters, activeFilter];
  const displayedFilters: readonly TeacherFilter[] = showAllFilters ? filters : compactFilters;
  const filterButton = (filter: TeacherFilter) => <button key={filter} type="button" onClick={() => setActiveFilter(filter)} aria-pressed={activeFilter === filter} className={`min-h-10 shrink-0 rounded-full px-4 py-2 text-xs font-black transition sm:text-sm ${activeFilter === filter ? "bg-[#5f168f] text-white shadow-md shadow-violet-950/15" : "bg-violet-50 text-violet-800 hover:bg-violet-100"}`}>{filter}</button>;

  return <>
    <div className={`teacher-filter-scroll flex gap-2 ${showAllFilters ? "flex-wrap justify-center lg:justify-start" : "overflow-x-auto whitespace-nowrap pb-2"}`} aria-label="Filtrar docentes por área">{displayedFilters.map(filterButton)}<button type="button" onClick={() => setShowAllFilters((current) => !current)} aria-expanded={showAllFilters} className="min-h-10 shrink-0 rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-black text-violet-800 transition hover:bg-violet-50 sm:text-sm">{showAllFilters ? "Ver menos" : "Ver más"}</button></div>
    <p className="mt-5 text-sm font-bold text-slate-500" aria-live="polite">{visibleTeachers.length} {visibleTeachers.length === 1 ? "docente" : "docentes"}</p>
    <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">{visibleTeachers.map((teacher) => <TeacherCard key={teacher.id} teacher={teacher} />)}</div>
  </>;
}
