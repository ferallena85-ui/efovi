begin;

create table if not exists public.cms_section_categories (
  id uuid primary key default gen_random_uuid(),
  section_key text not null check (section_key ~ '^[a-z0-9_-]+$'),
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(section_key, slug)
);

insert into public.cms_section_categories(id,section_key,slug,name,active,display_order,created_at,updated_at)
select id,'recursos',slug,name,active,display_order,created_at,updated_at
from public.cms_resource_categories
on conflict(id) do update set name=excluded.name,active=excluded.active,display_order=excluded.display_order,updated_at=excluded.updated_at;

insert into public.cms_section_categories(id,section_key,slug,name,active,display_order,created_at,updated_at)
select id,'parasha',slug,name,active,display_order,created_at,updated_at
from public.cms_parasha_categories
on conflict(id) do update set name=excluded.name,active=excluded.active,display_order=excluded.display_order,updated_at=excluded.updated_at;

insert into public.cms_section_categories(section_key,slug,name,active,display_order)
select 'cursos',
       trim(both '-' from regexp_replace(lower(translate(value,'ÁÉÍÓÚÜÑáéíóúüñ','AEIOUUNaeiouun')),'[^a-z0-9]+','-','g')),
       value,
       true,
       row_number() over(order by value)::integer
from (
  select distinct jsonb_array_elements_text(categories) value
  from public.cms_courses
  where jsonb_typeof(categories)='array'
) source
where trim(value)<>''
on conflict(section_key,slug) do nothing;

alter table public.cms_courses add column if not exists category_id uuid;
alter table public.cms_resources add column if not exists category_id uuid;
alter table public.cms_parasha add column if not exists category_id uuid;

update public.cms_resources content
set category_id=category.id
from public.cms_section_categories category
where category.section_key='recursos' and category.slug=content.category and content.category_id is null;

update public.cms_parasha content
set category_id=category.id
from public.cms_section_categories category
where category.section_key='parasha' and category.slug=content.category and content.category_id is null;

update public.cms_courses course
set category_id=category.id
from public.cms_section_categories category
where category.section_key='cursos'
  and course.category_id is null
  and exists (
    select 1 from jsonb_array_elements_text(coalesce(course.categories,'[]'::jsonb)) value
    where lower(value)=lower(category.name)
  );

do $$ begin
  alter table public.cms_courses add constraint cms_courses_category_id_fkey foreign key(category_id) references public.cms_section_categories(id) on delete restrict;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.cms_resources add constraint cms_resources_shared_category_id_fkey foreign key(category_id) references public.cms_section_categories(id) on delete restrict;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.cms_parasha add constraint cms_parasha_shared_category_id_fkey foreign key(category_id) references public.cms_section_categories(id) on delete restrict;
exception when duplicate_object then null; end $$;

create index if not exists cms_section_categories_public_idx on public.cms_section_categories(section_key,active,display_order);
create index if not exists cms_courses_category_id_idx on public.cms_courses(category_id);
create index if not exists cms_resources_category_id_idx on public.cms_resources(category_id);
create index if not exists cms_parasha_category_id_idx on public.cms_parasha(category_id);

alter table public.cms_section_categories enable row level security;
drop policy if exists "Public reads active section categories" on public.cms_section_categories;
create policy "Public reads active section categories" on public.cms_section_categories for select using(active);

commit;
