"use client";

import type { ReactNode } from "react";
import { useRef } from "react";

export function HorizontalCardCarousel({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.82, 280),
      behavior: "smooth",
    });
  };

  return (
    <div className="relative" aria-label={label}>
      <div
        ref={trackRef}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:-mx-6 sm:gap-5 sm:px-6 lg:-mx-2 lg:px-2 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="mt-4 hidden justify-end gap-2 lg:flex">
        <button
          type="button"
          onClick={() => move(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-200 bg-white text-lg font-black text-violet-800 shadow-sm transition hover:bg-violet-50"
          aria-label={`Ver anteriores en ${label}`}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-200 bg-white text-lg font-black text-violet-800 shadow-sm transition hover:bg-violet-50"
          aria-label={`Ver siguientes en ${label}`}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
