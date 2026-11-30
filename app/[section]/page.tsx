import type { Metadata } from "next";
import { notFound } from "next/navigation";

const sections = {
  carrera: "Carrera",
  cursos: "Cursos",
  terapeutas: "Docentes",
  eventos: "Eventos",
} as const;

type SectionSlug = keyof typeof sections;

function isSectionSlug(section: string): section is SectionSlug {
  return section in sections;
}

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;

  return {
    title: isSectionSlug(section)
      ? `${sections[section]} | EFOVI`
      : "EFOVI",
  };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;

  if (!isSectionSlug(section)) {
    notFound();
  }

  return (
    <main className="flex min-h-screen flex-col bg-[linear-gradient(145deg,#fbf9ff,#f1e7ff_55%,#ffffff)] text-violet-950">
      <section className="flex flex-1 items-center justify-center px-4 py-20 text-center sm:px-6">
        <div className="w-full max-w-3xl rounded-2xl border border-violet-100 bg-white p-8 shadow-2xl shadow-violet-950/10 sm:p-14">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-violet-700">
            EFOVI
          </p>
          <h1 className="mt-4 text-4xl font-black sm:text-6xl">
            {sections[section]}
          </h1>
          <p className="mt-6 text-xl font-semibold text-slate-600">
            En construcción
          </p>
        </div>
      </section>
    </main>
  );
}
