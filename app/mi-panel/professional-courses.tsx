"use client";
/* eslint-disable react-hooks/set-state-in-effect,react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import {
  createEmptyCourseDetail,
  createEmptyModule,
  normalizeCourseDetail,
  type CourseMaterial,
  type CourseDetailContent,
} from "../lib/course-content";
import { professionalSupabase } from "../lib/professional-supabase";
import { QuizEditor } from "../admin/cursos/quiz-editor";

type Course = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  cover_url: string;
  cover_path: string | null;
  cover_alt: string;
  categories: string[];
  category_id: string | null;
  detail_content: CourseDetailContent;
  quiz_enabled: boolean;
  certificate_enabled: boolean;
  access_type: "free"|"paid"|"membership"|"paid_membership";
  currency: string;
  price_amount: number;
  discount_percent: number|null;
  included_plan: string|null;
  access_text: string|null;
  status: string;
  review_status?: string;
  review_note?: string | null;
  pending_changes?: Partial<Course> | null;
};
const field = "mt-1 w-full rounded-xl border border-violet-200 p-3";
const empty = (): Course => ({
  id: "",
  slug: "",
  title: "",
  short_description: "",
  cover_url: "",
  cover_path: null,
  cover_alt: "",
  categories: [],
  category_id: null,
  detail_content: createEmptyCourseDetail(),
  quiz_enabled: false,
  certificate_enabled: true,
  access_type:"paid",
  currency:"ARS",
  price_amount:0,
  discount_percent:null,
  included_plan:null,
  access_text:null,
  status: "draft",
  review_status: "draft",
  pending_changes: null,
});
const statusLabel = (course: Course) =>
  course.review_status === "pending_review"
    ? course.status==="published"?"Modificaciones pendientes de aprobación":"Pendiente de revisión"
    : course.review_status === "changes_requested"
      ? "Correcciones solicitadas"
      : course.status === "published"
        ? "Publicado"
        : "Borrador";

export function ProfessionalCourses() {
  const [courses, setCourses] = useState<Course[]>([]),
    [courseCategories, setCourseCategories] = useState<Array<{ id: string; name: string }>>([]),
    [editing, setEditing] = useState<Course | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [materialDrafts, setMaterialDrafts] = useState<
      Record<string, { type: "video" | "link"; title: string; url: string }>
    >({});
  async function token() {
    return (await professionalSupabase().auth.getSession()).data.session
      ?.access_token;
  }
  async function call(url: string, init: RequestInit = {}) {
    const access = await token();
    const response = await fetch(url, {
      ...init,
      headers: { authorization: `Bearer ${access}`, ...init.headers },
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok)
      throw new Error(json.error ?? "No se pudo completar la operación.");
    return json;
  }
  async function load() {
    try {
      const [json, categoryResponse] = await Promise.all([
        call("/api/professional/courses", { cache: "no-store" }),
        fetch("/api/categories?section=cursos", { cache: "no-store" }).then((response) => response.json()),
      ]);
      setCourseCategories(categoryResponse.categories ?? []);
      setCourses(
        (json.courses ?? []).map((course: Course) => {
          const draft =
            course.pending_changes && typeof course.pending_changes === "object"
              ? course.pending_changes
              : {};
          return {
            ...course,
            ...draft,
            id: course.id,
            status: course.status,
            review_status: course.review_status,
            review_note: course.review_note,
            detail_content: normalizeCourseDetail(
              draft.detail_content ?? course.detail_content,
              true,
            ),
          };
        }),
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los cursos.",
      );
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function save() {
    if (!editing) return;
    setBusy(true);
    setMessage("");
    try {
      await call("/api/professional/courses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(editing),
      });
      setMessage("Curso enviado a revisión administrativa.");
      setEditing(null);
      await load();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo guardar.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function upload(file: File) {
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      const json = await call("/api/professional/course-image", {
        method: "POST",
        body: form,
      });
      setEditing((current) =>
        current
          ? { ...current, cover_url: json.url, cover_path: json.path }
          : current,
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo subir la imagen.",
      );
    } finally {
      setBusy(false);
    }
  }
  function detail(patch: Partial<CourseDetailContent>) {
    setEditing((current) =>
      current
        ? {
            ...current,
            detail_content: { ...current.detail_content, ...patch },
          }
        : current,
    );
  }
  function patchModule(index: number, patch: Record<string, unknown>) {
    if (!editing) return;
    detail({
      modules: editing.detail_content.modules.map((module, moduleIndex) =>
        moduleIndex === index ? { ...module, ...patch } : module,
      ),
    });
  }
  function setMaterials(index: number, materials: CourseMaterial[]) {
    patchModule(
      index,
      {
        materials: materials.map((material, position) => ({
          ...material,
          position,
        })),
      },
    );
  }
  async function uploadMaterial(moduleIndex: number, file: File) {
    if (!editing?.id) {
      setMessage(
        "Enviá primero el curso y volvé a abrirlo para cargar archivos privados.",
      );
      return;
    }
    const courseModule = editing.detail_content.modules[moduleIndex];
    if (!courseModule.id) {
      setMessage("Guardá el curso antes de cargar materiales en este módulo.");
      return;
    }
    const moduleId = courseModule.id;
    const materials = courseModule.materials ?? [];
    setBusy(true);
    setMessage("");
    try {
      const form = new FormData();
      form.set("courseId", editing.id);
      form.set("moduleId", moduleId);
      form.set("position", String(materials.length));
      form.set("file", file);
      const json = await call("/api/professional/course-material-draft", {
        method: "POST",
        body: form,
      });
      setMaterials(moduleIndex, [...materials, json.material]);
      setMessage("Material cargado. Enviá el curso a revisión para publicarlo.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo cargar el material.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function addExternalMaterial(moduleIndex: number) {
    if (!editing?.id) {
      setMessage(
        "Enviá primero el curso y volvé a abrirlo para agregar materiales.",
      );
      return;
    }
    const courseModule = editing.detail_content.modules[moduleIndex];
    if (!courseModule.id) {
      setMessage("Guardá el curso antes de agregar materiales en este módulo.");
      return;
    }
    const moduleId = courseModule.id;
    const materials = courseModule.materials ?? [];
    const draft = materialDrafts[moduleId] ?? {
      type: "link" as const,
      title: "",
      url: "",
    };
    setBusy(true);
    setMessage("");
    try {
      const json = await call("/api/professional/course-material-draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          courseId: editing.id,
          moduleId,
          materialType: draft.type,
          title: draft.title,
          url: draft.url,
          position: materials.length,
        }),
      });
      setMaterials(moduleIndex, [...materials, json.material]);
      setMaterialDrafts((current) => ({
        ...current,
        [moduleId]: { type: "link", title: "", url: "" },
      }));
      setMessage("Material agregado. Enviá el curso a revisión para publicarlo.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo agregar el enlace.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!editing)
    return (
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-3xl font-black text-violet-950">MIS CURSOS</h2>
            <p className="mt-1 text-slate-600">
              Cursos asignados y propuestas creadas por vos.
            </p>
          </div>
          <button
            onClick={() => setEditing(empty())}
            className="rounded-full bg-violet-800 px-5 py-3 font-black text-white"
          >
            + NUEVO CURSO
          </button>
        </div>
        {message && (
          <p className="mt-4 rounded-xl bg-violet-50 p-3 font-bold text-violet-900">
            {message}
          </p>
        )}
        <div className="mt-5 grid gap-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-5"
            >
              <div>
                <b className="text-lg">{course.title}</b>
                <p className="text-sm text-slate-500">{statusLabel(course)}</p>
                {course.review_note && (
                  <p className="mt-1 text-sm font-bold text-amber-700">
                    {course.review_note}
                  </p>
                )}
              </div>
              <button
                onClick={() => setEditing(course)}
                className="font-black text-violet-800"
              >
                Editar
              </button>
            </article>
          ))}
          {!courses.length && (
            <p className="rounded-2xl border border-dashed p-8 text-center text-slate-500">
              Todavía no tenés cursos asignados.
            </p>
          )}
        </div>
      </section>
    );
  return (
    <section className="mt-8 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-violet-950">
          {editing.id ? "Editar curso" : "Nuevo curso"}
        </h2>
        <button
          onClick={() => setEditing(null)}
          className="rounded-full border px-4 py-2 font-bold"
        >
          Cerrar
        </button>
      </div>
      {message && (
        <p className="rounded-xl bg-red-50 p-3 font-bold text-red-800">
          {message}
        </p>
      )}
      <div className="grid gap-4 rounded-3xl bg-white p-6 shadow-sm sm:grid-cols-2">
        <label className="font-bold">
          Título
          <input
            value={editing.title}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            className={field}
          />
        </label>
        <label className="font-bold">
          Slug
          <input
            value={editing.slug}
            onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
            className={field}
          />
        </label>
        <label className="font-bold sm:col-span-2">
          Descripción
          <textarea
            value={editing.short_description}
            onChange={(e) =>
              setEditing({ ...editing, short_description: e.target.value })
            }
            className={`${field} min-h-24`}
          />
        </label>
        <label className="font-bold">
          Categoría
          <select
            value={editing.category_id ?? ""}
            onChange={(event) => {
              const category = courseCategories.find((item) => item.id === event.target.value);
              setEditing({ ...editing, category_id: event.target.value || null, categories: category ? [category.name] : [] });
            }}
            className={field}
          >
            <option value="">Sin categoría</option>
            {courseCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="font-bold">
          Tipo de acceso
          <select value={editing.access_type} onChange={(event)=>setEditing({...editing,access_type:event.target.value as Course["access_type"]})} className={field}>
            <option value="free">Gratis</option><option value="paid">Pago</option><option value="membership">Incluido en membresía</option><option value="paid_membership">Pago e incluido en membresía</option>
          </select>
        </label>
        <label className="font-bold">
          Moneda
          <select value={editing.currency} onChange={(event)=>setEditing({...editing,currency:event.target.value})} className={field}><option value="ARS">ARS</option><option value="USD">USD</option></select>
        </label>
        <label className="font-bold">
          Precio
          <input type="number" min="0" step="0.01" value={editing.price_amount} onChange={(event)=>setEditing({...editing,price_amount:Number(event.target.value)})} className={field}/>
        </label>
        <label className="font-bold">
          Portada
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              e.target.files?.[0] && void upload(e.target.files[0])
            }
            className={field}
          />
          <small className="mt-1 block font-normal">
            Tamaño recomendado: 1600 × 900 px (16:9)
          </small>
        </label>
        <label className="font-bold">
          Texto alternativo
          <input
            value={editing.cover_alt}
            onChange={(e) =>
              setEditing({ ...editing, cover_alt: e.target.value })
            }
            className={field}
          />
        </label>
        <label className="font-bold">
          Nivel
          <input
            value={editing.detail_content.level}
            onChange={(e) => detail({ level: e.target.value })}
            className={field}
          />
        </label>
        <label className="font-bold">
          Duración
          <input
            value={editing.detail_content.duration}
            onChange={(e) => detail({ duration: e.target.value })}
            className={field}
          />
        </label>
        <label className="font-bold sm:col-span-2">
          Información general
          <textarea
            value={editing.detail_content.about}
            onChange={(e) => detail({ about: e.target.value })}
            className={`${field} min-h-32`}
          />
        </label>
        <Lines
          label="Qué vas a aprender"
          values={editing.detail_content.learning_outcomes}
          set={(learning_outcomes) => detail({ learning_outcomes })}
        />
        <Lines
          label="Qué vas a desarrollar"
          values={editing.detail_content.skills}
          set={(skills) => detail({ skills })}
        />
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-black">Programa y Aula</h3>
          <button
            onClick={() =>
              detail({
                modules: [
                  ...editing.detail_content.modules,
                  createEmptyModule(),
                ],
              })
            }
            className="font-black text-violet-800"
          >
            + Módulo
          </button>
        </div>
        {editing.detail_content.modules.map((module, index) => (
          <article
            key={module.id ?? index}
            className="mt-4 rounded-2xl bg-violet-50 p-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                aria-label="Título del módulo"
                placeholder="Título del módulo"
                value={module.title}
                onChange={(e) =>
                  detail({
                    modules: editing.detail_content.modules.map((item, i) =>
                      i === index ? { ...item, title: e.target.value } : item,
                    ),
                  })
                }
                className={field}
              />
              <input
                aria-label="Duración"
                placeholder="Duración"
                value={module.duration}
                onChange={(e) =>
                  detail({
                    modules: editing.detail_content.modules.map((item, i) =>
                      i === index
                        ? { ...item, duration: e.target.value }
                        : item,
                    ),
                  })
                }
                className={field}
              />
              <input
                aria-label="Video"
                placeholder="URL de video"
                value={module.video_url ?? ""}
                onChange={(e) =>
                  detail({
                    modules: editing.detail_content.modules.map((item, i) =>
                      i === index
                        ? { ...item, video_url: e.target.value }
                        : item,
                    ),
                  })
                }
                className={field}
              />
              <textarea
                aria-label="Temas"
                placeholder="Temas, uno por línea"
                value={module.topics.join("\n")}
                onChange={(e) =>
                  detail({
                    modules: editing.detail_content.modules.map((item, i) =>
                      i === index
                        ? { ...item, topics: e.target.value.split("\n") }
                        : item,
                    ),
                  })
                }
                className={`${field} min-h-24 sm:col-span-2`}
              />
            </div>
            <div className="mt-4 rounded-2xl border border-violet-200 bg-white p-4">
              <h4 className="font-black text-violet-950">Materiales de la clase</h4>
              <p className="mt-1 text-sm text-slate-600">
                Podés combinar videos, PDF, imágenes y enlaces, y ordenar cada
                material individualmente.
              </p>
              <div className="mt-3 space-y-2">
                {(module.materials ?? []).map((material, materialIndex) => (
                  <div
                    key={material.id}
                    className="rounded-xl border border-violet-100 p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-violet-100 px-2 py-1 text-xs font-black uppercase text-violet-800">
                        {material.material_type === "link"
                          ? "Enlace"
                          : material.material_type}
                      </span>
                      <input
                        aria-label="Título o descripción del material"
                        value={material.title}
                        onChange={(event) =>
                          setMaterials(
                            index,
                            (module.materials ?? []).map((item, itemIndex) =>
                              itemIndex === materialIndex
                                ? { ...item, title: event.target.value }
                                : item,
                            ),
                          )
                        }
                        className="min-w-48 flex-1 rounded-lg border border-violet-100 px-3 py-2"
                      />
                      <button
                        type="button"
                        disabled={materialIndex === 0}
                        onClick={() => {
                          const next = [...(module.materials ?? [])];
                          [next[materialIndex - 1], next[materialIndex]] = [
                            next[materialIndex],
                            next[materialIndex - 1],
                          ];
                          setMaterials(index, next);
                        }}
                        className="rounded-lg border px-2 py-1 disabled:opacity-30"
                        aria-label="Mover material hacia arriba"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={
                          materialIndex === (module.materials ?? []).length - 1
                        }
                        onClick={() => {
                          const next = [...(module.materials ?? [])];
                          [next[materialIndex], next[materialIndex + 1]] = [
                            next[materialIndex + 1],
                            next[materialIndex],
                          ];
                          setMaterials(index, next);
                        }}
                        className="rounded-lg border px-2 py-1 disabled:opacity-30"
                        aria-label="Mover material hacia abajo"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setMaterials(
                            index,
                            (module.materials ?? []).filter(
                              (_, itemIndex) => itemIndex !== materialIndex,
                            ),
                          )
                        }
                        className="font-bold text-red-700"
                      >
                        Eliminar
                      </button>
                    </div>
                    <p className="mt-1 break-all text-xs text-slate-500">
                      {material.file_name ?? material.external_url}
                    </p>
                  </div>
                ))}
                {!(module.materials ?? []).length && (
                  <p className="text-sm text-slate-500">
                    Todavía no hay materiales agregados.
                  </p>
                )}
              </div>
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                <label className="rounded-xl border border-dashed border-violet-300 p-3 text-sm font-bold">
                  Subir PDF o imágenes
                  <input
                    type="file"
                    multiple
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    disabled={busy}
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []);
                      void (async () => {
                        for (const file of files) await uploadMaterial(index, file);
                      })();
                      event.target.value = "";
                    }}
                    className="mt-2 block w-full text-sm font-normal"
                  />
                  <small className="mt-1 block font-normal text-slate-500">
                    PDF hasta 15 MB. JPG, PNG o WebP hasta 8 MB.
                  </small>
                </label>
                <div className="rounded-xl border border-violet-200 p-3">
                  <div className="grid gap-2 sm:grid-cols-[110px_1fr]">
                    <select
                      value={materialDrafts[module.id ?? String(index)]?.type ?? "link"}
                      onChange={(event) =>
                        setMaterialDrafts((current) => ({
                          ...current,
                          [module.id ?? String(index)]: {
                            type: event.target.value as "video" | "link",
                            title:
                              current[module.id ?? String(index)]?.title ?? "",
                            url: current[module.id ?? String(index)]?.url ?? "",
                          },
                        }))
                      }
                      className="rounded-lg border p-2"
                    >
                      <option value="video">Video</option>
                      <option value="link">Enlace</option>
                    </select>
                    <input
                      placeholder="Título o descripción"
                      value={
                        materialDrafts[module.id ?? String(index)]?.title ?? ""
                      }
                      onChange={(event) =>
                        setMaterialDrafts((current) => ({
                          ...current,
                          [module.id ?? String(index)]: {
                            type:
                              current[module.id ?? String(index)]?.type ?? "link",
                            title: event.target.value,
                            url: current[module.id ?? String(index)]?.url ?? "",
                          },
                        }))
                      }
                      className="rounded-lg border p-2"
                    />
                  </div>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={
                      materialDrafts[module.id ?? String(index)]?.url ?? ""
                    }
                    onChange={(event) =>
                      setMaterialDrafts((current) => ({
                        ...current,
                        [module.id ?? String(index)]: {
                          type:
                            current[module.id ?? String(index)]?.type ?? "link",
                          title:
                            current[module.id ?? String(index)]?.title ?? "",
                          url: event.target.value,
                        },
                      }))
                    }
                    className="mt-2 w-full rounded-lg border p-2"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void addExternalMaterial(index)}
                    className="mt-2 rounded-full bg-violet-800 px-4 py-2 text-sm font-black text-white disabled:opacity-50"
                  >
                    Agregar material
                  </button>
                </div>
              </div>
            </div>
            {editing.quiz_enabled && (
              <QuizEditor
                questions={module.quiz ?? []}
                onChange={(quiz) =>
                  detail({
                    modules: editing.detail_content.modules.map((item, i) =>
                      i === index ? { ...item, quiz } : item,
                    ),
                  })
                }
                onSave={() => void save()}
                busy={busy}
                setMessage={setMessage}
              />
            )}
            <button
              onClick={() =>
                detail({
                  modules: editing.detail_content.modules.filter(
                    (_, i) => i !== index,
                  ),
                })
              }
              className="mt-3 font-bold text-red-700"
            >
              Eliminar módulo
            </button>
          </article>
        ))}
      </div>
      <label className="flex min-h-14 items-center gap-3 rounded-2xl border bg-white p-5 font-black">
        <input
          type="checkbox"
          checked={editing.certificate_enabled}
          onChange={(event) =>
            setEditing({ ...editing, certificate_enabled: event.target.checked })
          }
          className="h-5 w-5 accent-violet-700"
        />
        Certificado de finalización: {editing.certificate_enabled ? "SÍ" : "NO"}
      </label>
      <label className="flex min-h-14 items-center gap-3 rounded-2xl border bg-white p-5 font-black">
        <input
          type="checkbox"
          checked={editing.quiz_enabled}
          onChange={(e) =>
            setEditing({ ...editing, quiz_enabled: e.target.checked })
          }
          className="h-5 w-5 accent-violet-700"
        />
        ¿Este curso tiene evaluación/cuestionario?{" "}
        {editing.quiz_enabled ? "Sí" : "No"}
      </label>
      <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
        Al guardar, el curso quedará <b>PENDIENTE DE REVISIÓN</b>. La
        publicación y visibilidad son exclusivas de Administración.
      </div>
      <button
        disabled={busy}
        onClick={() => void save()}
        className="rounded-full bg-violet-800 px-7 py-3 font-black text-white disabled:opacity-50"
      >
        {busy ? "Guardando…" : "Enviar a revisión"}
      </button>
    </section>
  );
}

function Lines({
  label,
  values,
  set,
}: {
  label: string;
  values: string[];
  set: (value: string[]) => void;
}) {
  return (
    <label className="font-bold">
      {label}
      <textarea
        value={values.join("\n")}
        onChange={(event) => set(event.target.value.split("\n"))}
        className={`${field} min-h-32`}
        placeholder="Un ítem por línea"
      />
    </label>
  );
}
