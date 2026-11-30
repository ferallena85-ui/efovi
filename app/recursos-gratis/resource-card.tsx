import Image from "next/image";
import Link from "next/link";
import type { FreeResource } from "./resources-data";

export function ResourceCard({ resource, isNew = false }: { resource: FreeResource; isNew?: boolean }) {
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-violet-100 bg-white shadow-sm shadow-violet-950/5 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-950/10">
      <div className="relative aspect-square overflow-hidden bg-violet-50 sm:aspect-[4/3]">
        <Image
          src={resource.image}
          alt={resource.imageAlt}
          fill
          sizes="(max-width: 767px) 50vw, (max-width: 1279px) 50vw, 38vw"
          className="object-cover transition duration-500 group-hover:scale-[1.025]"
        />
        {isNew ? <span className="absolute left-2 top-2 rounded-full bg-[#5f168f] px-2.5 py-1 text-[0.58rem] font-black uppercase tracking-[0.12em] text-white shadow-md shadow-violet-950/20 sm:left-3 sm:top-3 sm:px-3 sm:text-[0.68rem]">Nuevo</span> : null}
        {resource.membersOnly ? <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[0.55rem] font-black uppercase tracking-[0.1em] text-violet-900 shadow-md sm:right-3 sm:top-3 sm:text-[0.65rem]">Solo miembros</span> : null}
      </div>

      <div className="flex flex-1 flex-col p-2.5 sm:p-6">
        <p className="line-clamp-1 text-[0.55rem] font-bold uppercase tracking-[0.1em] text-violet-700 sm:text-xs sm:tracking-[0.16em]">
          {resource.categoryLabel}
        </p>
        <h2 className="mt-2 line-clamp-3 text-sm font-black leading-4 tracking-tight text-violet-950 sm:mt-3 sm:text-2xl sm:leading-tight">
          {resource.title}
        </h2>
        <p className="mt-2 line-clamp-2 flex-1 text-[0.65rem] leading-4 text-slate-600 sm:mt-4 sm:text-sm sm:leading-7">
          {resource.description}
        </p>
        <Link
          href={`/recursos-gratis/${resource.slug}`}
          data-resource-slug={resource.slug}
          className="mt-3 inline-flex min-h-9 w-full items-center justify-center rounded-full bg-violet-100 px-2 py-2 text-xs font-bold text-violet-900 transition hover:bg-violet-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 sm:mt-6 sm:min-h-0 sm:w-fit sm:px-5 sm:py-2.5 sm:text-sm"
          aria-label={`Leer más sobre ${resource.title}`}
        >
          {resource.buttonLabel || "Leer más"} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
