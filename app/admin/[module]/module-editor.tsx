"use client";

import { useEffect, useMemo, useState } from "react";
import { getDefaultPageConfig, normalizePageConfig, type PageConfig, type PageConfigKey } from "../../lib/admin-page-config";

type Props = { moduleKey: PageConfigKey; label: string; description: string; blocks: readonly string[] };

async function responseBody(response: Response): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await response.json();
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

export function ModuleEditor({ moduleKey, label, description, blocks }: Props) {
  const safeBlocks = useMemo(() => Array.isArray(blocks) ? [...blocks] : [], [blocks]);
  const [data, setData] = useState<PageConfig>(() => getDefaultPageConfig(moduleKey));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigationKey = ({ carrera:"carrera",recursos:"recursos",docentes:"docentes",encuentros:"encuentros",eventos:"eventos" } as Partial<Record<PageConfigKey,string>>)[moduleKey];
  const [navigationVisible,setNavigationVisible]=useState<boolean|null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const [response,navigationResponse] = await Promise.all([fetch(`/api/admin/page-config/${encodeURIComponent(moduleKey)}`, { signal: controller.signal }),navigationKey?fetch("/api/admin/site-navigation",{signal:controller.signal}):Promise.resolve(null)]);
        if (response.status === 401) {
          location.href = "/admin";
          return;
        }
        const body = await responseBody(response);
        const candidate = response.ok ? body : body.config;
        setData(normalizePageConfig(moduleKey, candidate));
        if(navigationResponse?.ok){const navigationBody=await responseBody(navigationResponse);const items=Array.isArray(navigationBody.items)?navigationBody.items as Array<{item_key?:string;visible?:boolean}>:[];const linked=items.find((item)=>item.item_key===navigationKey);if(linked)setNavigationVisible(linked.visible!==false)}
        if (!response.ok) setError(typeof body.error === "string" ? body.error : "No se pudo cargar la configuración.");
      } catch (loadError) {
        if ((loadError as Error).name !== "AbortError") {
          setData(getDefaultPageConfig(moduleKey));
          setError("No se pudo cargar la configuración. Podés reintentar cuando el servicio esté disponible.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [moduleKey,navigationKey]);

  async function save() {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/admin/page-config/${encodeURIComponent(moduleKey)}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(normalizePageConfig(moduleKey, data)),
      });
      if (response.status === 401) {
        location.href = "/admin";
        return;
      }
      const body = await responseBody(response);
      if (!response.ok) {
        setError(typeof body.error === "string" ? body.error : "No se pudieron guardar los cambios.");
        return;
      }
      setData(normalizePageConfig(moduleKey, body));
      if(navigationKey&&navigationVisible!==null){const navResponse=await fetch("/api/admin/site-navigation",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({item_key:navigationKey,visible:navigationVisible})});if(!navResponse.ok){const navBody=await responseBody(navResponse);setError(typeof navBody.error==="string"?navBody.error:"Se guardó la página, pero no su visibilidad en el menú.");return}}
      setMessage("Cambios guardados.");
    } catch {
      setError("No se pudieron guardar los cambios. Revisá la conexión e intentá nuevamente.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="px-5 py-20 sm:px-8 lg:px-12 lg:py-12">
    <p className="text-sm font-bold text-violet-700">Panel › {label}</p>
    <h1 className="mt-3 text-4xl font-black text-violet-950">{label}</h1>
    <p className="mt-3 max-w-3xl text-slate-600">{description}</p>
    {loading && <p className="mt-6 rounded-2xl bg-violet-50 p-4 text-violet-900">Cargando configuración…</p>}
    {error && <p role="alert" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 font-semibold text-amber-950">{error}</p>}
    <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-black">Configuración general</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="font-bold">Título<input value={data.title} onChange={(event) => setData({ ...data, title: event.target.value })} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label>
        <label className="font-bold">Subtítulo<input value={data.subtitle} onChange={(event) => setData({ ...data, subtitle: event.target.value })} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label>
        <label className="font-bold md:col-span-2">Descripción<textarea value={data.description} onChange={(event) => setData({ ...data, description: event.target.value })} className="mt-2 min-h-28 w-full rounded-xl border p-3 font-normal" /></label>
        <label className="font-bold">Estado<select value={data.status} onChange={(event) => setData({ ...data, status: event.target.value as PageConfig["status"] })} className="mt-2 w-full rounded-xl border p-3"><option value="draft">Borrador</option><option value="published">Publicado</option><option value="archived">Archivado</option></select></label>
        {navigationKey&&navigationVisible!==null?<label className="flex items-center gap-3 font-bold"><input type="checkbox" checked={navigationVisible} onChange={(event)=>setNavigationVisible(event.target.checked)} className="h-5 w-5 accent-violet-700"/> Mostrar esta sección en el menú principal</label>:null}
      </div>
    </section>
    <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-black">Bloques detectados</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{safeBlocks.map((block) => <label key={block} className="flex items-center justify-between rounded-xl border border-violet-100 p-4 font-bold"><span>{block}</span><input type="checkbox" checked={data.content?.[block] ?? true} onChange={(event) => setData({ ...data, content: { ...(data.content ?? {}), [block]: event.target.checked } })} className="h-5 w-5 accent-violet-700" /></label>)}</div>
    </section>
    {message && <p className="mt-5 font-bold text-violet-800">{message}</p>}
    <button disabled={busy || loading} onClick={save} className="mt-6 rounded-full bg-violet-800 px-7 py-3 font-black text-white disabled:opacity-50">{busy ? "Guardando…" : "Guardar cambios"}</button>
  </main>;
}
