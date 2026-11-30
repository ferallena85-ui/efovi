import Image from "next/image";
import Link from "next/link";
import {PodcastDirectory} from "../podcast-directory";
import {getPublicPodcast,podcastSyncIsStale,syncPodcastFromYoutube} from "../../lib/podcast-cms";

export const dynamic="force-dynamic";
export const metadata={title:"Episodios del Podcast | EFOVI",description:"Conversaciones de EFOVI para aprender, crecer y transformar."};

export default async function PodcastEpisodesPage(){
 let data;try{data=await getPublicPodcast();if(process.env.YOUTUBE_DATA_API_KEY&&podcastSyncIsStale(data.settings.last_synced_at)&&data.settings.youtube_playlist_id){await syncPodcastFromYoutube().catch(()=>null);data=await getPublicPodcast()}}catch{return <main className="min-h-[70vh] px-5 py-24 text-center"><h1 className="font-serif text-5xl text-violet-950">Podcast EFOVI</h1><p className="mt-5 text-slate-600">Los episodios estarán disponibles próximamente.</p></main>}
 const {settings,episodes}=data;if(!settings.enabled)return <main className="min-h-[70vh] px-5 py-24 text-center"><h1 className="font-serif text-5xl text-violet-950">Podcast EFOVI</h1><p className="mt-5 text-slate-600">La sección estará disponible próximamente.</p></main>;
 return <main className="min-h-screen bg-[linear-gradient(180deg,#faf8ff_0%,#fff_42%)]"><header className="relative overflow-hidden px-5 py-14 text-center sm:py-18">{settings.banner_url?<Image src={settings.banner_url} alt={settings.banner_alt||"Podcast EFOVI"} fill priority className="object-cover opacity-15" unoptimized/>:null}<div className="relative mx-auto max-w-4xl"><Link href="/podcast" className="text-sm font-black text-violet-700">← Volver a la portada</Link><p className="mt-7 text-xs font-black tracking-[.22em] text-violet-600">PODCAST EFOVI</p><h1 className="mt-4 font-serif text-5xl text-violet-950 sm:text-6xl">{settings.title}</h1>{settings.subtitle?<p className="mt-4 text-xl font-semibold text-violet-800">{settings.subtitle}</p>:null}{settings.description?<p className="mx-auto mt-5 max-w-3xl leading-7 text-slate-600">{settings.description}</p>:null}{settings.introduction?<p className="mx-auto mt-3 max-w-3xl leading-7 text-slate-600">{settings.introduction}</p>:null}</div></header><PodcastDirectory settings={settings} episodes={episodes}/></main>
}
