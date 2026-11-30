"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type UpcomingEventSlide = {
  id: string;
  kind: "PRESENCIAL" | "ONLINE";
  image: string;
  imageAlt: string;
  title: string;
  date: string;
  time: string;
  meta?: string;
  description: string;
  access?: string;
  href: string;
  action: string;
  visualTheme?: "default" | "coaching";
};

export function UpcomingEventsCarousel({
  slides,
}: {
  slides: UpcomingEventSlide[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const move = (direction: -1 | 1) => {
    setActiveIndex(
      (current) => (current + direction + slides.length) % slides.length,
    );
  };

  if (slides.length === 0) return null;

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="relative min-h-[305px] overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-xl shadow-violet-950/8 sm:min-h-[330px] lg:min-h-[390px]">
        {slides.map((slide, index) => (
          <article
            key={slide.id}
            className={`absolute inset-0 grid grid-cols-[36%_64%] transition-all duration-700 ease-out sm:grid-cols-[40%_60%] ${
              index === activeIndex
                ? "translate-x-0 opacity-100"
                : index < activeIndex
                  ? "pointer-events-none -translate-x-6 opacity-0"
                  : "pointer-events-none translate-x-6 opacity-0"
            }`}
            aria-hidden={index !== activeIndex}
          >
            <div className="relative min-h-[305px] bg-violet-100 sm:min-h-[330px] lg:min-h-[390px]">
              <Image
                src={slide.image}
                alt={slide.imageAlt}
                fill
                sizes="(max-width: 639px) 36vw, 40vw"
                className="object-cover object-center"
              />
            </div>
            <div className={`flex min-w-0 flex-col justify-center p-4 sm:p-8 lg:p-10 ${slide.visualTheme === "coaching" ? "bg-[#e3f2f0]" : "bg-[linear-gradient(145deg,#ffffff,#f4eaff)]"}`}>
              <span className={`w-fit rounded-full px-2.5 py-1 text-[0.58rem] font-black tracking-[0.12em] text-white sm:px-3 sm:py-1.5 sm:text-xs ${slide.visualTheme === "coaching" ? "bg-[#0b6972]" : "bg-[#5f168f]"}`}>
                {slide.kind}
              </span>
              <h3 className={`mt-3 line-clamp-2 text-lg font-black leading-tight sm:text-3xl ${slide.visualTheme === "coaching" ? "text-[#073f46]" : "text-violet-950"}`}>
                {slide.title}
              </h3>
              <p className={`mt-2 text-[0.66rem] font-black leading-4 sm:text-sm sm:leading-6 ${slide.visualTheme === "coaching" ? "text-[#0b6972]" : "text-violet-700"}`}>
                {slide.date} · {slide.time}
              </p>
              {slide.meta ? (
                <p className="mt-1 line-clamp-1 text-[0.64rem] font-semibold text-violet-900/75 sm:text-sm">
                  {slide.meta}
                </p>
              ) : null}
              <p className="mt-3 line-clamp-2 text-[0.66rem] leading-4 text-slate-600 sm:text-sm sm:leading-6">
                {slide.description}
              </p>
              {slide.access ? (
                <p className="mt-2 line-clamp-1 text-[0.64rem] font-bold text-violet-800 sm:text-xs">
                  {slide.access}
                </p>
              ) : null}
              <Link
                href={slide.href}
                className={`mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-full px-3 py-2 text-xs font-black text-white transition sm:w-fit sm:px-5 sm:text-sm ${slide.visualTheme === "coaching" ? "bg-[#0b6972] hover:bg-[#084b52]" : "bg-[#5f168f] hover:bg-[#3b0d6b]"}`}
                tabIndex={index === activeIndex ? 0 : -1}
              >
                {slide.action}
              </Link>
            </div>
          </article>
        ))}
      </div>

      {slides.length > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => move(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-200 bg-white font-black text-violet-800 transition hover:bg-violet-50"
            aria-label="Mostrar evento anterior"
          >
            <span aria-hidden="true">←</span>
          </button>
          <div className="flex gap-2" aria-label="Seleccionar próximo evento">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`h-2.5 rounded-full transition-all ${
                  index === activeIndex
                    ? "w-7 bg-[#5f168f]"
                    : "w-2.5 bg-violet-200 hover:bg-violet-300"
                }`}
                aria-label={`Mostrar ${slide.title}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => move(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-200 bg-white font-black text-violet-800 transition hover:bg-violet-50"
            aria-label="Mostrar evento siguiente"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
