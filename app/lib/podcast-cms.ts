import "server-only";
import { adminCms, publicCms } from "./supabase-cms";

export type PodcastSettings = {
  id: boolean; enabled: boolean; title: string; subtitle: string; description: string; introduction: string;
  banner_url: string | null; banner_path: string | null; banner_alt: string; youtube_channel_url: string | null;
  youtube_playlist_id: string | null; featured_mode: "automatic" | "manual"; featured_video_id: string | null;
  live_auto_detect: boolean; live_enabled: boolean; live_video_id: string | null; initial_episode_count: number;
  last_synced_at: string | null; last_sync_error: string | null;
  welcome_title: string; welcome_subtitle: string; welcome_media_type: "image"|"video"; welcome_image_url: string|null;
  welcome_image_path: string|null; welcome_image_alt: string; welcome_video_id: string|null; welcome_button_label: string;
};

export type PodcastEpisode = {
  video_id: string; playlist_item_id: string | null; title: string; description: string; thumbnail_url: string | null;
  published_at: string | null; position: number; duration: string | null; embeddable: boolean; privacy_status: string;
  live_status: "none" | "upcoming" | "live" | "completed"; hidden: boolean; available: boolean;
};

const defaults: PodcastSettings = {
  id:true,enabled:false,title:"Podcast EFOVI",subtitle:"Conversaciones para una vida con sentido",description:"",introduction:"",
  banner_url:null,banner_path:null,banner_alt:"",youtube_channel_url:null,youtube_playlist_id:null,featured_mode:"automatic",
  featured_video_id:null,live_auto_detect:true,live_enabled:false,live_video_id:null,initial_episode_count:6,last_synced_at:null,last_sync_error:null,
  welcome_title:"Bienvenidos al Podcast EFOVI",welcome_subtitle:"Conversaciones para aprender, crecer y transformar.",welcome_media_type:"image",welcome_image_url:null,welcome_image_path:null,welcome_image_alt:"",welcome_video_id:null,welcome_button_label:"IR AL PODCAST",
};

export function extractPlaylistId(value:string){
  const clean=value.trim();
  if(/^[A-Za-z0-9_-]{10,}$/.test(clean))return clean;
  try{return new URL(clean).searchParams.get("list")??""}catch{return ""}
}

export function extractYoutubeVideoId(value:string|null|undefined){
  if(!value)return null;
  const clean=value.trim();
  if(/^[A-Za-z0-9_-]{11}$/.test(clean))return clean;
  try{const url=new URL(clean);if(url.hostname==="youtu.be")return url.pathname.slice(1).split("/")[0]||null;if(url.hostname.endsWith("youtube.com")){if(url.pathname.startsWith("/live/")||url.pathname.startsWith("/shorts/"))return url.pathname.split("/")[2]||null;return url.searchParams.get("v")}}catch{}
  return null;
}

export async function getPublicPodcast(){
  const db=publicCms();
  const [settingsResult,episodesResult]=await Promise.all([
    db.from("cms_podcast_settings").select("*").eq("id",true).maybeSingle(),
    db.from("cms_podcast_episodes").select("video_id,playlist_item_id,title,description,thumbnail_url,published_at,position,duration,embeddable,privacy_status,live_status,hidden,available").order("published_at",{ascending:false}),
  ]);
  if(settingsResult.error)throw settingsResult.error;
  if(episodesResult.error)throw episodesResult.error;
  return {settings:(settingsResult.data??defaults) as PodcastSettings,episodes:(episodesResult.data??[]) as PodcastEpisode[]};
}

type YoutubeList<T>={items?:T[];error?:{message?:string}};
type PlaylistItem={id:string;snippet:{title:string;description:string;publishedAt?:string;position?:number;thumbnails?:Record<string,{url:string}>;resourceId?:{videoId?:string}}};
type VideoItem={id:string;snippet?:{title?:string;description?:string;publishedAt?:string;thumbnails?:Record<string,{url:string}>;liveBroadcastContent?:string};contentDetails?:{duration?:string};status?:{embeddable?:boolean;privacyStatus?:string};liveStreamingDetails?:{actualEndTime?:string;actualStartTime?:string;scheduledStartTime?:string}};

async function youtube<T>(path:string,key:string){
  const response=await fetch(`https://www.googleapis.com/youtube/v3/${path}${path.includes("?")?"&":"?"}key=${encodeURIComponent(key)}`,{cache:"no-store",signal:AbortSignal.timeout(12000)});
  const body=await response.json().catch(()=>({})) as YoutubeList<T>;
  if(!response.ok)throw new Error(body.error?.message||`YouTube API ${response.status}`);
  return body.items??[];
}

export async function syncPodcastFromYoutube(){
  const key=process.env.YOUTUBE_DATA_API_KEY?.trim();
  if(!key)throw new Error("Falta configurar YOUTUBE_DATA_API_KEY.");
  const db=adminCms();
  const {data:settings,error:settingsError}=await db.from("cms_podcast_settings").select("*").eq("id",true).single();
  if(settingsError)throw settingsError;
  const playlistId=extractPlaylistId(String(settings.youtube_playlist_id??""));
  if(!playlistId)throw new Error("Configurá un ID o URL de playlist válido.");
  try{
    const playlist=await youtube<PlaylistItem>(`playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(playlistId)}`,key);
    const ids=playlist.map(item=>item.snippet.resourceId?.videoId).filter((id):id is string=>Boolean(id));
    const videos=ids.length?await youtube<VideoItem>(`videos?part=snippet,contentDetails,status,liveStreamingDetails&id=${ids.map(encodeURIComponent).join(",")}`,key):[];
    const byId=new Map(videos.map(video=>[video.id,video]));
    const rows=playlist.flatMap(item=>{const videoId=item.snippet.resourceId?.videoId;if(!videoId)return[];const video=byId.get(videoId);const thumbnails=video?.snippet?.thumbnails??item.snippet.thumbnails??{};const thumbnail=thumbnails.maxres?.url??thumbnails.standard?.url??thumbnails.high?.url??thumbnails.medium?.url??thumbnails.default?.url??null;const live=video?.snippet?.liveBroadcastContent;const liveStatus=live==="live"?"live":live==="upcoming"?"upcoming":video?.liveStreamingDetails?.actualEndTime?"completed":"none";return [{video_id:videoId,playlist_item_id:item.id,title:video?.snippet?.title??item.snippet.title,description:video?.snippet?.description??item.snippet.description??"",thumbnail_url:thumbnail,published_at:video?.snippet?.publishedAt??item.snippet.publishedAt??null,position:item.snippet.position??0,duration:video?.contentDetails?.duration??null,embeddable:video?.status?.embeddable!==false,privacy_status:video?.status?.privacyStatus??"public",live_status:liveStatus,available:Boolean(video),raw_metadata:video??{},updated_at:new Date().toISOString()}];});
    if(rows.length){const {error}=await db.from("cms_podcast_episodes").upsert(rows,{onConflict:"video_id"});if(error)throw error}
    const now=new Date().toISOString();await db.from("cms_podcast_settings").update({last_synced_at:now,last_sync_error:null,updated_at:now}).eq("id",true);
    return {count:rows.length,syncedAt:now};
  }catch(error){const message=error instanceof Error?error.message:"No se pudo sincronizar YouTube.";await db.from("cms_podcast_settings").update({last_sync_error:message,updated_at:new Date().toISOString()}).eq("id",true);throw error}
}

export function podcastSyncIsStale(lastSyncedAt:string|null){
  const last=lastSyncedAt?new Date(lastSyncedAt).getTime():0;
  return Date.now()-last>15*60*1000;
}
