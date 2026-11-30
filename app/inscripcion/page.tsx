import type { Metadata } from "next";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Membresía EFOVI | Inscripción",
  description: "Contratá la Membresía EFOVI y accedé a cursos, recursos y Parashá.",
};

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ enroll?: string | string[]; contratar?: string | string[] }> }) {
  const params = await searchParams;
  const enrollRaw = params.enroll;
  const contractRaw = params.contratar;
  const enroll = Array.isArray(enrollRaw) ? enrollRaw[0] : enrollRaw;
  const contract = Array.isArray(contractRaw) ? contractRaw[0] : contractRaw;
  return <main className="min-h-screen bg-[#fbf9ff] px-4 py-12 text-violet-950 sm:px-6 sm:py-16"><div className="mx-auto max-w-5xl"><header className="text-center"><p className="text-xs font-black uppercase tracking-[.22em] text-violet-700">Membresía EFOVI</p><h1 className="mt-3 text-4xl font-black sm:text-6xl">Una membresía para todo tu camino</h1><p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">Formación, contenidos y acompañamiento en un único acceso mensual.</p></header><SignupForm enroll={enroll} contract={contract === "1"} /></div></main>;
}
