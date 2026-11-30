-- Ampliación no destructiva del CMS de cursos.
create table if not exists public.cms_teachers (
  id text primary key,
  slug text not null unique,
  name text not null,
  profession text not null default '',
  specialty text not null default '',
  description text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cms_teachers enable row level security;
drop policy if exists "Public reads active teachers" on public.cms_teachers;
create policy "Public reads active teachers" on public.cms_teachers for select using (active);

alter table public.cms_courses add column if not exists teacher_id text;
alter table public.cms_courses add column if not exists detail_content jsonb not null default '{}'::jsonb;
alter table public.cms_courses add column if not exists access_type text not null default 'paid';
-- EFOVI publica actualmente los precios individuales de cursos en USD.
alter table public.cms_courses add column if not exists currency text not null default 'USD';
alter table public.cms_courses add column if not exists price_amount numeric(12,2);
alter table public.cms_courses add column if not exists access_text text;

do $$ begin
  alter table public.cms_courses add constraint cms_courses_access_type_check
    check (access_type in ('free', 'paid', 'membership', 'paid_membership'));
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.cms_courses add constraint cms_courses_teacher_id_fkey
    foreign key (teacher_id) references public.cms_teachers(id) on update cascade on delete set null;
exception when duplicate_object then null;
end $$;

create index if not exists cms_courses_teacher_id_idx on public.cms_courses(teacher_id);

-- Compatibilidad con el esquema anterior. Cada backfill se ejecuta únicamente
-- si la columna de origen realmente existe y nunca reemplaza price_amount ya cargado.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'cms_courses' and column_name = 'access_modes' and data_type = 'jsonb'
  ) then
    execute $sql$
      update public.cms_courses set access_type = case
        when access_modes ? 'free' then 'free'
        when access_modes ? 'paid' and access_modes ? 'included_in_membership' then 'paid_membership'
        when access_modes ? 'included_in_membership' then 'membership'
        else access_type
      end
    $sql$;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'cms_courses' and column_name = 'price_usd' and data_type in ('numeric', 'real', 'double precision', 'integer', 'bigint', 'smallint')
  ) then
    execute $sql$
      update public.cms_courses
      set price_amount = price_usd
      where price_amount is null
    $sql$;
  end if;
end $$;
