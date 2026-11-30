import type { Metadata } from "next";
import { getParashaLibrary, getPublicParashaCatalog } from "../lib/parasha-cms";
import { ParashaDirectory } from "./parasha-directory";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicParashaCatalog();
  return { title: `${settings.title} | EFOVI`, description: settings.description };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ categoria?: string | string[] }> }) {
  const data = await getPublicParashaCatalog();
  const library = await getParashaLibrary().catch(() => ({ books: [], portions: [], summaries: [] }));
  const catalogData = { ...data, entries: data.entries.map((entry) => entry.access_level === "members" ? { ...entry, main_image_url: null, main_image_path: null, video_url: null, subtitle: "", brief_comment: "", development: "" } : entry) };
  const params = await searchParams;
  const initialCategory = Array.isArray(params.categoria) ? params.categoria[0] : params.categoria;
  return <main className="min-h-screen bg-[#fbf9ff] text-violet-950">
    <section className="border-b border-violet-100 bg-[radial-gradient(ellipse_at_top_left,#dac1f7,transparent_55%),radial-gradient(ellipse_at_top_right,#e1ccf8,transparent_50%),linear-gradient(135deg,#f6efff,#eee3fa)] px-4 py-5 text-center sm:py-6">
      <p className="text-sm font-bold uppercase tracking-[.24em] text-violet-700">{data.settings.eyebrow}</p>
      <h1 className="mt-1 font-serif text-5xl font-bold leading-none sm:text-7xl">{data.settings.title}</h1>
      {data.settings.subtitle && <p className="mt-2 font-serif text-xl italic">{data.settings.subtitle}</p>}
      <p className="mx-auto mt-2 max-w-3xl font-serif text-lg italic text-violet-950 sm:text-xl">{data.settings.description}</p>
    </section>
    {data.settings.catalog_visible && <ParashaDirectory {...catalogData} {...library} initialCategory={initialCategory} />}
  </main>;
}
