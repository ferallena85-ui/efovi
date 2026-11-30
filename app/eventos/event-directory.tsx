"use client";

import { useMemo, useState } from "react";
import { getEventStatus } from "../lib/event-lifecycle";
import { EventsAccordion } from "./event-feature-banner";
import type { EventBanner } from "./events-data";

type EventFilter = "all" | "upcoming" | "on-demand";

const filters: Array<{ id: EventFilter; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "upcoming", label: "Próximos" },
  { id: "on-demand", label: "Grabaciones" },
];

export function EventDirectory({ events, initialFilter = "all" }: { events: EventBanner[]; initialFilter?: EventFilter }) {
  const [filter, setFilter] = useState<EventFilter>(initialFilter);

  const visibleEvents = useMemo(
    () => events.filter((event) => {
      const status = getEventStatus(event);
      if (filter === "all") return true;
      if (filter === "upcoming") return status === "upcoming" || status === "live";
      return status === "on-demand";
    }),
    [events, filter],
  );

  return (
    <>
      <div className="mb-8 flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Filtrar eventos">
        {filters.map((item) => (
          <button key={item.id} type="button" onClick={() => setFilter(item.id)} aria-pressed={filter === item.id} className={`min-h-10 shrink-0 rounded-full px-4 py-2 text-sm font-black transition ${filter === item.id ? "bg-[#5f168f] text-white shadow-lg shadow-violet-950/15" : "border border-violet-100 bg-white text-violet-900 hover:bg-violet-50"}`}>
            {item.label}
          </button>
        ))}
      </div>
      {visibleEvents.length ? <EventsAccordion events={visibleEvents} /> : <p className="rounded-2xl border border-violet-100 bg-white p-8 text-center text-slate-600">No hay eventos disponibles en esta categoría.</p>}
    </>
  );
}
