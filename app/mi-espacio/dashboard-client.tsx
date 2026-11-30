"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { studentSupabase } from "../lib/student-supabase";
import { ProgressBar } from "./progress-bar";
import { StudentAccountGuard } from "./student-account-guard";
import { LogoutButton } from "../components/logout-button";
import { StudentConsultations } from "./student-consultations";

type DashboardCourse = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  cover_url: string;
  cover_alt: string;
  completedModules: number;
  totalModules: number;
  percentage: number;
  completed: boolean;
  lastAccessedAt: string | null;
  certificate_enabled: boolean;
};

type DashboardData = {
  user: { firstName: string; role: string };
  membership: { code: string; label: string; nextPaymentAt?:string|null; price?:number|null; currency?:string };
  progress: { activeCourses: number; completedCourses: number; overallProgress: number };
  continueCourse: DashboardCourse | null;
  courses: DashboardCourse[];
  events: unknown[];
};

type Consultation = { id:string; teacher_id:string; requester_name:string; modality:"virtual"|"presencial"; starts_at:string; ends_at:string; status:string; status_note:string; meeting_url:string|null; meeting_access_enabled:boolean; reschedule_count:number; reschedule:{id:string;requested_starts_at:string;status:string}|null; teacher:{name:string}|{name:string}[]|null };
const primaryButton = "inline-flex min-h-11 items-center justify-center rounded-full bg-[#5f168f] px-5 py-2.5 text-center text-sm font-black text-white shadow-lg shadow-violet-950/15 transition hover:bg-[#430d70]";

function EmptyState({ text, href, label }: { text: string; href: string; label: string }) {
  return <div className="mt-7 rounded-2xl border border-dashed border-violet-200 bg-white p-7 text-center">
    <p className="font-bold text-slate-600">{text}</p>
    <Link href={href} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-violet-100 px-5 py-2 text-sm font-black text-violet-900">{label}</Link>
  </div>;
}

function CourseCard({ course }: { course: DashboardCourse }) {
  return <article className="grid min-h-[215px] grid-cols-[40%_60%] overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm shadow-violet-950/5 sm:grid-cols-[32%_68%]">
    <div className="relative min-h-[215px] bg-violet-100"><Image src={course.cover_url || "/icon.png"} alt={course.cover_alt || `Curso ${course.title}`} fill sizes="(max-width:639px) 40vw, 32vw" className="object-cover" /></div>
    <div className="flex min-w-0 flex-col p-4 sm:p-6">
      <h3 className="line-clamp-2 text-lg font-black leading-tight sm:text-2xl">{course.title}</h3>
      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">{course.short_description}</p>
      <div className="mt-4 flex items-center justify-between gap-3 text-[0.68rem] font-bold text-violet-700 sm:text-sm"><span>{course.completedModules} de {course.totalModules} módulos</span><span>{course.percentage}%</span></div>
      <div className="mt-2"><ProgressBar value={course.percentage} label={`Progreso de ${course.title}`} /></div>
      <div className="mt-5 border-t border-violet-100 pt-4 sm:mt-auto sm:border-t-0 sm:pt-0">
        {course.completed ? <div className={`grid gap-2 sm:w-fit ${course.certificate_enabled!==false?"grid-cols-2 sm:min-w-72":"grid-cols-1"}`}>{course.certificate_enabled!==false?<Link href={`/cursos/${course.slug}/certificado`} className="inline-flex min-h-10 items-center justify-center rounded-full bg-violet-100 px-3 py-2 text-xs font-black text-violet-950">Certificado</Link>:null}<Link href={`/cursos/${course.slug}/aula`} className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#5f168f] px-3 py-2 text-xs font-black text-white">Curso</Link></div> : <Link href={`/cursos/${course.slug}/aula`} className="inline-flex min-h-10 w-full items-center justify-center rounded-full bg-violet-100 px-3 py-2 text-xs font-black text-violet-950 sm:w-fit sm:px-5">{course.percentage ? "Continuar" : "Comenzar"}</Link>}
      </div>
    </div>
  </article>;
}

export function DashboardClient() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [consultations,setConsultations]=useState<Consultation[]>([]),[confirmedMessage,setConfirmedMessage]=useState("");

  useEffect(() => {
    let active = true;
    void studentSupabase().auth.getSession().then(async ({ data: auth }) => {
      const token = auth.session?.access_token;
      if (!token) return;
      const [response,consultationsResponse] = await Promise.all([fetch("/api/student-dashboard", { headers: { authorization: `Bearer ${token}` }, cache: "no-store" }),fetch("/api/consultations",{headers:{authorization:`Bearer ${token}`},cache:"no-store"})]);
      const body = await response.json().catch(() => ({}));
      const consultationBody=await consultationsResponse.json().catch(()=>({}));
      if (!active) return;
      if (!response.ok) setError(body.error ?? "No pudimos cargar Mi espacio.");
      else setData(body);
      if(consultationsResponse.ok){setConsultations(consultationBody.consultations??[]);setConfirmedMessage(consultationBody.confirmedMessage??"")}
    });
    return () => { active = false; };
  }, []);

  return <StudentAccountGuard><main className="min-h-screen overflow-x-hidden bg-[#fbf9ff] text-violet-950">
    <section className="relative isolate overflow-hidden border-b border-violet-200/50 bg-[linear-gradient(135deg,#ffffff_0%,#f0e2ff_58%,#ddc1f5_100%)] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="absolute -left-24 top-0 -z-10 h-72 w-72 rounded-full bg-violet-300/30 blur-3xl" />
      <div className="absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-fuchsia-200/30 blur-3xl" />
      <div className="relative mx-auto max-w-7xl text-center"><div className="mb-5 flex justify-end"><LogoutButton className="min-h-11 rounded-full border border-violet-200 bg-white/80 px-5 py-2 text-sm font-black text-violet-900 shadow-sm transition hover:bg-white disabled:opacity-60" /></div><p className="text-xs font-black uppercase tracking-[0.24em] text-violet-700 sm:text-sm">Mi espacio</p><h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">Mi aprendizaje</h1>{data ? <><p className="mt-6 text-2xl font-black text-violet-900 sm:text-3xl">Hola {data.user.firstName}</p><p className="mt-2 text-lg text-slate-600 sm:text-xl">Continuá tu camino de formación.</p><span className="mt-6 inline-flex rounded-full bg-[#5f168f] px-4 py-2 text-xs font-black text-white shadow-lg shadow-violet-950/15 sm:absolute sm:right-0 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2 sm:text-sm">{data.membership.label}</span></> : <p className="mt-6 font-bold text-violet-700">Cargando tu espacio…</p>}</div>
    </section>

    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      {error ? <p className="rounded-2xl bg-red-50 p-5 font-bold text-red-800">{error}</p> : null}
      {data ? <>
        <section className="rounded-3xl border border-violet-200 bg-white p-6 shadow-sm sm:p-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-black uppercase tracking-[.2em] text-violet-700">MI MEMBRESÍA</p><h2 className="mt-2 text-3xl font-black">{data.membership.label}</h2>{data.membership.code==="efovi"?<p className="mt-2 font-bold text-emerald-700">Activa{data.membership.nextPaymentAt?` · Próxima renovación ${new Date(data.membership.nextPaymentAt).toLocaleDateString("es-AR")}`:""}</p>:<p className="mt-2 text-slate-600">Conocé todos los beneficios de la membresía EFOVI.</p>}</div><Link href="/membresia" className={primaryButton}>{data.membership.code==="efovi"?"Gestionar membresía":"Conocer membresía"}</Link></div></section>
        <section aria-labelledby="general-progress-title"><h2 id="general-progress-title" className="text-3xl font-black tracking-tight sm:text-4xl">Tu progreso</h2><div className="mt-5 grid grid-cols-3 gap-2 sm:gap-5">{[["Cursos activos", data.progress.activeCourses], ["Cursos completados", data.progress.completedCourses], ["Progreso general", `${data.progress.overallProgress}%`]].map(([label, value]) => <article key={label} className="flex min-h-24 flex-col items-center justify-center rounded-xl border border-violet-100 bg-white p-2 text-center shadow-sm shadow-violet-950/5 sm:min-h-32 sm:rounded-2xl sm:p-5"><p className="text-2xl font-black leading-none text-violet-800 sm:text-4xl">{value}</p><p className="mt-2 text-[0.58rem] font-bold leading-tight text-slate-600 sm:text-sm">{label}</p></article>)}</div></section>

        <section aria-labelledby="continue-learning-title"><h2 id="continue-learning-title" className="text-3xl font-black tracking-tight sm:text-4xl">Continuar aprendiendo</h2>{data.continueCourse ? <article className="mt-7 grid overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-xl shadow-violet-950/8 md:grid-cols-[0.9fr_1.1fr]"><div className="relative min-h-64 md:min-h-80"><Image src={data.continueCourse.cover_url || "/icon.png"} alt={data.continueCourse.cover_alt || `Curso ${data.continueCourse.title}`} fill priority sizes="(max-width:767px) 100vw,45vw" className="object-cover" /></div><div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12"><p className="text-xs font-black uppercase tracking-[0.2em] text-violet-600">{data.continueCourse.lastAccessedAt ? "Último curso visto" : "Tu curso más reciente"}</p><h3 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{data.continueCourse.title}</h3><p className="mt-3 leading-6 text-slate-600">{data.continueCourse.short_description}</p><div className="mt-6 flex items-center justify-between gap-4 text-sm font-bold"><span>{data.continueCourse.completedModules} de {data.continueCourse.totalModules} módulos</span><span>{data.continueCourse.percentage}%</span></div><div className="mt-3"><ProgressBar value={data.continueCourse.percentage} label={`Progreso de ${data.continueCourse.title}`} /></div><Link href={`/cursos/${data.continueCourse.slug}/aula`} className={`${primaryButton} mt-7 w-full sm:w-fit`}>Continuar</Link></div></article> : <EmptyState text="Aún no comenzaste ningún curso." href="/cursos" label="Explorar cursos" />}</section>

        <section id="mis-cursos" aria-labelledby="my-courses-title"><h2 id="my-courses-title" className="text-3xl font-black tracking-tight">Mis cursos</h2>{data.courses.length ? <div className="mt-7 space-y-5">{data.courses.map((course) => <CourseCard key={course.id} course={course} />)}</div> : <EmptyState text="Aún no te inscribiste a ningún curso." href="/cursos" label="Explorar cursos" />}</section>

        <section id="mis-consultas" aria-labelledby="my-consultations-title"><h2 id="my-consultations-title" className="text-3xl font-black tracking-tight">Mis consultas</h2><StudentConsultations initialRows={consultations} confirmedMessage={confirmedMessage}/></section>
        <section aria-labelledby="my-events-title"><h2 id="my-events-title" className="text-3xl font-black tracking-tight">Mis eventos y encuentros</h2><EmptyState text="No tenés eventos o encuentros próximos." href="/eventos" label="Explorar eventos" /></section>
      </> : null}
    </div>
  </main></StudentAccountGuard>;
}
