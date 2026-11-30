"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ParashaBook, ParashaCategory, ParashaEntry, ParashaPortion, ParashaSettings, ParashaSummary } from "../lib/parasha-cms";

const normalized = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function ParashaDirectory({ entries, categories, settings, initialCategory, books, portions, summaries }: { entries: ParashaEntry[]; categories: ParashaCategory[]; settings: ParashaSettings; initialCategory?: string; books: ParashaBook[]; portions: ParashaPortion[]; summaries: ParashaSummary[] }) {
  const [filter, setFilter] = useState(initialCategory && portions.some((portion) => portion.slug === initialCategory) ? initialCategory : "bereshit");
  const [openBooks, setOpenBooks] = useState<string[]>(() => { const book = portions.find((portion) => portion.slug === initialCategory)?.book_slug; return book ? [book] : []; });
  const [query, setQuery] = useState("");
  useEffect(() => { const update = () => { const slug = new URLSearchParams(window.location.search).get("categoria"); if (slug && portions.some((portion) => portion.slug === slug)) { setFilter(slug); const book = portions.find((portion) => portion.slug === slug)?.book_slug; if (book) setOpenBooks((current) => current.includes(book) ? current : [...current, book]); } }; window.addEventListener("popstate", update); return () => window.removeEventListener("popstate", update); }, [portions]);
  const visible = useMemo(() => filter === "otros" ? entries.filter((entry) => !portions.some((portion) => portion.slug === entry.category)) : entries.filter((entry) => entry.category === filter), [entries, filter, portions]);
  const matchingCategories = portions.filter((portion) => normalized(portion.name).includes(normalized(query)));
  const selectedLabel = filter === "otros" ? "Otras publicaciones" : portions.find((portion) => portion.slug === filter)?.name || settings.all_label;
  const featured = summaries.find((summary) => summary.portion_slug === filter);
  const names = new Map(categories.map((category) => [category.slug, category.name]));

  const navigation = <>
    <h2 className="font-serif text-2xl font-bold text-violet-950">{settings.index_title}</h2>
    <label className="mt-3 block">
      <span className="sr-only">Buscar parashá</span>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar parashá..." className="w-full rounded-lg border border-violet-200 bg-white px-4 py-2.5 text-base outline-none focus:border-violet-600" />
    </label>
    <nav aria-label="Índice de parashot" className="mt-4 max-h-[60vh] space-y-1 overflow-y-auto pr-1">
      {books.map((book) => { const items = matchingCategories.filter((portion) => portion.book_slug === book.slug); const open = query ? items.length > 0 : openBooks.includes(book.slug); return <div key={book.slug}><button type="button" aria-expanded={open} onClick={() => setOpenBooks((current) => current.includes(book.slug) ? current.filter((slug) => slug !== book.slug) : [...current, book.slug])} className="flex w-full justify-between px-3 py-2 text-left text-sm font-bold text-violet-800"><span>{book.name} · {book.hebrew}</span><span aria-hidden="true">{open ? "▾" : "▸"}</span></button>{open && items.map((portion) => <button type="button" key={portion.slug} onClick={() => { setFilter(portion.slug); window.history.pushState(null, "", `/parasha?categoria=${portion.slug}`); }} aria-current={filter === portion.slug ? "page" : undefined} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${filter === portion.slug ? "bg-violet-200 font-bold text-violet-950" : "hover:bg-violet-100"}`}>{portion.name}</button>)}</div>; })}
      {!query && entries.some((entry) => !portions.some((portion) => portion.slug === entry.category)) && <button type="button" onClick={() => setFilter("otros")} className={`w-full rounded-lg px-3 py-2 text-left text-sm ${filter === "otros" ? "bg-violet-200 font-bold" : "hover:bg-violet-100"}`}>Otras publicaciones</button>}
      {!matchingCategories.length && <p className="px-3 py-2 text-sm text-slate-600">No se encontraron resultados.</p>}
    </nav>
  </>;

  return <section className="mx-auto max-w-[1600px] px-4 py-5 sm:px-7 lg:grid lg:grid-cols-[minmax(220px,20%)_minmax(0,1fr)] lg:items-start lg:gap-8">
    {settings.index_visible && <>
      <aside className="hidden rounded-2xl bg-[#f1e9fa] p-5 lg:sticky lg:top-28 lg:block">{navigation}</aside>
      <details className="mb-5 rounded-xl bg-[#f1e9fa] p-4 lg:hidden"><summary className="cursor-pointer font-bold text-violet-950">Seleccionar parashá: {selectedLabel}</summary><div className="mt-4">{navigation}</div></details>
    </>}
    <div className={`min-w-0 ${!settings.index_visible ? "lg:col-span-2" : ""}`}>
      <p className="mb-4 text-sm text-violet-800">{settings.title} <span className="mx-2">/</span> <span className="font-semibold text-violet-950">{selectedLabel}</span></p>
      {featured && <article className="overflow-hidden rounded-xl border border-violet-200 bg-white sm:grid sm:grid-cols-[41%_59%]">
        <div className="relative min-h-52 bg-violet-100 sm:min-h-64">{featured.banner_url ? <Image src={featured.banner_url} alt={featured.title} fill sizes="(max-width:640px) 100vw, 35vw" className="object-cover" /> : <div className="grid h-full min-h-52 place-items-center text-5xl text-violet-300" aria-hidden="true">✦</div>}</div>
        <div className="flex flex-col p-6 sm:p-8"><p className="text-sm font-bold uppercase tracking-[.16em] text-violet-700">{featured.biblical_reference}</p><h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-violet-950 sm:text-4xl">{featured.title}</h2><p className="mt-3 flex-1 font-serif text-lg leading-relaxed text-slate-700">{featured.description}</p><Link href={`/parasha/resumen/${featured.portion_slug}`} className="mt-5 self-end rounded-lg bg-[#5f168f] px-6 py-3 font-bold text-white shadow-md hover:bg-violet-900">Ver más →</Link></div>
      </article>}
      {!featured && <p className="rounded-xl border border-violet-200 bg-white p-6 text-slate-600">Todavía no hay un resumen publicado para esta parashá.</p>}
      <h2 className="mt-6 font-serif text-3xl font-bold text-violet-950 sm:text-4xl">Artículos y comentarios sobre la parashá</h2><div className="mt-3 h-1 w-20 rounded bg-violet-700" />
      {visible.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visible.map((entry) => <Link key={entry.id} href={`/parasha/${entry.slug}`} className="group flex min-h-36 flex-col rounded-xl border border-violet-200 bg-white p-5 transition hover:border-violet-500 hover:shadow-md"><p className="text-sm font-bold uppercase tracking-wide text-violet-700">{entry.category ? names.get(entry.category) || entry.category : "Parashá"}{entry.access_level === "members" ? " · Solo miembros" : ""}</p><h3 className="mt-1 font-serif text-2xl font-bold leading-tight text-violet-950">{entry.title}</h3><p className="mt-1 flex-1 font-serif text-base text-slate-700">{entry.short_description}</p><span className="mt-2 text-xl font-bold text-violet-700" aria-hidden="true">→</span></Link>)}</div> : <p className="mt-5 text-slate-600">Todavía no hay publicaciones disponibles.</p>}
    </div>
  </section>;
}
