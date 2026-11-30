"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type HeroSlide = {
  id?: string;
  image: string;
  title: string;
  eyebrow?: string;
  text?: string;
  description?: string;
  bannerCopy?: boolean;
};

type HeroCarouselProps = {
  slides: HeroSlide[];
  showActions?: boolean;
  ariaLabel?: string;
  mode?: "hero" | "banner";
  intervalMs?: number;
};

function BannerCarousel({
  slides,
  ariaLabel,
  intervalMs,
}: {
  slides: HeroSlide[];
  ariaLabel: string;
  intervalMs: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [activeIndex, intervalMs, slides.length]);

  const showPrevious = () => {
    setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  };

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };

  return (
    <section className="overflow-hidden bg-violet-950 text-white" aria-label={ariaLabel}>
      <div className="relative aspect-[16/9] w-full bg-[#f4eee7] sm:aspect-[1600/720]">
        {slides.map((slide, index) => (
          <div
            key={slide.id ?? slide.title}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              index === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={index !== activeIndex}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              sizes="100vw"
              preload={index === 0}
              unoptimized
              className={slide.bannerCopy ? "object-cover" : "object-contain"}
            />
            {slide.bannerCopy ? (
              <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#052f35]/95 via-[#075b63]/72 to-transparent px-6 sm:px-12 lg:px-20">
                <div className="max-w-3xl">
                  <p className="text-xs font-black uppercase tracking-[0.24em] text-[#bfe9e5] sm:text-sm">Próximo evento</p>
                  <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight sm:text-5xl lg:text-6xl">{slide.title}</h2>
                  {(slide.text ?? slide.description) ? <p className="mt-4 max-w-xl text-sm leading-6 text-[#e4f7f5] sm:text-lg sm:leading-8">{slide.text ?? slide.description}</p> : null}
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {slides.length > 1 ? (
        <div className="flex items-center justify-center gap-3 border-t border-white/10 px-4 py-1.5 sm:gap-5 sm:py-2.5">
          <button
            type="button"
            onClick={showPrevious}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-lg text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-9 sm:w-9 sm:text-xl"
            aria-label="Mostrar evento anterior"
          >
            <span aria-hidden="true">←</span>
          </button>

          <div className="flex items-center gap-2" aria-label="Seleccionar evento">
            {slides.map((slide, index) => (
              <button
                key={slide.id ?? slide.title}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 sm:h-2.5 ${
                  index === activeIndex
                    ? "w-7 bg-white"
                    : "w-2.5 bg-white/40 hover:bg-white/70"
                }`}
                aria-label={`Mostrar ${slide.title}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={showNext}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-lg text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-9 sm:w-9 sm:text-xl"
            aria-label="Mostrar evento siguiente"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function HeroCarousel({
  slides,
  showActions = true,
  ariaLabel = "Contenido destacado",
  mode = "hero",
  intervalMs = 5000,
}: HeroCarouselProps) {
  if (mode === "banner") {
    return (
      <BannerCarousel
        slides={slides}
        ariaLabel={ariaLabel}
        intervalMs={intervalMs}
      />
    );
  }

  return (
    <section
      className="relative min-h-[550px] overflow-hidden bg-violet-950 text-white sm:min-h-[520px] lg:min-h-[525px]"
      aria-label={ariaLabel}
    >
      <div className="absolute inset-0">
        {slides.map((slide, index) => (
          <div
            key={slide.title}
            className="efovi-slide absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(43, 12, 88, 0.94), rgba(104, 24, 151, 0.7), rgba(24, 8, 50, 0.34)), url(${slide.image})`,
              animationDelay: `${index * 6}s`,
            }}
          />
        ))}
      </div>
      <div className="relative mx-auto flex min-h-[550px] max-w-7xl items-center px-4 py-8 sm:min-h-[520px] sm:px-6 sm:py-9 lg:min-h-[525px] lg:px-8 lg:py-10">
        <div className="w-full max-w-5xl">
          {slides.length > 0 ? (
            <>
              <div className="hidden">Escuela de Formación para la Vida</div>
              <div className="efovi-copy-stack relative min-h-[345px] sm:min-h-[290px] lg:min-h-[245px] xl:min-h-[280px]">
                {slides.map((slide, index) => (
                  <article
                    key={slide.title}
                    className="efovi-copy absolute inset-0 max-w-4xl"
                    style={{ animationDelay: `${index * 6}s` }}
                  >
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-violet-100 sm:text-sm sm:tracking-[0.28em]">
                      {slide.eyebrow}
                    </p>
                    <h1 className="max-w-4xl text-[2.45rem] font-black leading-[1.03] tracking-normal sm:text-[3.2rem] lg:text-[3.9rem] xl:text-[4.35rem]">
                      {slide.title}
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-7 text-violet-50 sm:text-lg sm:leading-8 lg:text-xl">
                      {slide.text}
                    </p>
                  </article>
                ))}
              </div>
              {showActions ? (
                <div className="mt-2 flex w-full flex-col gap-3 sm:mt-3 sm:flex-row lg:absolute lg:bottom-10 lg:right-8 lg:mt-0 lg:w-auto lg:justify-end lg:gap-4">
                  <a
                    href="#mision"
                    className="rounded-full bg-white px-6 py-3 text-center text-sm font-bold text-violet-950 shadow-xl shadow-violet-950/20 transition hover:bg-violet-50"
                  >
                    Explorar EFOVI
                  </a>
                  <Link
                    href="/inscripcion"
                    className="rounded-full border border-white/35 px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
                  >
                    Sé parte de EFOVI
                  </Link>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
