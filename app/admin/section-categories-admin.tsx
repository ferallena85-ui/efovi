"use client";
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */

import { useEffect, useState } from "react";

export type SectionCategory = {
  id: string;
  section_key: string;
  slug: string;
  name: string;
  active: boolean;
  display_order: number;
};

const input = "mt-1 w-full rounded-xl border border-violet-200 p-3";
const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function SectionCategoriesAdmin({ sectionKey }: { sectionKey: string }) {
  const [categories, setCategories] = useState<SectionCategory[]>([]);
  const [editing, setEditing] = useState<SectionCategory | null>(null);
  const [message, setMessage] = useState("");
  async function load() {
    const response = await fetch(`/api/admin/section-categories?section=${encodeURIComponent(sectionKey)}`, { cache: "no-store" });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error ?? "No se pudieron cargar las categorías.");
    setCategories(body.categories ?? []);
  }
  useEffect(() => { void load().catch((error) => setMessage(error.message)); }, [sectionKey]);
  async function save() {
    if (!editing) return;
    const response = await fetch("/api/admin/section-categories", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(editing) });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) return setMessage(body.error ?? "No se pudo guardar.");
    setEditing(null); setMessage("Categoría guardada correctamente."); await load();
  }
  async function remove(category: SectionCategory) {
    if (!confirm(`¿Eliminar la categoría “${category.name}”?`)) return;
    const response = await fetch(`/api/admin/section-categories?id=${category.id}`, { method: "DELETE" });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) return setMessage(body.error ?? "No se pudo eliminar.");
    setMessage("Categoría eliminada."); await load();
  }
  return <section className="rounded-3xl bg-white p-6 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.18em] text-violet-700">Administrar submenús / Categorías</p><h2 className="mt-1 text-2xl font-black">Categorías de la sección</h2><p className="mt-1 text-sm text-slate-600">Alimentan automáticamente el menú público y los selectores de contenido.</p></div><button onClick={() => setEditing({ id: "", section_key: sectionKey, slug: "", name: "", active: true, display_order: categories.length })} className="rounded-full bg-violet-800 px-5 py-2.5 font-black text-white">+ Nueva categoría</button></div>
    {message ? <p className="mt-4 rounded-xl bg-violet-50 p-3 text-sm font-bold text-violet-900">{message}</p> : null}
    <div className="mt-5 grid gap-3 md:grid-cols-2">{categories.map((category) => <article key={category.id} className="flex items-center justify-between gap-3 rounded-2xl border border-violet-100 p-4"><div><b>{category.name}</b><p className="text-xs text-slate-500">/{category.slug} · orden {category.display_order} · {category.active ? "Activa" : "Inactiva"}</p></div><div className="flex gap-3"><button onClick={() => setEditing(category)} className="font-black text-violet-800">Editar</button><button onClick={() => void remove(category)} className="font-black text-red-700">Eliminar</button></div></article>)}</div>
    {editing ? <div className="mt-5 rounded-2xl border-2 border-violet-200 p-5"><div className="grid gap-4 sm:grid-cols-2"><label className="font-bold">Nombre<input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value, ...(!editing.id ? { slug: slugify(event.target.value) } : {}) })} className={input}/></label><label className="font-bold">Slug<input value={editing.slug} onChange={(event) => setEditing({ ...editing, slug: slugify(event.target.value) })} className={input}/></label><label className="font-bold">Orden<input type="number" value={editing.display_order} onChange={(event) => setEditing({ ...editing, display_order: Number(event.target.value) })} className={input}/></label><label className="flex items-center gap-3 pt-7 font-bold"><input type="checkbox" checked={editing.active} onChange={(event) => setEditing({ ...editing, active: event.target.checked })} className="h-5 w-5 accent-violet-700"/> Activa y visible</label></div><div className="mt-4 flex gap-3"><button onClick={() => void save()} className="rounded-full bg-violet-800 px-5 py-2.5 font-black text-white">Guardar</button><button onClick={() => setEditing(null)} className="rounded-full border px-5 py-2.5">Cerrar</button></div></div> : null}
  </section>;
}
