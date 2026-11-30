import type { Metadata } from "next";
import { HeroCarousel } from "../components/hero-carousel";
import { getEventStatus } from "../lib/event-lifecycle";
import { EventDirectory } from "./event-directory";
import { eventBanners } from "./events-data";

export const metadata: Metadata = {
  title: "Eventos | EFOVI",
  description: "Próximamente, eventos y encuentros destacados de EFOVI.",
};

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const requestedFilter = (await searchParams).filter;
  const initialFilter = requestedFilter === "on-demand" || requestedFilter === "upcoming" ? requestedFilter : "all";
  const sortedEvents = [...eventBanners].sort((a, b) => a.order - b.order);
  const featuredEvents = sortedEvents.filter((event) => getEventStatus(event) !== "on-demand");

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <h1 className="sr-only">Eventos</h1>
      <HeroCarousel
        slides={featuredEvents}
        showActions={false}
        ariaLabel="Próximos eventos destacados"
        mode="banner"
        intervalMs={5000}
      />
      <section
        className="bg-[#fbf9ff] px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
        aria-label="Eventos destacados"
      >
        <div className="mx-auto max-w-7xl">
          <EventDirectory events={sortedEvents} initialFilter={initialFilter} />
        </div>
      </section>
    </main>
  );
}
