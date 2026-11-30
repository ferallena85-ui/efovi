import Image from "next/image";
import Link from "next/link";
import type { Course } from "./courses-data";

export function CourseCard({ course }: { course: Course & { teacher: { name: string }; coverAlt?: string } }) {
  const isFree = course.accessModes.includes("free");
  const discountedPrice = course.discountPercent ? course.priceUsd * (1 - course.discountPercent / 100) : null;
  const formatPrice = (price: number) => {
    const currency = course.currency || "USD";
    if (currency === "USD")
      return `USD ${Number.isInteger(price) ? price : price.toFixed(2).replace(".", ",")}`;
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(price);
  };
  const accessLabel = isFree
    ? "GRATIS"
    : course.includedPlan === "membership_complete"
      ? "INCLUIDO EN MEMBRESÍA COMPLETA"
      : "INCLUIDO EN MEMBRESÍA EFOVI";

  return (
    <article className="group w-full overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm shadow-violet-950/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-950/10">
      <div className="relative aspect-video w-full overflow-hidden rounded-t-2xl bg-violet-50">
        <Image
          src={course.image}
          alt={course.coverAlt || `Portada de ${course.title}`}
          fill
          sizes="(max-width: 1023px) calc(100vw - 2rem), calc(100vw - 19rem)"
          className="object-cover transition duration-500 group-hover:scale-[1.015]"
        />
        <div className="absolute inset-0 bg-violet-950/0 transition duration-300 group-hover:bg-violet-950/5" />
        {course.discountPercent ? (
          <span className="absolute right-3 top-3 rounded-full bg-violet-800 px-3 py-1.5 text-xs font-black text-white shadow-lg shadow-violet-950/20 sm:right-5 sm:top-5">
            {course.discountPercent}% OFF
          </span>
        ) : null}
      </div>

      <div className="flex flex-col p-5 sm:p-7 lg:p-8">
        <h2 className="text-2xl font-black leading-tight text-violet-950 sm:text-3xl">{course.title}</h2>
        {course.teacher.name ? (
          <p className="mt-2 text-sm font-bold leading-6 text-violet-700 sm:text-base">{course.teacher.name}</p>
        ) : null}
        <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">{course.text}</p>

        <div className="mt-6 border-t border-violet-100 pt-5" aria-label={`Precio de ${course.title}`}>
          <p className="text-xs font-black uppercase tracking-[0.1em] text-violet-700">{accessLabel}</p>
          <div className="mt-2 flex min-h-9 flex-wrap items-end gap-2.5">
            {isFree ? (
              <>
                <span className="text-2xl font-black leading-none text-violet-950 sm:text-3xl">$0</span>
                <span className="text-sm font-bold text-violet-700">Gratis</span>
              </>
            ) : discountedPrice !== null ? (
              <>
                <span className="text-sm font-semibold text-slate-400 line-through">{formatPrice(course.priceUsd)}</span>
                <span className="text-2xl font-black leading-none text-violet-950 sm:text-3xl">{formatPrice(discountedPrice)}</span>
              </>
            ) : (
              <>
                <span className="text-sm font-bold text-slate-500">Compra individual</span>
                <span className="text-2xl font-black leading-none text-violet-950 sm:text-3xl">{formatPrice(course.priceUsd)}</span>
              </>
            )}
          </div>
        </div>

        <Link
          href={course.buttonHref ?? `/cursos/${course.slug}`}
          data-course-slug={course.slug}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-violet-800 px-6 py-3 text-sm font-black text-white transition hover:bg-violet-950 sm:w-fit sm:min-w-40"
        >
          Ver más
        </Link>
      </div>
    </article>
  );
}
