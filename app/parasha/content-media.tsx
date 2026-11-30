/* eslint-disable @next/next/no-img-element */
import { RichText } from "../recursos-gratis/rich-text";
import { getYouTubeEmbedUrl } from "../lib/course-content";

export function videoEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    if (["youtube.com", "www.youtube.com", "youtu.be"].includes(parsed.hostname)) return getYouTubeEmbedUrl(url);
    const match = /^(?:www\.)?vimeo\.com$/.test(parsed.hostname) && parsed.pathname.match(/^\/(\d+)\/?$/);
    return match ? `https://player.vimeo.com/video/${match[1]}` : null;
  } catch { return null; }
}

function imageUrl(url: string): boolean {
  try { const parsed = new URL(url); return parsed.protocol === "https:" && (parsed.hostname.endsWith(".supabase.co") || parsed.hostname === "images.unsplash.com"); } catch { return false; }
}

export function ParashaContent({ value }: { value: string }) {
  return <div className="space-y-6">{value.split(/\n\s*\n/).filter(Boolean).map((block, index) => {
    const image = block.match(/^!\[([^\]\n]*)\]\((https:\/\/[^\s)]+)\)$/);
    const video = block.match(/^\[video\]\((https:\/\/[^\s)]+)\)$/);
    if (image && imageUrl(image[2])) return <figure key={index}><img src={image[2]} alt={image[1]} className="h-auto max-w-full rounded-xl" /></figure>;
    if (video) { const src = videoEmbed(video[1]); return src ? <div key={index}><iframe src={src} title={`Video ${index + 1}`} className="aspect-video w-full rounded-xl" allowFullScreen /><a className="text-violet-700 underline" href={video[1]} target="_blank" rel="noreferrer">Abrir video original</a></div> : <p key={index}>URL de video no admitida.</p>; }
    return <RichText key={index} value={block} />;
  })}</div>;
}
