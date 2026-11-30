import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Carrera | EFOVI",
  description: "La carrera de EFOVI se encuentra en construcción.",
};

// Conservamos la información de niveles para retomar el desarrollo más adelante.
export const careerLevels = [
  {
    title: "Nivel 1",
    image: "/carrera/nivel-1.jpeg",
    alt: "Docente acompañando una clase de Nivel 1",
  },
  {
    title: "Nivel 2",
    image: "/carrera/nivel-2.jpeg",
    alt: "Docente y alumnos en una formación avanzada de Nivel 2",
  },
];

export default function CareerPage() {
  return (
    <main className="flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-[#fbf9ff] px-4 py-12 text-violet-950 sm:px-6 sm:py-16 lg:px-8">
      <section className="relative isolate w-full max-w-4xl overflow-hidden rounded-[2rem] border border-violet-100 bg-white px-6 py-16 text-center shadow-[0_28px_80px_-52px_rgba(76,29,149,0.45)] sm:px-12 sm:py-20 lg:px-20 lg:py-24">
        <div
          className="pointer-events-none absolute -left-24 -top-24 -z-10 h-64 w-64 rounded-full bg-violet-200/50 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -right-20 -z-10 h-72 w-72 rounded-full bg-[#d9c2ed]/55 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="mx-auto mb-7 h-1 w-14 rounded-full bg-[#7b2bab]"
          aria-hidden="true"
        />
        <p className="text-xs font-black uppercase tracking-[0.22em] text-[#7b2bab] sm:text-sm">
          Carrera EFOVI
        </p>
        <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight text-[#421573] sm:text-5xl lg:text-6xl">
          En construcción
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-violet-950/80 sm:text-lg sm:leading-8">
          Estamos preparando una propuesta de formación integral pensada para
          acompañarte en un recorrido profundo de aprendizaje, crecimiento y
          desarrollo personal.
        </p>
        <p className="mt-5 text-sm font-semibold text-[#7b2bab] sm:text-base">
          Muy pronto vas a poder conocer el programa completo.
        </p>
      </section>
    </main>
  );
}
