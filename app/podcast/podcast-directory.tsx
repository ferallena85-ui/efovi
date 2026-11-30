"use client";
import Image from "next/image";
import {useMemo,useState} from "react";
import type {PodcastEpisode,PodcastSettings} from "../lib/podcast-cms";

function date(value:string|null){if(!value)return"";return new Intl.DateTimeFormat("es-AR",{day:"numeric",month:"long",year:"numeric"}).format(new Date(value))}
function youtubeUrl(id:string){return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`}

export function PodcastDirectory({settings,episodes}:{settings:PodcastSettings;episodes:PodcastEpisode[]}){
 const live=useMemo(()=>{if(!settings.live_enabled)return null;const manual=settings.live_video_id?episodes.find(x=>x.video_id===settings.live_video_id):null;return manual??(settings.live_auto_detect?episodes.find(x=>x.live_status==="live"):null)??null},[episodes,settings]);
 const initial=live??(settings.featured_mode==="manual"&&settings.featured_video_id?episodes.find(x=>x.video_id===settings.featured_video_id):null)??episodes[0]??null;
 const [selected,setSelected]=useState<PodcastEpisode|null>(initial),[visible,setVisible]=useState(settings.initial_episode_count);
 if(!selected)return <section className="mx-auto max-w-6xl px-5 py-16 text-center"><div className="rounded-[2rem] border border-violet-100 bg-violet-50 p-12"><h2 className="text-3xl font-black text-violet-950">Próximamente nuevos episodios</h2><p className="mt-3 text-slate-600">Estamos preparando conversaciones para acompañar tu camino.</p></div></section>;
 const isLive=selected.live_status==="live"||(live?.video_id===selected.video_id);
 return <section className="mx-auto max-w-7xl px-5 pb-20">
  <article className="overflow-hidden rounded-[2rem] bg-[#20133f] text-white shadow-2xl shadow-violet-950/15 lg:grid lg:grid-cols-[1.35fr_1fr]">
   <div className="aspect-video bg-black"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${selected.video_id}?rel=0`} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div>
   <div className="flex flex-col justify-center p-7 lg:p-10">{isLive?<span className="mb-4 w-fit rounded-full bg-red-600 px-4 py-1.5 text-xs font-black tracking-[.16em]">EN VIVO</span>:<span className="mb-4 text-xs font-black tracking-[.18em] text-violet-300">EPISODIO DESTACADO</span>}<h2 className="font-serif text-3xl leading-tight lg:text-4xl">{selected.title}</h2>{selected.published_at?<p className="mt-3 text-sm font-bold text-violet-200">{date(selected.published_at)}</p>:null}<p className="mt-5 line-clamp-4 leading-7 text-violet-50/85">{selected.description}</p><a href={youtubeUrl(selected.video_id)} target="_blank" rel="noopener noreferrer" className="mt-7 w-fit rounded-full border border-white/35 px-5 py-2.5 text-sm font-black transition hover:bg-white hover:text-violet-950">Ver en YouTube ↗</a></div>
  </article>
  <div className="mt-12 flex items-end justify-between gap-4"><div><p className="text-xs font-black tracking-[.18em] text-violet-600">BIBLIOTECA</p><h2 className="mt-2 font-serif text-3xl text-violet-950">Episodios anteriores</h2></div></div>
  <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{episodes.slice(0,visible).map(episode=><button key={episode.video_id} onClick={()=>{setSelected(episode);window.scrollTo({top:0,behavior:"smooth"})}} className={`overflow-hidden rounded-3xl border bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${selected.video_id===episode.video_id?"border-violet-500 ring-2 ring-violet-200":"border-violet-100"}`}><div className="relative aspect-video bg-violet-50">{episode.thumbnail_url?<Image src={episode.thumbnail_url} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" unoptimized/>:null}{episode.live_status==="live"?<span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-black text-white">EN VIVO</span>:null}</div><div className="p-5"><p className="text-xs font-bold uppercase tracking-wide text-violet-600">{date(episode.published_at)}</p><h3 className="mt-2 line-clamp-2 font-serif text-xl font-bold text-violet-950">{episode.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{episode.description}</p></div></button>)}</div>
  {visible<episodes.length?<div className="mt-9 text-center"><button onClick={()=>setVisible(value=>value+settings.initial_episode_count)} className="rounded-full bg-violet-800 px-7 py-3 font-black text-white">Cargar más</button></div>:null}
 </section>
}
