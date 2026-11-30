"use client";
/* eslint-disable react-hooks/exhaustive-deps, @next/next/no-assign-module-variable, @next/next/no-img-element */
import { useEffect, useMemo, useState } from "react";
import { getYouTubeEmbedUrl } from "../../../lib/course-content";
import { studentSupabase } from "../../../lib/student-supabase";

type Question = { id: string; prompt: string; choices: string[] };
type Material = {
  id: string;
  title: string;
  file_name: string;
  mime_type: string;
  material_type: "video" | "pdf" | "image" | "link";
  position: number;
};
type Module = {
  id: string;
  position: number;
  title: string;
  duration: string;
  topics: string[];
  video_url: string | null;
  materials: Material[];
  locked: boolean;
  completed: boolean;
  approved: boolean;
  best_score: number;
  questions: Question[];
};
type Payload = {
  course: { slug: string; title: string; quiz_enabled: boolean };
  modules: Module[];
  completed: number;
  total: number;
  percentage: number;
};

export function StudentClassroom({ slug }: { slug: string }) {
  const [data, setData] = useState<Payload | null>(null),
    [error, setError] = useState(""),
    [active, setActive] = useState(""),
    [answers, setAnswers] = useState<number[]>([]),
    [result, setResult] = useState<{
      score: number;
      total: number;
      percentage: number;
      approved: boolean;
      results: boolean[];
    } | null>(null),
    [quizOpen, setQuizOpen] = useState(false),
    [materialPreviews, setMaterialPreviews] = useState<Record<string,string>>({}),
    [savingModule, setSavingModule] = useState(""),
    [token, setToken] = useState("");
  async function load(accessToken?: string) {
    const auth = accessToken ?? token;
    if (!auth) {
      setError(
        "Necesitás iniciar sesión con tu cuenta de alumno para acceder al aula.",
      );
      return;
    }
    const response = await fetch(`/api/classroom/${slug}`, {
        headers: { authorization: `Bearer ${auth}` },
      }),
      body = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        await studentSupabase().auth.signOut({ scope: "local" });
        window.location.replace(`/ingresar?next=${encodeURIComponent(`/cursos/${slug}/aula`)}`);
        return;
      }
      setError(body.error || "No se pudo abrir el aula.");
      return;
    }
    setData(body);
    setError("");
    const firstAvailable = body.modules.find((item: Module) => !item.locked && !item.completed) ?? body.modules[0];
    if (!active && firstAvailable) setAnswers(Array(firstAvailable.questions.length).fill(-1));
    setActive(
      (current) =>
        current ||
        firstAvailable?.id ||
        "",
    );
  }
  useEffect(() => {
    const client = studentSupabase();
    client.auth.getSession().then(({ data: session }) => {
      const value = session.session?.access_token ?? "";
      setToken(value);
      void load(value);
    });
  }, [slug]);
  const module = useMemo(
    () => data?.modules.find((item) => item.id === active),
    [data, active],
  );
  async function submit() {
    if (!module || answers.length !== module.questions.length || answers.some((answer) => answer < 0)) {
      setError("Completá todas las respuestas antes de finalizar.");
      return;
    }
    const response = await fetch(`/api/classroom/${slug}/quiz`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ moduleId: module.id, answers }),
      }),
      body = await response.json();
    if (!response.ok) {
      setError(body.error || "No se pudo corregir el cuestionario.");
      return;
    }
    setResult(body);
    setError("");
    if (body.approved) void load();
  }
  async function previewMaterial(material: Material) {
    if (!module) return;
    const response = await fetch(`/api/classroom/${slug}/material/${module.id}?materialId=${encodeURIComponent(material.id)}`, { headers: { authorization: `Bearer ${token}` } }), body = await response.json();
    if (!response.ok || !body.url) return setError(body.error || "No se pudo abrir el material.");
    if (material.material_type === "image" || material.material_type === "video") setMaterialPreviews((current) => ({ ...current, [material.id]: body.url }));
    else window.open(body.url, "_blank", "noopener,noreferrer");
  }
  function selectModule(next: Module) {
    if (next.locked) return;
    setActive(next.id);
    setAnswers(Array(next.questions.length).fill(-1));
    setResult(null);
    setQuizOpen(false);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function completeModule() {
    if (!module || module.completed || savingModule) return;
    setSavingModule(module.id);
    setError("");
    try {
      const response = await fetch(`/api/classroom/${slug}/progress`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ moduleId: module.id }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(
          body.error || "No pudimos guardar el progreso. Intentá nuevamente.",
        );
      setData((current) =>
        current
          ? {
              ...current,
              completed: body.completed,
              percentage: body.percentage,
              modules: current.modules.map((item, index, modules) => ({
                ...item,
                completed: item.id === module.id ? true : item.completed,
                locked:
                  index > 0
                    ? !(modules[index - 1].id === module.id
                        ? true
                        : modules[index - 1].completed)
                    : false,
              })),
            }
          : current,
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No pudimos guardar el progreso. Intentá nuevamente.",
      );
    } finally {
      setSavingModule("");
    }
  }
  if (error && !data)
    return (
      <main className="min-h-[65vh] bg-[#f8f6fb] px-4 py-16">
        <section className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-black uppercase tracking-[.18em] text-violet-600">
            Aula del alumno
          </p>
          <h1 className="mt-3 text-3xl font-black text-violet-950">
            Acceso protegido
          </h1>
          <p className="mt-4 leading-7 text-slate-600">{error}</p>
        </section>
      </main>
    );
  if (!data || !module)
    return (
      <main className="min-h-[65vh] bg-[#f8f6fb] p-12 text-center font-bold text-violet-950">
        Cargando aula…
      </main>
    );
  const embed = getYouTubeEmbedUrl(module.video_url ?? "");
  const activeIndex = data.modules.findIndex((item) => item.id === module.id);
  const previousModule = activeIndex > 0 ? data.modules[activeIndex - 1] : null;
  const nextModule =
    activeIndex >= 0 && activeIndex < data.modules.length - 1
      ? data.modules[activeIndex + 1]
      : null;
  return (
    <main className="min-h-screen bg-[#f8f6fb] px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-3xl bg-white p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[.18em] text-violet-600">
            {data.course.quiz_enabled ? "Tu progreso" : "Aula del alumno"}
          </p>
          <h1 className="mt-2 text-3xl font-black text-violet-950">
            {data.course.title}
          </h1>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-violet-100">
            <div
              className="h-full bg-violet-700"
              style={{ width: `${data.percentage}%` }}
            />
          </div>
          <p className="mt-2 text-sm font-bold text-violet-800">
            {data.completed} de {data.total} módulos completados ·{" "}
            {data.percentage}%
          </p>
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {data.modules.map((item, index) => (
              <div key={item.id} className="flex min-w-11 flex-col items-center">
                <button
                  disabled={item.locked}
                  onClick={() => selectModule(item)}
                  className={`flex h-11 min-w-11 items-center justify-center rounded-full font-black transition ${item.id === active ? "bg-violet-800 text-white ring-4 ring-violet-200" : item.locked ? "bg-slate-200 text-slate-500" : "bg-violet-100 text-violet-900"}`}
                  aria-label={`Abrir módulo ${index + 1}${item.completed ? ", completado" : ""}`}
                >
                  {item.locked ? "🔒" : index + 1}
                </button>
                <span
                  className={`mt-1 h-5 text-sm font-black text-emerald-600 transition ${item.completed ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
                  aria-hidden={!item.completed}
                >
                  ✓
                </span>
              </div>
            ))}
          </div>
        </header>
        <section className="mt-7 rounded-3xl bg-white p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-[.16em] text-violet-600">
            Módulo {module.position + 1} de {data.total}
          </p>
          <h2 className="mt-2 text-3xl font-black text-violet-950">
            {module.title}
          </h2>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {module.topics.map((topic) => (
              <li key={topic} className="rounded-xl bg-violet-50 p-3 text-sm">
                {topic}
              </li>
            ))}
          </ul>
          {embed ? (
            <iframe
              className="mt-7 aspect-video w-full rounded-2xl"
              src={embed}
              title={`Video de ${module.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : null}
          {module.materials?.length ? (
            <section className="mt-7">
              <h3 className="text-xl font-black text-violet-950">
                Materiales descargables
              </h3>
              <div className="mt-3 grid gap-3">
                {module.materials.map((material) => (
                  <article
                    key={material.id}
                    className="rounded-2xl bg-violet-50 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-black text-violet-950">
                          {material.material_type === "image" ? "🖼️" : material.material_type === "video" ? "▶" : material.material_type === "link" ? "↗" : "📄"} {material.title || material.file_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {material.file_name}
                        </p>
                      </div>
                      <button
                        onClick={() => void previewMaterial(material)}
                        className="min-h-11 rounded-full border border-violet-300 bg-white px-5 py-2 text-sm font-black text-violet-800"
                      >
                        {material.material_type === "pdf" ? "Ver o descargar PDF" : material.material_type === "link" ? "Abrir recurso" : "Vista previa"}
                      </button>
                    </div>
                    {materialPreviews[material.id] && material.material_type === "image" ? <a href={materialPreviews[material.id]} target="_blank" rel="noopener noreferrer" title="Ampliar imagen"><img src={materialPreviews[material.id]} alt={material.title} className="mt-4 max-h-[640px] w-full rounded-xl object-contain"/></a> : null}
                    {materialPreviews[material.id] && material.material_type === "video" ? (()=>{const embed=getYouTubeEmbedUrl(materialPreviews[material.id]);return embed?<iframe src={embed} title={material.title} className="mt-4 aspect-video w-full rounded-xl" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/>:<a href={materialPreviews[material.id]} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block font-bold text-violet-800">Abrir video</a>})() : null}
                  </article>
                ))}
              </div>
            </section>
          ) : null}
          {data.course.quiz_enabled ? <section className="mt-9 rounded-2xl border border-violet-100 bg-violet-50/70 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-2xl font-black text-violet-950">
                  Evaluación del curso
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Cuando estés listo, podés iniciar la evaluación.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuizOpen((current) => !current)}
                className="min-h-11 rounded-full bg-violet-800 px-6 py-3 text-sm font-black text-white"
                aria-expanded={quizOpen}
              >
                {quizOpen ? "Ocultar cuestionario" : "Iniciar cuestionario"}
              </button>
            </div>
            {quizOpen ? <div className="mt-6 border-t border-violet-200 pt-1">
            {module.questions.map((question, index) => (
              <fieldset
                key={question.id}
                className={`mt-5 rounded-2xl border p-5 ${result ? result.results[index] ? "border-emerald-300 bg-emerald-50" : "border-rose-300 bg-rose-50" : "border-transparent bg-violet-50"}`}
              >
                <legend className="px-1 font-black">
                  {index + 1}. {question.prompt}
                </legend>
                <div className="mt-3 space-y-2">
                  {question.choices.map((choice, choiceIndex) => (
                    <label
                      key={choiceIndex}
                      className="flex cursor-pointer gap-3 rounded-xl bg-white p-3"
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={answers[index] === choiceIndex}
                        onChange={() =>
                          setAnswers(
                            answers.map((answer, i) =>
                              i === index ? choiceIndex : answer,
                            ),
                          )
                        }
                      />
                      <span>{choice}</span>
                    </label>
                  ))}
                </div>
                {result ? <p className={`mt-3 text-sm font-black ${result.results[index] ? "text-emerald-800" : "text-rose-800"}`}>{result.results[index] ? "Respuesta correcta ✓" : "Respuesta incorrecta"}</p> : null}
              </fieldset>
            ))}
            {module.questions.length > 0 ? (
              <button
                onClick={submit}
                className="mt-6 rounded-full bg-violet-800 px-7 py-3 font-black text-white"
              >
                Finalizar examen
              </button>
            ) : (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm font-bold text-amber-900">
                El cuestionario todavía no está completo.
              </p>
            )}
            {result ? (
              <div
                className={`mt-6 rounded-2xl p-5 ${result.approved ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}
              >
                <p className="font-black">
                  Resultado · {result.score} / {result.total} respuestas correctas ·{" "}
                  {result.percentage}%
                </p>
                <p className="mt-1 text-xl font-black">
                  {result.approved ? "APROBADO ✓" : "NO APROBADO"}
                </p>
                {!result.approved ? (
                  <p className="mt-2 text-sm">Podés volver a intentarlo.</p>
                ) : null}
              </div>
            ) : null}
            </div> : null}
          </section> : null}
          <nav className="mt-9 flex flex-col gap-3 border-t border-violet-100 pt-6 sm:flex-row sm:items-center sm:justify-between" aria-label="Navegación entre módulos">
            <div>
              {previousModule ? (
                <button
                  type="button"
                  disabled={Boolean(savingModule)}
                  onClick={() => selectModule(previousModule)}
                  className="min-h-11 rounded-full border border-violet-200 bg-white px-5 py-2.5 font-black text-violet-900 transition hover:bg-violet-50 disabled:opacity-50"
                >
                  ← Módulo anterior
                </button>
              ) : null}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {module.completed ? (
                <span className="inline-flex min-h-11 animate-[pulse_600ms_ease-out_1] items-center justify-center rounded-full bg-emerald-50 px-5 py-2.5 font-black text-emerald-700">
                  ✓ Completado
                </span>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(savingModule)}
                  onClick={() => void completeModule()}
                  className="min-h-11 rounded-full bg-violet-800 px-6 py-2.5 font-black text-white transition hover:bg-violet-950 disabled:cursor-wait disabled:opacity-60"
                >
                  {savingModule === module.id
                    ? "Guardando..."
                    : "MARCAR COMO COMPLETADO"}
                </button>
              )}
              {module.completed && nextModule ? (
                <button
                  type="button"
                  disabled={nextModule.locked || Boolean(savingModule)}
                  onClick={() => selectModule(nextModule)}
                  className="min-h-11 rounded-full bg-violet-800 px-6 py-2.5 font-black text-white transition hover:bg-violet-950 disabled:opacity-40"
                >
                  Siguiente módulo →
                </button>
              ) : null}
            </div>
          </nav>
          {error ? (
            <p className="mt-5 text-sm font-bold text-red-700">{error}</p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
