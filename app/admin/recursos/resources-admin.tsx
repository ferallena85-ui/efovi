"use client";
/* eslint-disable react-hooks/set-state-in-effect */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getYouTubeVideoId } from "../../lib/course-content";
import type { CmsResource, ResourceCategory, ResourceSection } from "../../lib/resource-cms";

const input = "mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-violet-500";
const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const emptyResource = (order: number): CmsResource => ({
  id: "", slug: "", title: "", subtitle: "", description: "", category: "",
  category_label: "", media_type: "image", image_url: null, image_path: null,
  image_alt: "", video_url: null, introduction: "", general_content: "",
  button_label: "Leer más", items: [], status: "draft", visible: true,
  featured: false, display_order: order, show_on_home: false, home_sort_order: 0, deleted_at: null, access_level: "free",
});
const emptyCategory = (order: number): ResourceCategory => ({ id: "", slug: "", name: "", active: true, display_order: order });
const emptySection = (order: number): ResourceSection => ({ id: crypto.randomUUID(), title: "", content: "", image_url: null, image_path: null, image_alt: "", display_order: order });

async function body(response: Response) {
  return await response.json().catch(() => ({})) as Record<string, unknown>;
}

export function ResourcesAdmin() {
  const [rows, setRows] = useState<CmsResource[]>([]);
  const [categories, setCategories] = useState<ResourceCategory[]>([]);
  const [editing, setEditing] = useState<CmsResource | null>(null);
  const [categoryEditing, setCategoryEditing] = useState<ResourceCategory | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const [resourcesResponse, categoriesResponse] = await Promise.all([fetch("/api/admin/resources"), fetch("/api/admin/resource-categories")]);
    if (resourcesResponse.status === 401 || categoriesResponse.status === 401) { location.href = "/admin"; return; }
    const [resourceData, categoryData] = await Promise.all([body(resourcesResponse), body(categoriesResponse)]);
    setRows(Array.isArray(resourceData.resources) ? resourceData.resources as CmsResource[] : []);
    setCategories(Array.isArray(categoryData.categories) ? categoryData.categories as ResourceCategory[] : []);
    if (!resourcesResponse.ok) setMessage(String(resourceData.error || "No se pudieron cargar los recursos."));
    else if (!categoriesResponse.ok) setMessage(String(categoryData.error || "No se pudieron cargar las categorías."));
  }
  useEffect(() => { void load(); }, []);

  function patchSection(index: number, value: ResourceSection) {
    setEditing((current) => current ? { ...current, items: current.items.map((item, itemIndex) => itemIndex === index ? value : item) } : current);
  }
  async function upload(file: File, sectionIndex?: number) {
    setBusy(true);
    const form = new FormData(); form.set("file", file);
    const response = await fetch("/api/admin/resource-image", { method: "POST", body: form });
    const data = await body(response);
    setBusy(false);
    if (!response.ok) { setMessage(String(data.error || "No se pudo cargar la imagen.")); return; }
    setEditing((current) => {
      if (!current) return current;
      if (sectionIndex === undefined) return { ...current, media_type: "image", image_url: String(data.url), image_path: String(data.path) };
      return { ...current, items: current.items.map((item, index) => index === sectionIndex ? { ...item, image_url: String(data.url), image_path: String(data.path) } : item) };
    });
  }
  async function removeStoredImage(path: string | null) {
    if (path) await fetch(`/api/admin/resource-image?path=${encodeURIComponent(path)}`, { method: "DELETE" });
  }
  async function saveResource() {
    if (!editing) return;
    if (editing.media_type === "video" && editing.video_url && !getYouTubeVideoId(editing.video_url)) { setMessage("Ingresá una URL válida de YouTube."); return; }
    setBusy(true);
    const response = await fetch("/api/admin/resources", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(editing) });
    const data = await body(response); setBusy(false);
    setMessage(response.ok ? "Recurso guardado." : String(data.error || "No se pudo guardar."));
    if (response.ok) { setEditing(null); await load(); }
  }
  async function quickStatus(row: CmsResource) {
    const response = await fetch("/api/admin/resources", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: row.id, status: row.status === "published" ? "draft" : "published" }) });
    const data = await body(response); setMessage(response.ok ? "Estado actualizado." : String(data.error || "No se pudo actualizar.")); if (response.ok) await load();
  }
  async function removeResource(row: CmsResource) {
    if (!confirm(`¿Archivar “${row.title}”? Dejará de mostrarse públicamente, pero sus archivos no se eliminarán.`)) return;
    const response = await fetch(`/api/admin/resources?id=${row.id}`, { method: "DELETE" });
    const data = await body(response); setMessage(response.ok ? "Recurso archivado de forma segura." : String(data.error || "No se pudo archivar.")); if (response.ok) await load();
  }
  async function saveCategory() {
    if (!categoryEditing) return;
    setBusy(true);
    const response = await fetch("/api/admin/resource-categories", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(categoryEditing) });
    const data = await body(response); setBusy(false); setMessage(response.ok ? "Categoría guardada." : String(data.error || "No se pudo guardar."));
    if (response.ok) { setCategoryEditing(null); await load(); }
  }
  async function removeCategory(category: ResourceCategory) {
    if (!confirm(`¿Eliminar la categoría “${category.name}”? Solo será posible si no contiene recursos.`)) return;
    const response = await fetch(`/api/admin/resource-categories?id=${category.id}`, { method: "DELETE" });
    const data = await body(response); setMessage(response.ok ? "Categoría eliminada." : String(data.error || "No se pudo eliminar.")); if (response.ok) await load();
  }

  return <section className="px-5 pb-20 sm:px-8 lg:px-12">
    {message ? <p role="status" className="mx-auto mb-5 max-w-7xl rounded-xl bg-violet-50 p-3 font-bold text-violet-900">{message}</p> : null}
    <div className="mx-auto max-w-7xl rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.18em] text-violet-700">Categorías de recursos</p><h2 className="mt-1 text-3xl font-black text-violet-950">Categorías</h2></div><button onClick={() => setCategoryEditing(emptyCategory(categories.length + 1))} className="rounded-full bg-violet-100 px-5 py-3 font-black text-violet-900">+ Nueva categoría</button></div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">{categories.map((category) => <article key={category.id} className="flex items-center justify-between rounded-2xl border p-4"><div><b>{category.name}</b><p className="text-sm text-slate-500">/{category.slug} · orden {category.display_order} · {category.active ? "Activa" : "Inactiva"}</p></div><div className="flex gap-3"><button onClick={() => setCategoryEditing(category)} className="font-black text-violet-800">Editar</button><button onClick={() => void removeCategory(category)} className="font-black text-red-700">Eliminar</button></div></article>)}</div>
    </div>
    <div className="mx-auto mt-7 max-w-7xl rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.18em] text-violet-700">Biblioteca</p><h2 className="mt-1 text-3xl font-black text-violet-950">Recursos individuales</h2></div><button onClick={() => setEditing({ ...emptyResource(rows.length + 1), category: categories[0]?.slug || "" })} className="rounded-full bg-violet-800 px-6 py-3 font-black text-white">+ Nuevo recurso</button></div>
      <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[880px] text-left"><thead><tr className="border-b bg-violet-50"><th className="p-3">Recurso</th><th>Categoría</th><th>Estado</th><th>Modificado</th><th>Orden</th><th>Acciones</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id} className="border-b"><td className="flex items-center gap-3 p-3">{row.image_url ? <Image src={row.image_url} alt="" width={64} height={48} className="h-12 w-16 rounded-lg object-cover" /> : <span className="h-12 w-16 rounded-lg bg-violet-50" />}<b>{row.title}</b></td><td>{row.category_label}</td><td><span className={row.status === "published" ? "font-bold text-emerald-700" : "font-bold text-amber-700"}>{row.status === "published" ? "Publicado" : "Borrador"}</span></td><td>{row.updated_at ? new Date(row.updated_at).toLocaleDateString("es-AR") : "—"}</td><td>{row.display_order}</td><td><div className="flex flex-wrap gap-3"><button onClick={() => setEditing(row)} className="font-black text-violet-800">Editar</button>{row.status === "published" ? <Link href={`/recursos-gratis/${row.slug}`} target="_blank" className="font-black text-violet-800">Ver</Link> : null}<button onClick={() => void quickStatus(row)} className="font-black text-violet-800">{row.status === "published" ? "Despublicar" : "Publicar"}</button><button onClick={() => void removeResource(row)} className="font-black text-red-700">Eliminar</button></div></td></tr>)}</tbody></table>{!rows.length ? <p className="p-6 text-center text-slate-500">Todavía no hay recursos.</p> : null}</div>
    </div>
    {categoryEditing ? <div className="fixed inset-0 z-[180] grid place-items-center overflow-y-auto bg-black/55 p-4"><div className="w-full max-w-xl rounded-3xl bg-white p-6"><h2 className="text-2xl font-black">Categoría</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="font-bold">Nombre<input value={categoryEditing.name} onChange={(e) => setCategoryEditing({ ...categoryEditing, name: e.target.value, slug: categoryEditing.slug || slugify(e.target.value) })} className={input} /></label><label className="font-bold">Slug<input value={categoryEditing.slug} onChange={(e) => setCategoryEditing({ ...categoryEditing, slug: slugify(e.target.value) })} className={input} /></label><label className="font-bold">Orden<input type="number" value={categoryEditing.display_order} onChange={(e) => setCategoryEditing({ ...categoryEditing, display_order: Number(e.target.value) })} className={input} /></label><label className="flex items-center gap-3 font-bold"><input type="checkbox" checked={categoryEditing.active} onChange={(e) => setCategoryEditing({ ...categoryEditing, active: e.target.checked })} /> Categoría activa</label></div><div className="mt-6 flex justify-end gap-3"><button onClick={() => setCategoryEditing(null)} className="rounded-full border px-5 py-3">Cancelar</button><button disabled={busy} onClick={() => void saveCategory()} className="rounded-full bg-violet-800 px-6 py-3 font-black text-white">Guardar</button></div></div></div> : null}
    {editing ? <div className="fixed inset-0 z-[170] overflow-y-auto bg-black/55 p-3 sm:p-6"><div className="mx-auto max-w-5xl rounded-3xl bg-white p-5 sm:p-8"><div className="flex justify-between"><h2 className="text-3xl font-black text-violet-950">{editing.id ? "Editar recurso" : "Nuevo recurso"}</h2><button onClick={() => setEditing(null)} className="h-11 w-11 rounded-full border">✕</button></div>
      <div className="mt-7 space-y-6">
        <section className="rounded-2xl border border-violet-200 bg-violet-50 p-5"><h3 className="text-xl font-black">Acceso al contenido</h3><label className="mt-4 block font-bold">Acceso<select value={editing.access_level} onChange={(e) => setEditing({ ...editing, access_level: e.target.value as "free" | "members" })} className={input}><option value="free">GRATUITO</option><option value="members">SOLO MIEMBROS</option></select></label></section>
        <section className="rounded-2xl border p-5"><h3 className="text-xl font-black">Identificación y tarjeta</h3><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="font-bold">Título<input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value, slug: editing.slug || slugify(e.target.value) })} className={input} /></label><label className="font-bold">Slug<input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} className={input} /></label><label className="font-bold">Categoría<select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className={input}>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label><label className="font-bold">Orden<input type="number" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} className={input} /></label><label className="font-bold sm:col-span-2">Descripción breve<textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className={`${input} min-h-24`} /></label><label className="font-bold">Texto del botón<input value={editing.button_label} onChange={(e) => setEditing({ ...editing, button_label: e.target.value })} className={input} /></label><label className="font-bold">Subtítulo opcional<input value={editing.subtitle} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} className={input} /></label></div></section>
        <section className="rounded-2xl border p-5"><h3 className="text-xl font-black">Portada</h3><div className="mt-4 flex gap-4"><label><input type="radio" checked={editing.media_type === "none"} onChange={() => setEditing({ ...editing, media_type: "none" })} /> Ninguna</label><label><input type="radio" checked={editing.media_type === "image"} onChange={() => setEditing({ ...editing, media_type: "image" })} /> Imagen</label><label><input type="radio" checked={editing.media_type === "video"} onChange={() => setEditing({ ...editing, media_type: "video" })} /> Video</label></div>{editing.media_type === "image" ? <div className="mt-4">{editing.image_url ? <Image src={editing.image_url} alt="Vista previa" width={800} height={450} className="h-60 w-full rounded-xl object-cover" /> : null}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} className={input} /><label className="mt-3 block font-bold">Texto alternativo<input value={editing.image_alt} onChange={(e) => setEditing({ ...editing, image_alt: e.target.value })} className={input} /></label>{editing.image_url ? <button onClick={async () => { await removeStoredImage(editing.image_path); setEditing({ ...editing, image_url: null, image_path: null }); }} className="mt-3 font-black text-red-700">Eliminar imagen</button> : null}</div> : null}{editing.media_type === "video" ? <label className="mt-4 block font-bold">URL de YouTube<input value={editing.video_url ?? ""} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} className={input} /></label> : null}</section>
        <section className="rounded-2xl border p-5"><h3 className="text-xl font-black">Página individual</h3><label className="mt-4 block font-bold">Introducción<textarea value={editing.introduction} onChange={(e) => setEditing({ ...editing, introduction: e.target.value })} className={`${input} min-h-32`} /></label><label className="mt-4 block font-bold">Contenido principal <span className="font-normal text-slate-500">(admite **negrita**, *cursiva*, listas, enlaces y citas)</span><textarea value={editing.general_content} onChange={(e) => setEditing({ ...editing, general_content: e.target.value })} className={`${input} min-h-40`} /></label></section>
        <section className="rounded-2xl border p-5"><div className="flex items-center justify-between"><h3 className="text-xl font-black">Secciones</h3><button onClick={() => setEditing({ ...editing, items: [...editing.items, emptySection(editing.items.length)] })} className="rounded-full bg-violet-100 px-4 py-2 font-black text-violet-900">+ Agregar sección</button></div><div className="mt-4 space-y-4">{editing.items.map((item, index) => <article key={item.id} className="rounded-xl bg-violet-50 p-4"><div className="flex justify-between"><b>Sección {index + 1}</b><button onClick={() => setEditing({ ...editing, items: editing.items.filter((_, itemIndex) => itemIndex !== index) })} className="font-bold text-red-700">Eliminar</button></div><input placeholder="Título opcional" value={item.title} onChange={(e) => patchSection(index, { ...item, title: e.target.value })} className={input} /><textarea placeholder="Contenido enriquecido básico" value={item.content} onChange={(e) => patchSection(index, { ...item, content: e.target.value })} className={`${input} min-h-40`} />{item.image_url ? <Image src={item.image_url} alt="" width={600} height={340} className="mt-3 h-44 w-full rounded-xl object-cover" /> : null}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0], index)} className={input} />{item.image_url ? <button onClick={async () => { await removeStoredImage(item.image_path); patchSection(index, { ...item, image_url: null, image_path: null }); }} className="mt-2 font-bold text-red-700">Eliminar imagen de sección</button> : null}</article>)}</div></section>
        <section className="rounded-2xl border p-5"><h3 className="text-xl font-black">Publicación</h3><div className="mt-4 flex flex-wrap items-center gap-5"><label>Estado <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as CmsResource["status"] })} className="ml-2 rounded-lg border p-2"><option value="draft">Borrador</option><option value="published">Publicado</option></select></label><label><input type="checkbox" checked={editing.visible} onChange={(e) => setEditing({ ...editing, visible: e.target.checked })} /> Visible</label><label><input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /> Destacado</label><label><input type="checkbox" checked={editing.show_on_home} onChange={(e) => setEditing({ ...editing, show_on_home: e.target.checked })} /> Mostrar en Inicio</label><label>Orden en Inicio <input type="number" min={0} value={editing.home_sort_order} onChange={(e) => setEditing({ ...editing, home_sort_order: Number(e.target.value) })} className="ml-2 w-20 rounded-lg border p-2" /></label></div></section>
      </div><div className="sticky bottom-0 mt-7 flex justify-end gap-3 border-t bg-white py-4"><button onClick={() => setEditing(null)} className="rounded-full border px-5 py-3">Cancelar</button><button disabled={busy} onClick={() => void saveResource()} className="rounded-full bg-violet-800 px-6 py-3 font-black text-white disabled:opacity-50">{busy ? "Guardando…" : "Guardar recurso"}</button></div>
    </div></div> : null}
  </section>;
}

