-- CMS de Recursos EFOVI. Migración no destructiva; ejecutar manualmente.
create extension if not exists pgcrypto;

create table if not exists public.cms_resources (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  category text not null default 'psicologia-sentido',
  category_label text not null default 'Psicología y sentido',
  media_type text not null default 'none' check (media_type in ('none','image','video')),
  image_url text,
  image_path text,
  image_alt text not null default '',
  video_url text,
  general_content text not null default '',
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  status text not null default 'draft' check (status in ('draft','published')),
  visible boolean not null default true,
  featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_resources_public_idx on public.cms_resources(status, visible, display_order);
alter table public.cms_resources enable row level security;
drop policy if exists "Public reads published resources" on public.cms_resources;
create policy "Public reads published resources" on public.cms_resources for select using (status = 'published' and visible);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('resources','resources',true,5242880,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Public reads resource images" on storage.objects;
create policy "Public reads resource images" on storage.objects for select using (bucket_id='resources');

-- No se insertan recursos ficticios ni se modifica contenido existente.
