begin;

create extension if not exists pgcrypto;

create table if not exists public.cms_podcast_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default true,
  title text not null default 'Podcast EFOVI',
  subtitle text not null default 'Conversaciones para una vida con sentido',
  description text not null default '',
  introduction text not null default '',
  banner_url text,
  banner_path text,
  banner_alt text not null default '',
  youtube_channel_url text,
  youtube_playlist_id text,
  featured_mode text not null default 'automatic' check (featured_mode in ('automatic','manual')),
  featured_video_id text,
  live_auto_detect boolean not null default true,
  live_enabled boolean not null default false,
  live_video_id text,
  initial_episode_count integer not null default 6 check (initial_episode_count between 1 and 50),
  last_synced_at timestamptz,
  last_sync_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_podcast_episodes (
  video_id text primary key,
  playlist_item_id text,
  title text not null,
  description text not null default '',
  thumbnail_url text,
  published_at timestamptz,
  position integer not null default 0,
  duration text,
  embeddable boolean not null default true,
  privacy_status text not null default 'public',
  live_status text not null default 'none' check (live_status in ('none','upcoming','live','completed')),
  hidden boolean not null default false,
  available boolean not null default true,
  raw_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cms_podcast_episodes_public_idx
  on public.cms_podcast_episodes(hidden, available, published_at desc);

alter table public.cms_podcast_settings enable row level security;
alter table public.cms_podcast_episodes enable row level security;

drop policy if exists "Public read enabled podcast settings" on public.cms_podcast_settings;
create policy "Public read enabled podcast settings" on public.cms_podcast_settings
  for select using (enabled = true);

drop policy if exists "Public read visible podcast episodes" on public.cms_podcast_episodes;
create policy "Public read visible podcast episodes" on public.cms_podcast_episodes
  for select using (hidden = false and available = true and embeddable = true and privacy_status = 'public');

insert into public.cms_podcast_settings(id) values(true) on conflict(id) do nothing;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('podcast','podcast',true,8388608,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do update set public=true,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Public read podcast media" on storage.objects;
create policy "Public read podcast media" on storage.objects for select using(bucket_id='podcast');

insert into public.cms_site_navigation(item_key,label,href,link_type,visible,nav_order,children,dropdown_enabled)
select 'podcast','Podcast','/podcast','internal',true,coalesce(max(nav_order),0)+1,'[]'::jsonb,false
from public.cms_site_navigation
on conflict(item_key) do update set label='Podcast',href='/podcast',link_type='internal',visible=true,dropdown_enabled=false;

commit;
