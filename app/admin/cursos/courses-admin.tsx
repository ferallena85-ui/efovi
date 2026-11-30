"use client";
/* eslint-disable react-hooks/set-state-in-effect */
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  createEmptyCourseDetail,
  createEmptyModule,
  getYouTubeVideoId,
  normalizeCourseDetail,
  type CourseAccessType,
  type CourseDetailContent,
  type CourseModuleContent,
} from "../../lib/course-content";
import { QuizEditor } from "./quiz-editor";
import { SectionCategoriesAdmin, type SectionCategory } from "../section-categories-admin";

type Row = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  cover_url: string;
  cover_path: string | null;
  cover_alt: string;
  badge: string | null;
  button_label: string;
  button_href: string;
  status: string;
  visible: boolean;
  featured: boolean;
  display_order: number;
  show_on_home: boolean;
  home_sort_order: number;
  access_modes: string[];
  price_usd: number;
  discount_percent: number | null;
  categories: string[];
  category_id: string | null;
  included_plan: string | null;
  teacher_id: string | null;
  teacher_ids: string[];
  created_by_teacher_id?: string | null;
  review_status?: "draft" | "pending_review" | "changes_requested" | "approved";
  review_note?: string | null;
  pending_changes?: Partial<Row> | null;
  submitted_at?: string | null;
  detail_content: CourseDetailContent;
  access_type: CourseAccessType;
  currency: string;
  price_amount: number;
  access_text: string | null;
  quiz_enabled: boolean;
  certificate_enabled: boolean;
};
type Teacher = {
  id: string;
  name: string;
  profession: string;
  specialty: string;
};
type Settings = Record<string, string | boolean | null>;

function CourseThumbnail({ url, alt, large = false }: { url: string; alt: string; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) return <span className={large ? "flex aspect-video w-full max-w-xl items-center justify-center rounded-xl bg-violet-50 text-sm font-bold text-violet-400" : "flex aspect-video w-20 items-center justify-center rounded-lg bg-violet-50 text-[10px] font-bold text-violet-400"}>Sin imagen</span>;
  return <span className={large ? "relative block aspect-video w-full max-w-xl overflow-hidden rounded-xl bg-violet-50" : "relative block aspect-video w-20 overflow-hidden rounded-lg bg-violet-50"}><Image src={url} alt={alt} fill sizes={large ? "576px" : "80px"} onError={() => setFailed(true)} className="object-contain"/></span>;
}

const emptyCourse = (): Row => ({
  id: "",
  slug: "",
  title: "",
  short_description: "",
  cover_url: "",
  cover_path: null,
  cover_alt: "",
  badge: null,
  button_label: "Ver más",
  button_href: "",
  status: "published",
  visible: true,
  featured: false,
  display_order: 0,
  show_on_home: false,
  home_sort_order: 0,
  access_modes: ["paid"],
  price_usd: 0,
  discount_percent: null,
  categories: [],
  category_id: null,
  included_plan: null,
  teacher_id: null,
  teacher_ids: [],
  detail_content: createEmptyCourseDetail(),
  access_type: "paid",
  currency: "USD",
  price_amount: 0,
  access_text: null,
  quiz_enabled: false,
  certificate_enabled: true,
  review_status: "approved",
  pending_changes: null,
});
const input =
  "mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-violet-500";

function changedFields(course:Row){const proposed=course.pending_changes;if(!proposed)return[];const labels:Record<string,string>={title:"título",short_description:"descripción",cover_url:"portada",category_id:"categoría",price_amount:"precio",currency:"moneda",detail_content:"programa, aula o evaluación",quiz_enabled:"evaluación",certificate_enabled:"certificado",access_type:"tipo de acceso"};return Object.keys(proposed).filter(key=>!key.startsWith("_")&&JSON.stringify(proposed[key as keyof Row])!==JSON.stringify(course[key as keyof Row])).map(key=>labels[key]??key.replaceAll("_"," "))}

function ListEditor({
  title,
  values,
  onChange,
  initial = "",
}: {
  title: string;
  values: string[];
  onChange: (values: string[]) => void;
  initial?: string;
}) {
  const safe = Array.isArray(values) ? values : [];
  return (
    <section className="rounded-2xl border border-violet-100 p-5">
      <h3 className="text-lg font-black text-violet-950">{title}</h3>
      <div className="mt-4 space-y-3">
        {safe.map((value, index) => (
          <div key={index} className="flex gap-2">
            <input
              value={value}
              onChange={(event) =>
                onChange(
                  safe.map((item, itemIndex) =>
                    itemIndex === index ? event.target.value : item,
                  ),
                )
              }
              className={input}
            />
            <button
              type="button"
              onClick={() =>
                onChange(safe.filter((_, itemIndex) => itemIndex !== index))
              }
              className="rounded-xl border px-3 text-sm font-bold text-red-700"
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...safe, initial])}
        className="mt-4 rounded-full bg-violet-50 px-4 py-2 text-sm font-black text-violet-800"
      >
        + Agregar ítem
      </button>
    </section>
  );
}

function ModulesEditor({
  modules,
  onChange,
}: {
  modules: CourseModuleContent[];
  onChange: (modules: CourseModuleContent[]) => void;
}) {
  const safe = Array.isArray(modules) ? modules : [];
  const patch = (index: number, value: CourseModuleContent) =>
    onChange(
      safe.map((module, moduleIndex) =>
        moduleIndex === index ? value : module,
      ),
    );
  return (
    <section className="rounded-2xl border border-violet-100 p-5">
      <h3 className="text-lg font-black text-violet-950">Programa del curso</h3>
      <div className="mt-4 space-y-5">
        {safe.map((module, index) => (
          <article
            key={module.id ?? index}
            className="rounded-2xl bg-violet-50 p-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-black text-violet-950">Módulo {index + 1}</h4>
              <button
                type="button"
                onClick={() =>
                  onChange(
                    safe.filter((_, moduleIndex) => moduleIndex !== index),
                  )
                }
                className="text-sm font-bold text-red-700"
              >
                Eliminar módulo
              </button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-bold">
                Título
                <input
                  value={module.title}
                  onChange={(event) =>
                    patch(index, { ...module, title: event.target.value })
                  }
                  className={input}
                />
              </label>
              <label className="text-sm font-bold">
                Duración aproximada
                <input
                  value={module.duration}
                  onChange={(event) =>
                    patch(index, { ...module, duration: event.target.value })
                  }
                  className={input}
                />
              </label>
            </div>
            <div className="mt-4 space-y-2">
              {(Array.isArray(module.topics) ? module.topics : []).map(
                (topic, topicIndex) => (
                  <div key={topicIndex} className="flex gap-2">
                    <input
                      value={topic}
                      onChange={(event) =>
                        patch(index, {
                          ...module,
                          topics: module.topics.map((item, itemIndex) =>
                            itemIndex === topicIndex
                              ? event.target.value
                              : item,
                          ),
                        })
                      }
                      className={input}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        patch(index, {
                          ...module,
                          topics: module.topics.filter(
                            (_, itemIndex) => itemIndex !== topicIndex,
                          ),
                        })
                      }
                      className="rounded-xl border px-3 text-sm font-bold text-red-700"
                    >
                      Eliminar
                    </button>
                  </div>
                ),
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                patch(index, { ...module, topics: [...module.topics, ""] })
              }
              className="mt-3 rounded-full bg-white px-4 py-2 text-sm font-black text-violet-800"
            >
              + Agregar tema
            </button>
          </article>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...safe, createEmptyModule()])}
        className="mt-5 rounded-full bg-violet-800 px-5 py-2.5 text-sm font-black text-white"
      >
        + Agregar módulo
      </button>
    </section>
  );
}

function ClassroomEditor({
  courseId,
  modules,
  quizEnabled,
  onChange,
  onSave,
  busy,
  setMessage,
}: {
  courseId: string;
  modules: CourseModuleContent[];
  quizEnabled: boolean;
  onChange: (modules: CourseModuleContent[]) => void;
  onSave: () => void;
  busy: boolean;
  setMessage: (value: string) => void;
}) {
  const [materialDrafts, setMaterialDrafts] = useState<Record<string, { type: "video" | "link"; title: string; url: string }>>({});
  const safe = normalizeCourseDetail({ modules }, true).modules;
  const patch = (index: number, value: CourseModuleContent) =>
    onChange(
      safe.map((module, moduleIndex) =>
        moduleIndex === index ? value : module,
      ),
    );
  async function uploadFile(index: number, file: File, materialId = "") {
    if (!courseId) {
      setMessage("Guardá primero el curso y luego cargá materiales.");
      return;
    }
    const courseModule = safe[index],
      form = new FormData();
    form.set("file", file);
    form.set("courseId", courseId);
    form.set("moduleId", courseModule.id ?? "");
    if (materialId) form.set("materialId", materialId);
    const response = await fetch("/api/admin/course-material", {
      method: "POST",
      body: form,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(data?.error || "No se pudo subir el material.");
      return;
    }
    const materials = materialId
      ? (courseModule.materials ?? []).map((item) => item.id === materialId ? data : item)
      : [...(courseModule.materials ?? []), data];
    patch(index, { ...courseModule, materials });
    setMessage(materialId ? "Material reemplazado correctamente." : "Material agregado correctamente.");
  }
  async function addExternal(index: number) {
    if (!courseId) return setMessage("Guardá primero el curso y luego agregá materiales.");
    const courseModule = safe[index], key = courseModule.id ?? String(index), draft = materialDrafts[key] ?? { type: "link" as const, title: "", url: "" };
    const response = await fetch("/api/admin/course-material", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ courseId, moduleId: courseModule.id, materialType: draft.type, title: draft.title, url: draft.url }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return setMessage(data?.error || "No se pudo agregar el enlace.");
    patch(index, { ...courseModule, materials: [...(courseModule.materials ?? []), data] });
    setMaterialDrafts((current) => ({ ...current, [key]: { type: "link", title: "", url: "" } }));
    setMessage("Recurso agregado correctamente.");
  }
  function moveMaterial(moduleIndex: number, materialIndex: number, direction: -1 | 1) {
    const courseModule = safe[moduleIndex], materials = [...(courseModule.materials ?? [])], target = materialIndex + direction;
    if (target < 0 || target >= materials.length) return;
    [materials[materialIndex], materials[target]] = [materials[target], materials[materialIndex]];
    patch(moduleIndex, { ...courseModule, materials: materials.map((item, position) => ({ ...item, position })) });
  }
  async function openMaterial(id: string) {
    const response = await fetch(`/api/admin/course-material?id=${encodeURIComponent(id)}`);
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.url) window.open(data.url, "_blank", "noopener,noreferrer");
    else setMessage(data?.error || "No se pudo abrir el material.");
  }
  async function removeMaterial(moduleIndex: number, id: string) {
    if (!confirm("¿Eliminar este material definitivamente?")) return;
    const response = await fetch(`/api/admin/course-material?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { setMessage(data?.error || "No se pudo eliminar el PDF."); return; }
    const courseModule = safe[moduleIndex];
    patch(moduleIndex, { ...courseModule, materials: (courseModule.materials ?? []).filter((item) => item.id !== id) });
    setMessage("Material eliminado correctamente.");
  }
  return (
    <section className="rounded-2xl border-2 border-violet-200 bg-violet-50/40 p-5">
      <p className="text-xs font-black uppercase tracking-[.18em] text-violet-700">
        Aula del alumno
      </p>
      <h3 className="mt-1 text-2xl font-black text-violet-950">
        Contenido de cursado
      </h3>
      <p className="mt-2 text-sm text-slate-600">
        Estos son los mismos módulos del Programa. Los cambios de título, orden,
        alta o baja se sincronizan automáticamente.
      </p>
      <div className="mt-5 space-y-3">
        {safe.map((module, index) => (
          <details
            key={module.id}
            className="rounded-2xl border border-violet-100 bg-white p-4"
          >
            <summary className="cursor-pointer font-black text-violet-950">
              Módulo {index + 1} — {module.title || "Sin título"}
            </summary>
            <div className="mt-5 space-y-5">
              <label className="block text-sm font-bold">
                Video del módulo · URL de YouTube
                <input
                  value={module.video_url ?? ""}
                  onChange={(e) =>
                    patch(index, { ...module, video_url: e.target.value })
                  }
                  className={input}
                />
                {module.video_url && !getYouTubeVideoId(module.video_url) ? (
                  <span className="mt-1 block text-red-700">
                    Ingresá una URL válida de YouTube.
                  </span>
                ) : null}
              </label>
              {module.video_url && getYouTubeVideoId(module.video_url) ? <iframe className="aspect-video w-full rounded-2xl" src={`https://www.youtube-nocookie.com/embed/${getYouTubeVideoId(module.video_url)}`} title={`Vista previa de ${module.title || `Módulo ${index + 1}`}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : null}
              <section className="rounded-2xl border border-violet-100 p-4">
                <h4 className="font-black text-violet-950">Materiales del módulo</h4>
                <div className="mt-3 space-y-3">
                  {(module.materials ?? []).map((material, materialIndex) => <article key={material.id} className="rounded-xl bg-violet-50 p-4"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-violet-700">{material.material_type}</span><div><button type="button" disabled={materialIndex===0} onClick={()=>moveMaterial(index,materialIndex,-1)} className="px-2 disabled:opacity-30">↑</button><button type="button" disabled={materialIndex===(module.materials?.length??0)-1} onClick={()=>moveMaterial(index,materialIndex,1)} className="px-2 disabled:opacity-30">↓</button></div></div><label className="mt-2 block text-sm font-bold">Título o descripción<input value={material.title} onChange={(event) => patch(index, { ...module, materials: (module.materials ?? []).map((item) => item.id === material.id ? { ...item, title: event.target.value, position: materialIndex } : item) })} className={input}/></label><p className="mt-2 break-all text-xs text-slate-500">{material.file_name||material.external_url}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void openMaterial(material.id)} className="rounded-full border bg-white px-4 py-2 text-xs font-black text-violet-800">Vista previa</button>{material.storage_path?<label className="cursor-pointer rounded-full border bg-white px-4 py-2 text-xs font-black text-violet-800">Reemplazar<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => event.target.files?.[0] && void uploadFile(index, event.target.files[0], material.id)}/></label>:null}<button type="button" onClick={() => void removeMaterial(index, material.id)} className="rounded-full border bg-white px-4 py-2 text-xs font-black text-red-700">Eliminar</button></div></article>)}
                </div>
                <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-violet-800 px-5 py-2 text-sm font-black text-white">+ PDF o imágenes<input type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => Array.from(event.target.files??[]).forEach((file)=>void uploadFile(index,file))}/></label>
                {(() => { const key=module.id??String(index),draft=materialDrafts[key]??{type:"link" as const,title:"",url:""}; return <div className="mt-4 grid gap-2 rounded-xl bg-white p-3 sm:grid-cols-[130px_1fr_2fr_auto]"><select value={draft.type} onChange={(event)=>setMaterialDrafts(current=>({...current,[key]:{...draft,type:event.target.value as "video"|"link"}}))} className={input}><option value="link">Enlace</option><option value="video">Video</option></select><input placeholder="Título" value={draft.title} onChange={(event)=>setMaterialDrafts(current=>({...current,[key]:{...draft,title:event.target.value}}))} className={input}/><input type="url" placeholder="https://..." value={draft.url} onChange={(event)=>setMaterialDrafts(current=>({...current,[key]:{...draft,url:event.target.value}}))} className={input}/><button type="button" onClick={()=>void addExternal(index)} className="mt-1 rounded-xl bg-violet-100 px-4 font-black text-violet-900">Agregar</button></div> })()}
              </section>
              {quizEnabled ? <QuizEditor questions={module.quiz ?? []} onChange={(quiz) => patch(index, { ...module, quiz })} onSave={onSave} busy={busy} setMessage={setMessage}/> : null}
            </div>
          </details>
        ))}
      </div>
      {!safe.length ? (
        <p className="mt-5 rounded-xl bg-white p-4 text-sm text-slate-600">
          Agregá módulos en “Programa del curso” para configurar el aula.
        </p>
      ) : null}
    </section>
  );
}

export function CoursesAdmin() {
  const [courses, setCourses] = useState<Row[]>([]),
    [teachers, setTeachers] = useState<Teacher[]>([]),
    [courseCategories, setCourseCategories] = useState<SectionCategory[]>([]),
    [settings, setSettings] = useState<Settings | null>(null),
    [editing, setEditing] = useState<Row | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function load() {
    try {
      const [response, categoryResponse] = await Promise.all([
        fetch("/api/admin/courses"),
        fetch("/api/admin/section-categories?section=cursos", { cache: "no-store" }),
      ]);
      if (response.status === 401) {
        location.href = "/admin";
        return;
      }
      const data = await response.json();
      const categoryData = await categoryResponse.json().catch(() => ({}));
      const rows = Array.isArray(data?.courses) ? data.courses : [];
      setCourses(
        rows.map((row: Row) => ({
          ...row,
          categories: Array.isArray(row.categories) ? row.categories : [],
          access_modes: Array.isArray(row.access_modes) ? row.access_modes : [],
          detail_content: normalizeCourseDetail(row.detail_content, true),
          teacher_ids: Array.isArray(row.teacher_ids) ? row.teacher_ids : (row.teacher_id ? [row.teacher_id] : []),
        })),
      );
      setTeachers(Array.isArray(data?.teachers) ? data.teachers : []);
      setCourseCategories(Array.isArray(categoryData?.categories) ? categoryData.categories : []);
      setSettings(
        data?.settings && typeof data.settings === "object"
          ? data.settings
          : {},
      );
      if (!response.ok)
        setMessage(data?.error || "No se pudieron cargar los cursos.");
    } catch {
      setCourses([]);
      setTeachers([]);
      setSettings({});
      setMessage("No se pudieron cargar los cursos.");
    }
  }
  useEffect(() => {
    void load();
  }, []);
  function changeDetail(patch: Partial<CourseDetailContent>) {
    setEditing((current) =>
      current
        ? {
            ...current,
            detail_content: { ...current.detail_content, ...patch },
          }
        : current,
    );
  }
  function newCourse() {
    const row = emptyCourse();
    row.display_order = courses.length + 1;
    setEditing(row);
  }
  function editCourse(row: Row) {
    const pending = row.pending_changes && typeof row.pending_changes === "object" ? row.pending_changes : {};
    setEditing({ ...row, ...pending, id: row.id, teacher_ids: row.teacher_ids ?? [], detail_content: normalizeCourseDetail(pending.detail_content ?? row.detail_content, true) });
  }
  async function reviewCourse(id: string, action: "approve" | "return") {
    const note = action === "return" ? prompt("Indicá las correcciones solicitadas:") ?? "" : "";
    if (action === "return" && !note.trim()) return;
    const response = await fetch("/api/admin/courses", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, action, note }) });
    const data = await response.json().catch(() => ({}));
    setMessage(response.ok ? (action === "approve" ? "Cambios aprobados." : "Curso devuelto para correcciones.") : data?.error || "No se pudo completar la revisión.");
    if (response.ok) await load();
  }
  async function saveCourse(closeAfterSave = true) {
    if (!editing) return;
    setBusy(true);
    const response = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...editing, id: editing.id || undefined }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setMessage(data?.error || "No se pudo guardar el curso.");
      return;
    }
    const saved = {
      ...data,
      categories: Array.isArray(data.categories) ? data.categories : [],
      access_modes: Array.isArray(data.access_modes) ? data.access_modes : [],
      detail_content: normalizeCourseDetail(data.detail_content, true),
    } as Row;
    setMessage(
      closeAfterSave
        ? "Curso guardado correctamente."
        : "Curso guardado. Aula sincronizada correctamente.",
    );
    await load();
    if (closeAfterSave) setEditing(null);
    else setEditing(saved);
  }
  async function upload(file: File) {
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/admin/course-image", {
      method: "POST",
      body: form,
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (response.ok)
      setEditing((current) =>
        current ? { ...current, cover_url: data.url, cover_path: data.path } : current,
      );
    else setMessage(data?.error || "No se pudo subir la imagen.");
  }
  async function removeImage() {
    if (!editing?.cover_url || !confirm("¿Eliminar la imagen principal?")) return;
    const path = editing.cover_path || editing.cover_url.split("/object/public/courses/")[1] || "";
    if (path) {
      const response = await fetch(`/api/admin/course-image?path=${encodeURIComponent(path)}`, { method: "DELETE" });
      if (!response.ok) { const data = await response.json().catch(() => ({})); setMessage(data?.error || "No se pudo eliminar la imagen."); return; }
    }
    setEditing({ ...editing, cover_url: "", cover_path: null });
    setMessage("Imagen eliminada. Guardá el curso para confirmar el cambio.");
  }
  async function remove(id: string) {
    if (!confirm("¿Eliminar definitivamente este curso?")) return;
    const response = await fetch(
      `/api/admin/courses?id=${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data?.error || "No se pudo eliminar.");
      return;
    }
    void load();
  }
  async function quick(row: Row, patch: Partial<Row>) {
    const response = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...row, ...patch }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data?.error || "No se pudo actualizar.");
      return;
    }
    void load();
  }
  async function saveSettings() {
    setBusy(true);
    const response = await fetch("/api/admin/course-page", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    setMessage(
      response.ok
        ? "Página de Cursos actualizada."
        : data?.error || "No se pudo guardar.",
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header>
          <p className="text-xs font-black uppercase tracking-[.2em] text-violet-700">
            EFOVI · Administración
          </p>
          <h1 className="text-4xl font-black text-violet-950">Cursos</h1>
        </header>
        {message && (
          <p className="mt-5 rounded-xl bg-violet-100 p-3 font-bold text-violet-900">
            {message}
          </p>
        )}
        <div className="mt-8"><SectionCategoriesAdmin sectionKey="cursos" /></div>
        {settings && (
          <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black">Página de Cursos</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {[
                ["eyebrow", "Eyebrow"],
                ["title", "Título principal"],
                ["intro", "Introducción"],
                ["featured_title", "Título de nuevos cursos"],
                ["meta_title", "Meta title"],
                ["meta_description", "Meta description"],
              ].map(([key, label]) => (
                <label key={key} className="text-sm font-bold">
                  {label}
                  <textarea
                    value={String(settings[key] ?? "")}
                    onChange={(event) =>
                      setSettings({ ...settings, [key]: event.target.value })
                    }
                    className={`${input} min-h-12`}
                  />
                </label>
              ))}
            </div>
            <button
              disabled={busy}
              onClick={saveSettings}
              className="mt-5 rounded-full bg-violet-800 px-6 py-3 font-black text-white"
            >
              Guardar cambios
            </button>
          </section>
        )}
        {courses.some((course) => course.review_status === "pending_review") && (
          <section className="mt-8 rounded-2xl border-2 border-amber-300 bg-amber-50 p-6">
            <h2 className="text-2xl font-black text-amber-950">CURSOS PENDIENTES DE REVISIÓN</h2>
            <div className="mt-4 space-y-3">{courses.filter((course) => course.review_status === "pending_review").map((course) => {const proposed=course.pending_changes;const owner=proposed&&typeof proposed==="object"?String((proposed as Record<string,unknown>)._submitted_by_teacher_id??""):"";const author=teachers.find(teacher=>teacher.id===owner);const fields=changedFields(course);return <article key={course.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4"><div><b>{course.title || "Curso sin título"}</b><p className="text-sm text-slate-600">{course.status==="published"?"Modificaciones pendientes":"Curso pendiente"} · {author?.name??"Docente asignado"} · Enviado {course.submitted_at ? new Date(course.submitted_at).toLocaleDateString("es-AR") : "para revisión"}</p>{fields.length?<p className="mt-1 text-sm text-slate-600">Campos modificados: {fields.join(", ")}.</p>:null}{proposed&&Number(proposed.price_amount)!==Number(course.price_amount)?<p className="mt-1 text-sm font-bold text-violet-800">Precio publicado: {course.currency} {course.price_amount} → Propuesto: {proposed.currency??course.currency} {proposed.price_amount}</p>:null}</div><div className="flex flex-wrap gap-2"><button onClick={() => editCourse(course)} className="rounded-full border px-4 py-2 font-bold">Comparar y revisar</button><button onClick={() => void reviewCourse(course.id, "approve")} className="rounded-full bg-emerald-700 px-4 py-2 font-bold text-white">Aprobar cambios</button><button onClick={() => void reviewCourse(course.id, "return")} className="rounded-full bg-amber-200 px-4 py-2 font-bold">Rechazar / devolver</button></div></article>})}</div>
          </section>
        )}
        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black">Cursos</h2>
            <button
              onClick={newCourse}
              className="rounded-full bg-violet-800 px-5 py-3 font-black text-white"
            >
              + Nuevo curso
            </button>
          </div>
          <div className="mt-4 overflow-x-auto rounded-2xl bg-white">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b bg-violet-50">
                  {[
                    "Curso",
                    "Estado",
                    "Visible",
                    "Destacado",
                    "Orden",
                    "Acciones",
                  ].map((label) => (
                    <th key={label} className="p-4">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {courses.map((row) => (
                  <tr key={row.id} className="border-b">
                    <td className="flex items-center gap-3 p-4">
                      <CourseThumbnail url={row.cover_url} alt={row.cover_alt || row.title} />
                      <b>{row.title || "Curso sin título"}</b>
                    </td>
                    <td className="p-4">{row.status === "published" ? "Publicado" : row.status === "draft" ? "Borrador" : "Próximamente"}</td>
                    <td className="p-4">
                      <button
                        onClick={() => quick(row, { visible: !row.visible })}
                      >
                        {row.visible ? "Sí" : "No"}
                      </button>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => quick(row, { featured: !row.featured })}
                      >
                        {row.featured ? "Sí" : "No"}
                      </button>
                    </td>
                    <td className="p-4">{row.display_order}</td>
                    <td className="space-x-3 p-4">
                      <button
                        onClick={() => editCourse(row)}
                        className="font-bold text-violet-800"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() =>
                          quick(row, {
                            status:
                              row.status === "published"
                                ? "draft"
                                : "published",
                          })
                        }
                        className="font-bold"
                      >
                        {row.status === "published"
                          ? "Despublicar"
                          : "Publicar"}
                      </button>
                      <button
                        onClick={() => remove(row.id)}
                        className="font-bold text-red-700"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {editing && (
          <div className="fixed inset-0 z-[150] overflow-y-auto bg-black/55 p-3 sm:p-6">
            <div className="mx-auto max-w-5xl rounded-3xl bg-white p-5 sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black text-violet-950">
                  {editing.id ? "Editar curso" : "Nuevo curso"}
                </h2>
                <button
                  onClick={() => setEditing(null)}
                  className="h-11 w-11 rounded-full border text-xl"
                >
                  ✕
                </button>
              </div>
              <div className="mt-7 space-y-6">
                <section className="rounded-2xl border border-violet-100 p-5">
                  <h3 className="text-lg font-black text-violet-950">
                    Información principal
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-bold">
                      Título
                      <input
                        value={editing.title}
                        onChange={(e) =>
                          setEditing({ ...editing, title: e.target.value })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Slug
                      <input
                        value={editing.slug}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            slug: e.target.value.toLowerCase(),
                          })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold sm:col-span-2">
                      Subtítulo / descripción breve
                      <textarea
                        value={editing.short_description}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            short_description: e.target.value,
                          })
                        }
                        className={`${input} min-h-24`}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Categoría
                      <select
                        value={editing.category_id ?? ""}
                        onChange={(event) => {
                          const category = courseCategories.find((item) => item.id === event.target.value);
                          setEditing({ ...editing, category_id: event.target.value || null, categories: category ? [category.name] : [] });
                        }}
                        className={input}
                      >
                        <option value="">Sin categoría</option>
                        {courseCategories.filter((category) => category.active || category.id === editing.category_id).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-bold">
                      Texto alternativo
                      <input
                        value={editing.cover_alt}
                        onChange={(e) =>
                          setEditing({ ...editing, cover_alt: e.target.value })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Orden
                      <input
                        type="number"
                        value={editing.display_order}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            display_order: Number(e.target.value),
                          })
                        }
                        className={input}
                      />
                    </label>
                  </div>
                  <div className="mt-4"><p className="text-sm font-black text-violet-950">Imagen principal</p><p className="mt-1 text-sm font-semibold text-violet-700">Tamaño recomendado: 1600 × 900 px (16:9)</p><p className="mt-1 text-xs text-slate-500">La vista previa muestra cómo se verá completa, sin recortes ni deformaciones.</p><div className="mt-3"><CourseThumbnail url={editing.cover_url} alt={editing.cover_alt || "Vista previa del curso"} large/></div><div className="mt-3 flex flex-wrap gap-2"><label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-violet-800 px-5 py-2 text-sm font-black text-white">{editing.cover_url ? "Cambiar imagen" : "+ Agregar imagen"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(event) => event.target.files?.[0] && void upload(event.target.files[0])}/></label>{editing.cover_url ? <button type="button" onClick={() => void removeImage()} className="min-h-11 rounded-full border border-red-200 px-5 py-2 text-sm font-black text-red-700">Eliminar imagen</button> : null}</div></div>
                </section>
                <section className="rounded-2xl border border-violet-100 p-5">
                  <h3 className="text-lg font-black text-violet-950">
                    Información del curso
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <label className="text-sm font-bold">
                      Nivel
                      <input
                        value={editing.detail_content.level}
                        onChange={(e) =>
                          changeDetail({ level: e.target.value })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Duración estimada
                      <input
                        value={editing.detail_content.duration}
                        onChange={(e) =>
                          changeDetail({ duration: e.target.value })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Cantidad de módulos
                      <input
                        type="number"
                        min="0"
                        value={editing.detail_content.module_count}
                        onChange={(e) =>
                          changeDetail({ module_count: Number(e.target.value) })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Modalidad
                      <input
                        value={editing.detail_content.modality}
                        onChange={(e) =>
                          changeDetail({ modality: e.target.value })
                        }
                        className={input}
                      />
                    </label>
                  </div>
                  <label className="mt-4 block text-sm font-bold">
                    Sobre este curso
                    <textarea
                      value={editing.detail_content.about}
                      onChange={(e) => changeDetail({ about: e.target.value })}
                      className={`${input} min-h-40`}
                    />
                  </label>
                </section>
                <section className="rounded-2xl border border-violet-100 p-5">
                  <h3 className="text-lg font-black text-violet-950">
                    Video introductorio
                  </h3>
                  <label className="mt-3 block text-sm font-bold">
                    URL de YouTube
                    <input
                      value={editing.detail_content.youtube_url}
                      onChange={(e) =>
                        changeDetail({ youtube_url: e.target.value })
                      }
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={input}
                    />
                  </label>
                  {editing.detail_content.youtube_url &&
                    !getYouTubeVideoId(editing.detail_content.youtube_url) && (
                      <p className="mt-2 text-sm font-bold text-red-700">
                        La URL de YouTube no es válida.
                      </p>
                    )}
                  {editing.detail_content.youtube_url && getYouTubeVideoId(editing.detail_content.youtube_url) ? <iframe className="mt-4 aspect-video w-full max-w-2xl rounded-2xl" src={`https://www.youtube-nocookie.com/embed/${getYouTubeVideoId(editing.detail_content.youtube_url)}`} title="Vista previa del video introductorio" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/> : null}
                </section>
                <section className="rounded-2xl border border-violet-100 p-5">
                  <h3 className="text-lg font-black text-violet-950">
                    Precio y acceso
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-bold">
                      Tipo de acceso
                      <select
                        value={editing.access_type}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            access_type: e.target.value as CourseAccessType,
                          })
                        }
                        className={input}
                      >
                        <option value="free">Gratis</option>
                        <option value="paid">Pago individual</option>
                        <option value="membership">
                          Incluido en membresía
                        </option>
                        <option value="paid_membership">
                          Pago individual + membresía
                        </option>
                      </select>
                    </label>
                    <label className="text-sm font-bold">
                      Precio
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editing.price_amount}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            price_amount: Number(e.target.value),
                          })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Moneda
                      <input
                        value={editing.currency}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            currency: e.target.value.toUpperCase(),
                          })
                        }
                        className={input}
                      />
                    </label>
                    <label className="text-sm font-bold">
                      Texto adicional
                      <input
                        value={editing.access_text ?? ""}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            access_text: e.target.value,
                          })
                        }
                        className={input}
                      />
                    </label>
                  </div>
                </section>
                <ListEditor
                  title="Qué vas a aprender"
                  values={editing.detail_content.learning_outcomes}
                  onChange={(values) =>
                    changeDetail({ learning_outcomes: values })
                  }
                />
                <ListEditor
                  title="Qué vas a desarrollar"
                  values={editing.detail_content.skills}
                  onChange={(values) => changeDetail({ skills: values })}
                />
                <ModulesEditor
                  modules={editing.detail_content.modules}
                  onChange={(modules) =>
                    changeDetail({ modules, module_count: modules.length })
                  }
                />
                <section className="rounded-2xl border border-violet-100 p-5">
                  <h3 className="text-lg font-black text-violet-950">
                    Docente
                  </h3>
                  <select
                    value={editing.teacher_id ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        teacher_id: e.target.value || null,
                        teacher_ids: e.target.value ? Array.from(new Set([e.target.value, ...editing.teacher_ids])) : editing.teacher_ids,
                      })
                    }
                    className={`${input} mt-4`}
                  >
                    <option value="">Seleccionar docente</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name} · {teacher.profession}
                      </option>
                    ))}
                  </select>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {teachers.map((teacher) => {
                      const checked = editing.teacher_ids.includes(teacher.id);
                      return <label key={teacher.id} className="flex min-h-12 items-center gap-3 rounded-xl bg-violet-50 px-4 font-bold"><input type="checkbox" checked={checked} onChange={(event) => { const teacher_ids = event.target.checked ? Array.from(new Set([...editing.teacher_ids, teacher.id])) : editing.teacher_ids.filter((id) => id !== teacher.id); setEditing({ ...editing, teacher_ids, teacher_id: teacher_ids[0] ?? null }); }} className="h-5 w-5 accent-violet-700"/><span>{teacher.name}<small className="ml-2 font-normal text-slate-500">{teacher.profession}</small></span></label>;
                    })}
                  </div>
                </section>
                <section className="rounded-2xl border border-violet-100 p-5">
                  <h3 className="text-lg font-black text-violet-950">
                    Publicación
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-5">
                    <label className="font-bold">
                      Estado{" "}
                      <select
                        value={editing.status}
                        onChange={(e) =>
                          setEditing({ ...editing, status: e.target.value })
                        }
                        className="ml-2 rounded-lg border p-2"
                      >
                        <option value="draft">Borrador</option>
                        <option value="published">Publicado</option>
                        <option value="coming_soon">Próximamente</option>
                      </select>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={editing.visible}
                        onChange={(e) =>
                          setEditing({ ...editing, visible: e.target.checked })
                        }
                      />{" "}
                      Visible
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={editing.featured}
                        onChange={(e) =>
                          setEditing({ ...editing, featured: e.target.checked })
                        }
                      />{" "}
                      Destacado
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={editing.show_on_home}
                        onChange={(e) =>
                          setEditing({ ...editing, show_on_home: e.target.checked })
                        }
                      />{" "}
                      Mostrar en Inicio
                    </label>
                    <label>
                      Orden en Inicio
                      <input
                        type="number"
                        min={0}
                        value={editing.home_sort_order}
                        onChange={(e) =>
                          setEditing({ ...editing, home_sort_order: Number(e.target.value) })
                        }
                        className="ml-2 w-20 rounded-lg border p-2"
                      />
                    </label>
                  </div>
                </section>
                <section className="rounded-2xl border border-violet-200 bg-violet-50 p-5 text-center">
                  <h3 className="text-xl font-black text-violet-950">
                    Preparar Aula del alumno
                  </h3>
                  <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
                    Guarda el borrador, confirma su ID y sincroniza los módulos
                    del Programa sin salir del editor.
                  </p>
                  <button
                    disabled={busy}
                    onClick={() => void saveCourse(false)}
                    className="mt-4 min-h-12 rounded-full bg-violet-800 px-7 py-3 font-black text-white disabled:opacity-50"
                  >
                    {busy
                      ? "Guardando…"
                      : "Guardar cambios y continuar al Aula"}
                  </button>
                </section>
                <section className="rounded-2xl border border-violet-200 bg-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-lg font-black text-violet-950">
                        ¿Este curso tiene evaluación/cuestionario?
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        Deshabilitar la evaluación la oculta en el Aula, pero conserva todas las preguntas cargadas.
                      </p>
                    </div>
                    <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-full bg-violet-50 px-4 py-2 font-black text-violet-900">
                      <input
                        type="checkbox"
                        checked={editing.quiz_enabled}
                        onChange={(event) => setEditing({ ...editing, quiz_enabled: event.target.checked })}
                        className="h-5 w-5 accent-violet-700"
                      />
                      Cuestionario habilitado: {editing.quiz_enabled ? "Sí" : "No"}
                    </label>
                  </div>
                </section>
                <section className="rounded-2xl border border-violet-200 bg-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-lg font-black text-violet-950">Certificado de finalización</h3><p className="mt-1 text-sm text-slate-600">Controla si el curso muestra y permite emitir certificado.</p></div><label className="inline-flex min-h-11 items-center gap-3 rounded-full bg-violet-50 px-4 py-2 font-black text-violet-900"><input type="checkbox" checked={editing.certificate_enabled} onChange={(event) => setEditing({ ...editing, certificate_enabled: event.target.checked })} className="h-5 w-5 accent-violet-700"/>Certificado: {editing.certificate_enabled ? "Sí" : "No"}</label></div>
                </section>
                <ClassroomEditor
                  courseId={editing.id}
                  modules={editing.detail_content.modules}
                  quizEnabled={editing.quiz_enabled}
                  onSave={() => void saveCourse(false)}
                  busy={busy}
                  onChange={(modules) =>
                    changeDetail({ modules, module_count: modules.length })
                  }
                  setMessage={setMessage}
                />
              </div>
              <div className="sticky bottom-0 mt-8 flex justify-end gap-3 border-t bg-white py-4">
                <button
                  onClick={() => setEditing(null)}
                  className="rounded-full border px-5 py-3"
                >
                  Cancelar
                </button>
                <button
                  disabled={busy}
                  onClick={() => void saveCourse(true)}
                  className="rounded-full bg-violet-800 px-7 py-3 font-black text-white disabled:opacity-50"
                >
                  {busy ? "Guardando…" : "Guardar curso"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
