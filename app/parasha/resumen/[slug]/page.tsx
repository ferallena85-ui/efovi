import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getParashaLibrary } from "../../../lib/parasha-cms";
import { RichText } from "../../../recursos-gratis/rich-text";
import { ParashaContent, videoEmbed } from "../../content-media";

export const dynamic = "force-dynamic";
export default async function SummaryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { summaries } = await getParashaLibrary();
  const summary = summaries.find((item) => item.portion_slug === slug);
  if (!summary) notFound();
  const embed = summary.video_url ? videoEmbed(summary.video_url) : null;
  return <main className="min-h-screen bg-[#fbf9ff] text-violet-950"><article className="mx-auto max-w-4xl px-5 py-12"><Link className="font-bold text-violet-700" href={`/parasha?categoria=${slug}`}>← Volver a la parashá</Link><p className="mt-8 text-sm font-bold uppercase tracking-widest text-violet-700">{summary.biblical_reference}</p><h1 className="mt-3 font-serif text-4xl font-bold sm:text-6xl">{summary.title}</h1>{summary.subtitle && <p className="mt-4 font-serif text-2xl">{summary.subtitle}</p>}{summary.author && <p className="mt-4">{summary.author}</p>}{summary.cover_url && <div className="relative mt-8 aspect-video"><Image src={summary.cover_url} alt={summary.title} fill sizes="(max-width: 900px) 100vw, 900px" className="rounded-xl object-cover" /></div>}<div className="mt-8"><ParashaContent value={summary.content} /></div>{embed && <iframe className="mt-8 aspect-video w-full rounded-xl" src={embed} title={`Video: ${summary.title}`} allowFullScreen />}{summary.video_url && <p className="mt-3"><a href={summary.video_url} target="_blank" rel="noreferrer" className="text-violet-700 underline">Abrir video original</a></p>}{summary.sources && <div className="mt-8"><h2 className="font-serif text-2xl font-bold">Fuentes y referencias</h2><RichText value={summary.sources} /></div>}</article></main>;
}
