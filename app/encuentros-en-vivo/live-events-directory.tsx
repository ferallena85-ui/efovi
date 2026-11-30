"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { canAccessEvent, demoEventViewer, eventStatusLabels, getEventActionLabel, getEventStatus, isRecordingAvailable } from "../lib/event-lifecycle";
import { getLiveEventLifecycle, type LiveEventWithTeacher } from "./live-events-data";

type FilterId = "all" | "upcoming" | "recorded";

const filters: Array<{ id: FilterId; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "upcoming", label: "Próximos" },
  { id: "recorded", label: "Grabados" },
];

const eventThemes = {
  free: {
    card: "border-violet-100 bg-white text-violet-950",
    badge: "bg-violet-100 text-violet-800",
    access: "bg-white/90 text-violet-900",
    button: "bg-violet-100 text-violet-950 hover:bg-violet-800 hover:text-white",
  },
  members: {
    card: "border-violet-200 bg-[#eee2fa] text-violet-950",
    badge: "bg-white/75 text-violet-800",
    access: "bg-[#7b2bab] text-white",
    button: "bg-[#7b2bab] text-white hover:bg-[#5f168f]",
  },
  career: {
    card: "border-violet-700 bg-[linear-gradient(155deg,#68209a,#3b0d6d)] text-white shadow-violet-950/20",
    badge: "bg-white/15 text-white",
    access: "bg-white text-violet-950",
    button: "bg-white text-violet-950 hover:bg-violet-100",
  },
} as const;

function liveEventStatus(event: LiveEventWithTeacher) {
  return getEventStatus(getLiveEventLifecycle(event));
}

function LiveEventCard({ event }: { event: LiveEventWithTeacher }) {
  const theme = eventThemes[event.accessType];
  const status = liveEventStatus(event);
  const actionLabel = status === "on-demand" && (event.recordingProgress ?? 0) > 0
    ? "Continuar viendo"
    : getEventActionLabel(status);
  const includedPlanLabel =
    event.includedPlan === "membership_courses"
      ? "MEMBRESÍA CURSOS"
      : event.includedPlan === "membership_complete"
        ? "MEMBRESÍA COMPLETA"
        : null;
  const mobileIncludedPlanLabel =
    event.includedPlan === "membership_courses"
      ? "Membresía Cursos"
      : event.includedPlan === "membership_complete"
        ? "Membresía Completa"
        : null;

  return (
    <>
      <article
        className={`grid min-h-[15rem] grid-cols-[55%_45%] overflow-hidden rounded-[1.35rem] border shadow-xl shadow-violet-950/8 md:hidden ${theme.card}`}
      >
        <div className="flex min-w-0 flex-col p-3">
          <span className="mb-1 w-fit rounded-full bg-violet-950 px-2 py-1 text-[0.52rem] font-black tracking-[0.1em] text-white">{eventStatusLabels[status]}</span>
          <span
            className={`w-fit max-w-full truncate rounded-full border px-2 py-1 text-[0.56rem] font-black uppercase tracking-[0.06em] ${theme.access}`}
          >
            {event.accessLabel}
          </span>
          <h2 className="mt-2 line-clamp-2 text-sm font-black leading-[1.18] tracking-tight">
            {event.title}
          </h2>
          <p className="mt-1.5 text-[0.64rem] font-bold leading-4 opacity-85">
            {event.date} · {event.time}
          </p>
          <p className="mt-1.5 line-clamp-2 text-[0.62rem] leading-4 opacity-75">
            {event.description}
          </p>
          <div
            className={`mt-3 border-t pt-2.5 ${
              event.accessType === "career"
                ? "border-white/20 text-white"
                : "border-violet-200/80 text-violet-950"
            }`}
          >
            {event.isFree ? (
              <p className="text-sm font-black uppercase tracking-[0.08em] text-[#5f168f]">
                Gratis
              </p>
            ) : (
              <>
                <p className="text-[0.7rem] font-extrabold leading-[1.2]">
                  {mobileIncludedPlanLabel ? `Incluido en ${mobileIncludedPlanLabel}` : "Compra individual"}
                </p>
                <p className="mt-2 text-[0.56rem] font-bold uppercase tracking-[0.1em] opacity-70">
                  No miembros
                </p>
                <p className="mt-0.5 text-lg font-black leading-none tracking-tight">
                  {event.currency} {event.nonMemberPrice}
                </p>
              </>
            )}
          </div>
          {status === "on-demand" ? <p className="mt-2 text-[0.56rem] font-bold text-current/65">Disponible para ver cuando quieras</p> : null}
          <Link
            href={`/encuentros-en-vivo/${event.slug}`}
            data-live-event-id={event.id}
            className={`mt-3 inline-flex min-h-9 w-full items-center justify-center rounded-full px-2.5 py-2 text-xs font-black transition ${theme.button}`}
          >
            {actionLabel}
          </Link>
        </div>
        <div className="relative min-h-[15rem] overflow-hidden">
          <Image
            src={event.image}
            alt={event.teacher.imageAlt}
            fill
            sizes="45vw"
            className="object-cover object-top"
          />
        </div>
      </article>

      <article className={`hidden h-full flex-col overflow-hidden rounded-2xl border shadow-xl shadow-violet-950/8 md:flex ${theme.card}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-violet-100">
        <Image
          src={event.image}
          alt={event.teacher.imageAlt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover object-top"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(35,8,69,0.48))]" />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[0.68rem] font-black tracking-[0.14em] shadow-md ${theme.access}`}>
          {event.accessLabel}
        </span>
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
          <p className="text-sm font-black">{event.date}</p>
          <p className="shrink-0 text-sm font-bold">{event.time}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <span className="mb-4 w-fit rounded-full bg-violet-950 px-3 py-1.5 text-[0.68rem] font-black tracking-[0.12em] text-white">{eventStatusLabels[status]}</span>
        {event.isFree ? (
          <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-black ${theme.badge}`}>
            {event.badge}
          </span>
        ) : null}
        <h2 className={`${event.isFree ? "mt-4" : ""} text-2xl font-black leading-tight tracking-tight`}>
          {event.title}
        </h2>
        <p className="mt-4 text-sm leading-7 opacity-75">{event.description}</p>

        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-current/10 pt-5 text-sm">
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.12em] opacity-55">Docente</dt>
            <dd className="mt-1 font-bold">{event.teacher.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.12em] opacity-55">Duración</dt>
            <dd className="mt-1 font-bold">{event.duration}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs font-bold uppercase tracking-[0.12em] opacity-55">Modalidad</dt>
            <dd className="mt-1 font-bold">{event.modality}</dd>
          </div>
        </dl>

        {!event.isFree && includedPlanLabel ? (
          <div className="mt-6 rounded-2xl border border-current/10 bg-white/10 p-4">
            <p className="text-xs font-black uppercase tracking-[0.14em] opacity-80">
              {includedPlanLabel}
            </p>
            <p className="mt-2 text-sm font-bold leading-6">
              <span aria-hidden="true">✓ </span>
              {event.badge}
            </p>
            <div className="mt-3 border-t border-current/10 pt-3">
              <span className="text-xs font-bold uppercase tracking-[0.1em] opacity-65">
                No miembros
              </span>
              <p className="mt-0.5 text-xl font-black">
                {event.currency} {event.nonMemberPrice}
              </p>
            </div>
          </div>
        ) : null}

        {!event.isFree && !includedPlanLabel ? <div className="mt-6 rounded-2xl border border-current/10 bg-white/10 p-4"><p className="text-xs font-black uppercase tracking-[0.14em] opacity-80">Compra individual</p><p className="mt-2 text-sm font-bold">Acceso adquirido · {event.currency} {event.nonMemberPrice}</p></div> : null}

        {status === "on-demand" ? <p className="mt-4 text-xs font-bold opacity-65">Grabación disponible · {event.recordingDuration}</p> : null}

        <Link
          href={`/encuentros-en-vivo/${event.slug}`}
          data-live-event-id={event.id}
          className={`mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 py-3 text-center text-sm font-black transition ${theme.button}`}
        >
          {actionLabel}
        </Link>
      </div>
      </article>
    </>
  );
}

export function LiveEventsDirectory({
  events,
  initialFilter = "all",
}: {
  events: LiveEventWithTeacher[];
  initialFilter?: FilterId;
}) {
  const [selectedFilter, setSelectedFilter] = useState<FilterId>(initialFilter);

  const visibleEvents = useMemo(() => events.filter((event) => {
    const lifecycle = getLiveEventLifecycle(event);
    const status = getEventStatus(lifecycle);
    const isRecorded = status === "on-demand";
    const canViewRecording = isRecorded && isRecordingAvailable(lifecycle) && canAccessEvent(event.id, lifecycle, demoEventViewer);
    if (selectedFilter === "recorded") return canViewRecording;
    if (selectedFilter === "upcoming") return status === "upcoming" || status === "live";
    return !isRecorded || canViewRecording;
  }), [events, selectedFilter]);

  return (
    <>
      <div className="flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Filtrar encuentros">
        {filters.map((filter) => {
          const isSelected = selectedFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setSelectedFilter(filter.id)}
              aria-pressed={isSelected}
              className={`min-h-10 shrink-0 rounded-full px-4 py-2 text-xs font-black transition md:px-5 md:py-2.5 md:text-sm ${
                isSelected
                  ? "bg-[#5f168f] text-white shadow-lg shadow-violet-950/15"
                  : "border border-violet-100 bg-white text-violet-900 hover:bg-violet-50"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">
        {visibleEvents.map((event) => (
          <LiveEventCard key={event.id} event={event} />
        ))}
      </div>
    </>
  );
}
