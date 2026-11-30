-- Múltiples materiales PDF e identificación de portadas. Migración no destructiva.
create extension if not exists pgcrypto;

alter table public.cms_courses
  add column if not exists cover_path text;

create table if not exists public.course_module_materials (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  title text not null default '',
  storage_path text not null,
  file_name text not null default '',
  mime_type text not null default 'application/pdf',
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, storage_path)
);

create index if not exists course_module_materials_module_idx
  on public.course_module_materials(module_id, position, created_at);

alter table public.course_module_materials enable row level security;

-- Conserva el PDF anterior y lo incorpora a la nueva colección.
insert into public.course_module_materials (
  module_id, title, storage_path, file_name, mime_type, position
)
select
  module.id,
  coalesce(nullif(module.pdf_name, ''), 'Material descargable'),
  module.pdf_path,
  coalesce(module.pdf_name, ''),
  'application/pdf',
  0
from public.course_modules module
where module.pdf_path is not null
  and module.pdf_path <> ''
  and not exists (
    select 1
    from public.course_module_materials material
    where material.module_id = module.id
      and material.storage_path = module.pdf_path
  );

-- El bucket continúa privado. Las descargas usan URLs firmadas desde endpoints autorizados.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-materials', 'course-materials', false, 15728640, array['application/pdf'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- No se elimina pdf_path/pdf_name: se mantienen para compatibilidad y recuperación.
-- No se insertan cursos, módulos ni materiales ficticios.
