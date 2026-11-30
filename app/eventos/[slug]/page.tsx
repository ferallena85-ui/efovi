import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  canAccessEvent,
  demoEventViewer,
  eventStatusLabels,
  getEventActionLabel,
  getEventStatus,
  isRecordingAvailable,
} from "../../lib/event-lifecycle";
import { eventBanners, getEventBySlug } from "../events-data";

export function generateStaticParams() {
  return eventBanners.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const event = getEventBySlug((await params).slug);
  return event ? { title: `${event.title} | EFOVI`, description: event.description } : {};
}

function accessLabel(accessType: (typeof eventBanners)[number]["accessType"]) {
  return {
    free: "Acceso gratuito",
    individual_purchase: "Compra individual",
    membership_courses: "Incluido en Membresía Cursos",
    membership_complete: "Incluido en Membresía Completa",
    career: "Acceso para alumnos de la carrera",
  }[accessType];
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const event = getEventBySlug((await params).slug);
  if (!event) notFound();

  const status = getEventStatus(event);
  const recordingAvailable = isRecordingAvailable(event);
  const hasAccess = canAccessEvent(event.id, event, demoEventViewer);
  const canPlayDemo = status === "on-demand" && recordingAvailable && hasAccess;
  const isCoaching = event.theme === "maraton";

  return (
    <main className={`min-h-screen ${isCoaching ? "bg-[#f1f8f7] text-[#073f46]" : "bg-[#fbf9ff] text-violet-950"}`}>
      <section className="relative isolate min-h-[360px] overflow-hidden sm:min-h-[480px]">
        <Image src={event.image} alt={event.title} fill priority unoptimized sizes="100vw" className="object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-r ${isCoaching ? "from-[#052f35]/95 via-[#075b63]/72 to-[#075b63]/15" : "from-violet-950/95 via-violet-950/70 to-violet-950/20"}`} />
        <div className="relative mx-auto flex min-h-[360px] max-w-7xl items-center px-4 py-12 text-white sm:min-h-[480px] sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-black tracking-[0.14em] ring-1 ring-white/25 ${isCoaching ? "bg-[#0b6972]/80" : "bg-white/15"}`}>{eventStatusLabels[status]}</span>
            <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight sm:text-6xl">{event.title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-violet-50 sm:text-lg">{event.description}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.35fr_0.65fr] lg:px-8">
        <div className="space-y-8">
          {status === "on-demand" ? (
            <section aria-labelledby="recording-title">
              <h2 id="recording-title" className="text-3xl font-black">Grabación del encuentro</h2>
              <div className="relative mt-5 aspect-video overflow-hidden rounded-2xl bg-violet-950 shadow-xl shadow-violet-950/15">
                <Image src={event.cardImage} alt="Vista previa del encuentro" fill unoptimized sizes="(max-width: 1023px) 100vw, 65vw" className="object-cover opacity-45" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                  {canPlayDemo ? <><button type="button" className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl text-violet-950 shadow-xl" aria-label="Reproducir encuentro"><span className="ml-1" aria-hidden="true">▶</span></button><p className="mt-4 font-black">Reproducir encuentro</p><p className="mt-1 text-xs text-violet-100">Demostración preparada para integrar un proveedor de video seguro.</p></> : <><p className="text-xl font-black">Grabación no disponible</p><p className="mt-2 max-w-md text-sm text-violet-100">El acceso venció o tu plan actual no incluye este contenido.</p></>}
                </div>
              </div>
            </section>
          ) : null}

          <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-black">Sobre este encuentro</h2>
            <p className="mt-4 leading-8 text-slate-600">{event.description}</p>
            {event.benefits?.length ? <><h3 className="mt-8 text-xl font-black">Durante el encuentro</h3><ul className="mt-4 grid gap-3 sm:grid-cols-2">{event.benefits.map((benefit) => <li key={benefit} className="rounded-xl bg-violet-50 p-4 font-semibold">✓ {benefit}</li>)}</ul></> : null}
            {event.materials?.length ? <><h3 className="mt-8 text-xl font-black">Material complementario</h3><ul className="mt-3 space-y-2 text-slate-600">{event.materials.map((material) => <li key={material}>• {material}</li>)}</ul></> : null}
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-violet-100 bg-white p-6 shadow-xl shadow-violet-950/8 lg:sticky lg:top-28">
          <dl className="space-y-5 text-sm">
            <div><dt className="font-black uppercase tracking-[0.1em] text-violet-600">Fecha</dt><dd className="mt-1 font-bold">{event.date}</dd></div>
            <div><dt className="font-black uppercase tracking-[0.1em] text-violet-600">Horario</dt><dd className="mt-1 font-bold">{event.time}</dd></div>
            <div><dt className="font-black uppercase tracking-[0.1em] text-violet-600">Docente</dt><dd className="mt-1 font-bold">{event.teacher}</dd></div>
            <div><dt className="font-black uppercase tracking-[0.1em] text-violet-600">Modalidad</dt><dd className="mt-1 font-bold">{event.modality}</dd></div>
            <div><dt className="font-black uppercase tracking-[0.1em] text-violet-600">Duración</dt><dd className="mt-1 font-bold">{status === "on-demand" ? event.recordingDuration ?? event.duration : event.duration}</dd></div>
            <div><dt className="font-black uppercase tracking-[0.1em] text-violet-600">Acceso</dt><dd className="mt-1 font-bold">{accessLabel(event.accessType)}</dd></div>
            {event.individualPrice ? <div><dt className="font-black uppercase tracking-[0.1em] text-violet-600">Precio individual</dt><dd className="mt-1 text-xl font-black">{event.currency} {event.individualPrice}</dd></div> : null}
          </dl>
          <button type="button" disabled={status === "on-demand" && !canPlayDemo} className={`mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 py-3 text-sm font-black text-white transition disabled:cursor-not-allowed disabled:bg-slate-300 ${isCoaching ? "bg-[#0b6972] hover:bg-[#084b52]" : "bg-[#5f168f] hover:bg-[#3b0d6b]"}`}>{status === "on-demand" && !recordingAvailable ? "Grabación no disponible" : getEventActionLabel(status)}</button>
          <Link href="/eventos" className={`mt-4 block text-center text-sm font-black ${isCoaching ? "text-[#0b6972]" : "text-violet-700"}`}>Volver a Eventos</Link>
        </aside>
      </div>
    </main>
  );
}
