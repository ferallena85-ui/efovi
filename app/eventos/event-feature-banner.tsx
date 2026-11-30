"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { eventStatusLabels, getEventActionLabel, getEventStatus, isRecordingAvailable } from "../lib/event-lifecycle";
import type { EventBanner } from "./events-data";

const themeStyles = {
  maraton: {
    container: "border-[#91c9c4] bg-[#dcefed] text-[#073f46]",
    image: "bg-[#c8e4e0]",
    imagePosition: "object-center",
    eyebrow: "text-[#0c6b72]",
    button: "bg-[#0b6972] text-white hover:bg-[#084b52]",
    control: "border-[#0b6972]/30 text-[#0b6972] hover:bg-[#0b6972]/10",
  },
  coaching: {
    container: "border-[#cdb8df] bg-[#eee7f5] text-[#321354]",
    image: "bg-[#ded0eb]",
    imagePosition: "object-center",
    eyebrow: "text-[#683ca6]",
    button: "bg-[#5f168f] text-white hover:bg-[#3b0d6b]",
    control: "border-[#5f168f]/30 text-[#5f168f] hover:bg-[#5f168f]/10",
  },
  pausa: {
    container: "border-[#d8cfb6] bg-[#eee8d8] text-[#3f4635]",
    image: "bg-[#e4dcc8]",
    imagePosition: "object-center",
    eyebrow: "text-[#778063]",
    button: "bg-[#667052] text-white hover:bg-[#4f5940]",
    control: "border-[#667052]/30 text-[#667052] hover:bg-[#667052]/10",
  },
  constelaciones: {
    container: "border-[#e0c9cf] bg-[#f3e5e1] text-[#503445]",
    image: "bg-[#ead8d7]",
    imagePosition: "object-[center_42%]",
    eyebrow: "text-[#8d5b70]",
    button: "bg-[#87566d] text-white hover:bg-[#704258]",
    control: "border-[#87566d]/30 text-[#87566d] hover:bg-[#87566d]/10",
  },
  exito: {
    container: "border-[#c5a76a] bg-[#07353b] text-[#fff8e8]",
    image: "bg-[#052c31]",
    imagePosition: "object-[center_40%]",
    eyebrow: "text-[#d8bb76]",
    button: "bg-[#d0ad62] text-[#07353b] hover:bg-[#e2c780]",
    control: "border-[#d8bb76]/40 text-[#f0d58f] hover:bg-white/10",
  },
} as const;

function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-5 w-5 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function DetailIcon({ type }: { type: "date" | "time" | "location" }) {
  const paths = {
    date: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    time: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[type]}
    </svg>
  );
}

function EventImage({ event, expanded }: { event: EventBanner; expanded: boolean }) {
  const theme = themeStyles[event.theme];

  return (
    <div className={`relative h-full min-h-[13rem] overflow-hidden p-2 transition-[min-height] duration-500 ease-in-out sm:p-3 ${expanded ? "sm:min-h-[17rem]" : "sm:min-h-[14rem]"} ${theme.image}`}>
      <Image
        src={event.cardImage}
        alt={`Presentación visual del evento ${event.title}`}
        fill
        sizes="(max-width: 767px) 40vw, 38vw"
        unoptimized
        className={`object-cover ${theme.imagePosition}`}
      />
    </div>
  );
}

function EventDetails({ event, expanded, onToggle }: { event: EventBanner; expanded: boolean; onToggle: () => void }) {
  const theme = themeStyles[event.theme];
  const regionId = `event-details-${event.slug}`;
  const status = getEventStatus(event);
  const recordingAvailable = isRecordingAvailable(event);

  return (
    <div className="flex h-full min-w-0 flex-col justify-center px-3 py-4 transition-[padding] duration-500 sm:px-6 sm:py-5 lg:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`w-fit rounded-full border border-current/15 bg-white/60 px-2.5 py-1 text-[0.58rem] font-black uppercase tracking-[0.14em] sm:text-xs ${theme.eyebrow}`}>{eventStatusLabels[status]}</span>
        {status === "on-demand" && !recordingAvailable ? <span className="text-[0.58rem] font-bold opacity-70 sm:text-xs">Grabación no disponible</span> : null}
      </div>
      <h2 className="mt-1.5 line-clamp-2 text-base font-black leading-tight tracking-tight sm:text-2xl lg:text-3xl">{event.title}</h2>
      <p className={`mt-2 text-xs leading-5 opacity-85 sm:text-sm sm:leading-6 ${expanded ? "line-clamp-none" : "line-clamp-1 sm:line-clamp-2"}`}>{event.description}</p>

      <dl id={regionId} className="mt-3 grid min-w-0 gap-1 text-[0.64rem] font-semibold sm:gap-1.5 sm:text-xs lg:grid-cols-3">
        <div className="flex min-w-0 items-start gap-1.5"><DetailIcon type="date" /><dt className="sr-only">Fecha</dt><dd>{event.date}</dd></div>
        <div className="flex min-w-0 items-start gap-1.5"><DetailIcon type="time" /><dt className="sr-only">Horario</dt><dd>{event.time}</dd></div>
        <div className="flex min-w-0 items-start gap-1.5"><DetailIcon type="location" /><dt className="sr-only">Lugar</dt><dd>{event.location}</dd></div>
      </dl>

      {status === "on-demand" && event.recordingDuration ? <p className="mt-2 text-[0.64rem] font-bold opacity-75 sm:text-xs">Duración: {event.recordingDuration}</p> : null}

      <div className="mt-4 flex items-center gap-2">
        <Link href={`/eventos/${event.slug}`} data-event-slug={event.slug} className={`inline-flex h-9 min-w-[92px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold leading-none shadow-md shadow-black/10 transition sm:min-w-[108px] sm:px-5 sm:text-sm ${theme.button}`}>{status === "on-demand" && !recordingAvailable ? "Ver detalle" : getEventActionLabel(status)}</Link>
        <button type="button" onClick={onToggle} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${theme.control}`} aria-label={`${expanded ? "Contraer" : "Expandir"} ${event.title}`} aria-expanded={expanded} aria-controls={regionId}>
          <Chevron expanded={expanded} />
        </button>
      </div>
    </div>
  );
}

function EventFeatureBanner({ event, expanded, onToggle }: { event: EventBanner; expanded: boolean; onToggle: () => void }) {
  const theme = themeStyles[event.theme];

  return (
    <article className={`grid grid-cols-[40%_60%] overflow-hidden rounded-2xl border shadow-lg shadow-violet-950/5 transition-all duration-500 ease-in-out sm:grid-cols-[38%_62%] ${expanded ? "min-h-[17rem]" : "min-h-[13rem] sm:min-h-[14rem]"} ${theme.container}`}>
      <div><EventImage event={event} expanded={expanded} /></div>
      <div><EventDetails event={event} expanded={expanded} onToggle={onToggle} /></div>
    </article>
  );
}

export function EventsAccordion({ events }: { events: EventBanner[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-5 sm:space-y-6">
      {events.map((event) => (
        <EventFeatureBanner key={event.id} event={event} expanded={expandedId === event.id} onToggle={() => setExpandedId((current) => (current === event.id ? null : event.id))} />
      ))}
    </div>
  );
}
