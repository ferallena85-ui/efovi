import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCatalogResourceBySlug } from "../../lib/resource-cms";
import { MemberContentGate } from "../../components/member-content-gate";
import { getYouTubeEmbedUrl } from "../../lib/course-content";
import { RichText } from "../rich-text";

type ResourcePageProps = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ResourcePageProps): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getCatalogResourceBySlug(slug);
  return resource ? { title: `${resource.title} | EFOVI`, description: resource.description || resource.introduction } : {};
}
export default async function ResourcePage({ params }: ResourcePageProps) {
  const { slug } = await params;
  const resource = await getCatalogResourceBySlug(slug);
  if (!resource) notFound();
  if (resource.access_level === "members") return <MemberContentGate type="resource" slug={resource.slug} title={resource.title} />;
  const video = resource.media_type === "video" && resource.video_url ? getYouTubeEmbedUrl(resource.video_url) : null;
  return <main className="min-h-screen overflow-x-hidden bg-white text-slate-800">
    <section className="relative isolate overflow-hidden border-b border-violet-300/30 bg-[linear-gradient(135deg,#2e0b5f_0%,#64189b_58%,#9b5fd1_100%)] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="absolute -left-20 top-0 -z-10 h-72 w-72 rounded-full bg-fuchsia-300/20 blur-3xl" /><div className="absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="mx-auto max-w-5xl text-center"><p className="text-xs font-bold uppercase tracking-[0.24em] text-violet-100 sm:text-sm">Recurso gratis</p><h1 className="mx-auto mt-4 max-w-4xl text-3xl font-black leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">{resource.title}</h1>{resource.subtitle ? <p className="mx-auto mt-5 max-w-3xl text-lg text-violet-100 sm:text-xl">{resource.subtitle}</p> : null}</div>
    </section>
    <article className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"><div className="mx-auto max-w-4xl">
      <p className="text-lg leading-8 text-slate-600 sm:text-xl sm:leading-9">{resource.introduction}</p>
      {video ? <iframe className="mt-10 aspect-video w-full rounded-2xl shadow-xl sm:mt-12" src={video} title={resource.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : resource.image_url ? <figure className="relative mt-10 aspect-video overflow-hidden rounded-2xl bg-violet-100 shadow-xl shadow-violet-950/10 sm:mt-12"><Image src={resource.image_url} alt={resource.image_alt || resource.title} fill priority sizes="(max-width: 896px) calc(100vw - 32px), 896px" className="object-cover" /></figure> : null}
      {resource.general_content ? <div className="mt-12"><RichText value={resource.general_content} /></div> : null}
      <div className="mt-14 space-y-14 sm:mt-16 sm:space-y-16">{resource.items.map((section, index) => <section key={section.id}>{section.image_url ? <div className="relative mb-7 aspect-video overflow-hidden rounded-2xl"><Image src={section.image_url} alt={section.image_alt || section.title} fill sizes="(max-width: 896px) calc(100vw - 32px), 896px" className="object-cover" /></div> : null}{section.title ? <h2 className="text-2xl font-black leading-tight tracking-tight text-violet-950 sm:text-3xl"><span className="mr-2 text-violet-500">{index + 1}.</span>{section.title}</h2> : null}<div className={section.title ? "mt-5" : ""}><RichText value={section.content} /></div></section>)}</div>
    </div></article>
  </main>;
}

