"use client";

import type { FormEvent } from "react";
import type { ParashaCategory, ParashaEntry } from "../lib/parasha-cms";

const input = "mt-1 w-full rounded-xl border border-violet-200 bg-white p-3";
const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function ParashaEntryEditor({ value, categories, onChange, onSubmit, onSaveDraft, onClose, onUpload, busy, admin = false, submitLabel }: { value: ParashaEntry; categories: ParashaCategory[]; onChange: (value: ParashaEntry) => void; onSubmit: (event: FormEvent) => void; onSaveDraft?: () => void; onClose: () => void; onUpload: (file: File, kind: "card" | "main") => void; busy: boolean; admin?: boolean; submitLabel?: string }) {
  return <form onSubmit={onSubmit} className="rounded-3xl border-2 border-violet-200 bg-white p-6">
    <h2 className="text-2xl font-black">{value.id ? "Editar artículo" : "Nueva Parashá"}</h2>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label>Título<input className={input} required value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value, ...(!value.id ? { slug: slugify(event.target.value) } : {}) })}/></label>
      <label>Slug<input className={input} required value={value.slug} onChange={(event) => onChange({ ...value, slug: slugify(event.target.value) })}/></label>
      <label>Categoría / Parashá<select className={input} value={value.category || ""} onChange={(event) => onChange({ ...value, category: event.target.value || null })}><option value="">Sin categoría</option>{categories.filter((category) => category.active || category.slug === value.category).map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label>
      {admin ? <><label>Estado<select className={input} value={value.status} onChange={(event) => onChange({ ...value, status: event.target.value as ParashaEntry["status"] })}><option value="draft">Borrador</option><option value="published">Publicado</option></select></label><label>Orden<input className={input} type="number" value={value.display_order} onChange={(event) => onChange({ ...value, display_order: Number(event.target.value) })}/></label></> : null}
      <label>Fecha<input className={input} type="date" value={value.published_at || ""} onChange={(event) => onChange({ ...value, published_at: event.target.value || null })}/></label>
      <label className="sm:col-span-2">Descripción breve<textarea className={input} value={value.short_description} onChange={(event) => onChange({ ...value, short_description: event.target.value })}/></label>
      <label>Texto del botón<input className={input} value={value.button_label} onChange={(event) => onChange({ ...value, button_label: event.target.value })}/></label>
      <label>Portada<input className={input} type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && onUpload(event.target.files[0], "card")}/></label>
      <label>Medio principal<select className={input} value={value.media_type} onChange={(event) => onChange({ ...value, media_type: event.target.value as ParashaEntry["media_type"] })}><option value="none">Ninguno</option><option value="image">Imagen</option><option value="video">Video / enlace</option></select></label>
      {value.media_type === "image" ? <label>Imagen principal<input className={input} type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && onUpload(event.target.files[0], "main")}/></label> : null}
      {value.media_type === "video" ? <label>URL del video o material<input className={input} type="url" value={value.video_url || ""} onChange={(event) => onChange({ ...value, video_url: event.target.value })}/></label> : null}
      <label className="sm:col-span-2">Subtítulo<input className={input} value={value.subtitle} onChange={(event) => onChange({ ...value, subtitle: event.target.value })}/></label>
      <label className="sm:col-span-2">Comentario breve<textarea className={input} value={value.brief_comment} onChange={(event) => onChange({ ...value, brief_comment: event.target.value })}/></label>
      <label className="sm:col-span-2">Desarrollo<textarea className={`${input} min-h-72`} value={value.development} onChange={(event) => onChange({ ...value, development: event.target.value })}/></label>
    </div>
    <div className="mt-6 flex flex-wrap gap-3">{onSaveDraft&&<button type="button" disabled={busy} onClick={onSaveDraft} className="rounded-full border border-violet-300 px-7 py-3 font-bold text-violet-900 disabled:opacity-50">Guardar borrador</button>}<button disabled={busy} className="rounded-full bg-violet-800 px-7 py-3 font-bold text-white disabled:opacity-50">{busy ? "Guardando…" : submitLabel || "Guardar artículo"}</button><button type="button" onClick={onClose} className="rounded-full border px-7 py-3">Cerrar</button></div>
  </form>;
}
