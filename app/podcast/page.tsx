import Image from "next/image";
import Link from "next/link";
import {getPublicPodcast} from "../lib/podcast-cms";

export const dynamic="force-dynamic";
export const metadata={title:"Podcast | EFOVI",description:"Bienvenidos al Podcast EFOVI."};

export default async function PodcastWelcomePage(){
 let settings;try{settings=(await getPublicPodcast()).settings}catch{settings=null}
 if(!settings?.enabled)return <main className="min-h-[70vh] px-5 py-24 text-center"><h1 className="font-serif text-5xl text-violet-950">Podcast EFOVI</h1><p className="mt-5 text-slate-600">La sección estará disponible próximamente.</p></main>;
 const image=settings.welcome_image_url??settings.banner_url;
 return <main className="flex min-h-[calc(100vh-80px)] items-center bg-[radial-gradient(circle_at_top,#f1eaff_0%,#fbf9ff_42%,#fff_100%)] px-5 py-14"><section className="mx-auto w-full max-w-6xl text-center"><p className="text-xs font-black tracking-[.22em] text-violet-600">PODCAST EFOVI</p>{settings.welcome_title?<h1 className="mx-auto mt-4 max-w-4xl font-serif text-4xl leading-tight text-violet-950 sm:text-6xl">{settings.welcome_title}</h1>:null}{settings.welcome_subtitle?<p className="mx-auto mt-5 max-w-3xl text-lg leading-8 text-slate-600 sm:text-xl">{settings.welcome_subtitle}</p>:null}<div className="relative mx-auto mt-9 aspect-video w-full max-w-5xl overflow-hidden rounded-[2rem] border border-violet-100 bg-[linear-gradient(135deg,#2c1659,#6f45b5)] shadow-2xl shadow-violet-950/15">{settings.welcome_media_type==="video"&&settings.welcome_video_id?<iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${settings.welcome_video_id}?rel=0`} title={settings.welcome_title||"Podcast EFOVI"} allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/>:image?<Image src={image} alt={settings.welcome_image_alt||settings.welcome_title||"Podcast EFOVI"} fill priority className="object-contain" unoptimized/>:<div className="grid h-full place-items-center px-8"><div><p className="font-serif text-4xl text-white sm:text-7xl">EFOVI</p><p className="mt-3 text-sm font-black tracking-[.3em] text-violet-200 sm:text-lg">PODCAST</p></div></div>}</div><Link href="/podcast/episodios" className="mt-9 inline-flex min-h-12 items-center justify-center rounded-full bg-violet-800 px-9 py-3.5 text-sm font-black tracking-wide text-white shadow-lg shadow-violet-900/20 transition hover:-translate-y-0.5 hover:bg-violet-900">{settings.welcome_button_label||"IR AL PODCAST"}</Link></section></main>
}
