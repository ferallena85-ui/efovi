create extension if not exists pgcrypto;

create table if not exists public.course_page_settings (
  id boolean primary key default true check (id),
  eyebrow text not null,
  title text not null,
  intro text not null,
  featured_title text not null default 'Nuevos cursos',
  catalog_title text,
  catalog_description text,
  cta_title text,
  cta_description text,
  cta_label text,
  cta_href text,
  cta_visible boolean not null default false,
  meta_title text not null,
  meta_description text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_courses (
  id text primary key,
  slug text not null unique,
  title text not null,
  short_description text not null,
  cover_url text not null,
  cover_alt text not null,
  badge text,
  button_label text not null default 'Ver más',
  button_href text not null,
  status text not null default 'draft' check (status in ('draft','published','coming_soon')),
  visible boolean not null default true,
  featured boolean not null default false,
  display_order integer not null default 0,
  access_modes jsonb not null default '[]'::jsonb,
  price_usd numeric(10,2) not null default 0,
  discount_percent numeric(5,2),
  categories jsonb not null default '[]'::jsonb,
  included_plan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_page_configs (
  page_key text primary key,
  title text not null,
  subtitle text,
  description text,
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  updated_at timestamptz not null default now()
);

alter table public.course_page_settings enable row level security;
alter table public.cms_courses enable row level security;
alter table public.admin_users enable row level security;
alter table public.cms_page_configs enable row level security;
drop policy if exists "Public reads published page configs" on public.cms_page_configs;
create policy "Public reads published page configs" on public.cms_page_configs for select using (status = 'published');

drop policy if exists "Public reads course settings" on public.course_page_settings;
create policy "Public reads course settings" on public.course_page_settings for select using (true);
drop policy if exists "Public reads published courses" on public.cms_courses;
create policy "Public reads published courses" on public.cms_courses for select using (status in ('published','coming_soon') and visible);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('courses', 'courses', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public reads course covers" on storage.objects;
create policy "Public reads course covers" on storage.objects for select using (bucket_id = 'courses');

insert into public.course_page_settings (id, eyebrow, title, intro, featured_title, meta_title, meta_description)
values (true, 'Encontrá tu próximo paso', 'Encontrá el curso para tu momento', 'Explorá nuestras propuestas de formación y elegí el recorrido que mejor acompañe tu proceso.', 'Nuevos cursos', 'Cursos | EFOVI', 'Programas de formación para el crecimiento y el desarrollo integral.')
on conflict (id) do nothing;

-- Seguridad: la versión histórica inicial incluía una credencial administrativa
-- provisional. Se eliminó del archivo local antes de registrarlo en Git.
-- Esta edición no modifica migraciones ya aplicadas ni cuentas existentes.
-- Aprovisionar el primer administrador por un procedimiento separado y seguro.
