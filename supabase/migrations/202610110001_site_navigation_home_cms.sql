-- CMS global de navegación e Inicio EFOVI. Migración no destructiva; ejecutar manualmente.
create extension if not exists pgcrypto;

create table if not exists public.cms_site_navigation (
  id uuid primary key default gen_random_uuid(),
  item_key text not null unique,
  label text not null,
  href text not null,
  link_type text not null default 'internal' check (link_type in ('internal','external')),
  visible boolean not null default true,
  nav_order integer not null default 0,
  children jsonb not null default '[]'::jsonb check (jsonb_typeof(children)='array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_home_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  label text not null,
  visible boolean not null default true,
  sort_order integer not null default 0,
  title text not null default '',
  subtitle text not null default '',
  description text not null default '',
  selection_mode text not null default 'auto' check (selection_mode in ('auto','manual')),
  max_items integer not null default 3 check (max_items > 0 and max_items <= 20),
  selected_ids jsonb not null default '[]'::jsonb check (jsonb_typeof(selected_ids)='array'),
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings)='object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cms_courses add column if not exists show_on_home boolean not null default false;
alter table public.cms_courses add column if not exists home_sort_order integer not null default 0;
alter table public.cms_resources add column if not exists show_on_home boolean not null default false;
alter table public.cms_resources add column if not exists home_sort_order integer not null default 0;

update public.cms_courses set show_on_home=featured where featured and not show_on_home;
update public.cms_resources set show_on_home=featured where featured and not show_on_home;

insert into public.cms_site_navigation (item_key,label,href,link_type,visible,nav_order,children) values
('inicio','Inicio','/','internal',true,1,'[]'),
('carrera','Carreras','/carrera','internal',true,2,'[]'),
('cursos','Cursos','/cursos','internal',true,3,'[{"label":"Todos los cursos","href":"/cursos"},{"label":"Cursos gratis","href":"/cursos?acceso=free"}]'),
('recursos','Recursos gratis','/recursos-gratis','internal',true,4,'[{"label":"Psicología y sentido","href":"/recursos-gratis?categoria=psicologia-sentido"},{"label":"Espiritualidad y conciencia","href":"/recursos-gratis?categoria=espiritualidad-conciencia"},{"label":"Desarrollo personal y propósito","href":"/recursos-gratis?categoria=desarrollo-personal-proposito"},{"label":"Vínculos y familia","href":"/recursos-gratis?categoria=vinculos-familia"},{"label":"Cuerpo y emoción","href":"/recursos-gratis?categoria=cuerpo-emocion"}]'),
('docentes','Docentes','/terapeutas','internal',true,5,'[]'),
('encuentros','Encuentros en vivo','/encuentros-en-vivo','internal',true,6,'[{"label":"Todos","href":"/encuentros-en-vivo"},{"label":"Próximos","href":"/encuentros-en-vivo?filter=upcoming"},{"label":"Grabados","href":"/encuentros-en-vivo?filter=recorded"}]'),
('eventos','Eventos','/eventos','internal',true,7,'[{"label":"Todos los eventos","href":"/eventos"}]')
on conflict (item_key) do nothing;

insert into public.cms_home_sections (section_key,label,visible,sort_order,title,subtitle,description,selection_mode,max_items,selected_ids,settings) values
('hero','Hero',true,1,'Escuela de Formación para la Vida','Escuela de Formación para la Vida','Un espacio para conocerte, crecer y construir una vida con mayor conciencia, sentido y propósito.','auto',3,'[]','{}'),
('mission','Introducción institucional',true,2,'Una escuela para comprenderte, crecer y transformar tu manera de vivir','','EFOVI nace como un espacio de formación integral donde el desarrollo personal, los vínculos, el conocimiento y la espiritualidad se encuentran.','auto',1,'[]','{}'),
('upcoming-events','Próximos eventos',true,3,'Próximos eventos','','Descubrí las próximas experiencias de EFOVI y elegí cómo querés participar.','auto',3,'[]','{}'),
('recordings','Grabaciones',true,4,'Mirá encuentros anteriores','','Reviví eventos y encuentros de EFOVI cuando quieras.','auto',4,'[]','{}'),
('career','Carrera',true,5,'Formación Integral para la Vida','Un camino de formación más profundo','La propuesta formativa más profunda de EFOVI.','auto',1,'[]','{}'),
('starting-points','Empezá por donde estés',true,6,'Empezá por donde estés','','Elegí la forma de acercarte a EFOVI que mejor acompañe tu momento.','auto',3,'[]','{}'),
('courses','Cursos',true,7,'Cursos para comenzar','','Elegí una temática y empezá tu recorrido.','auto',3,'[]','{}'),
('resources','Recursos gratis',true,8,'Conocé EFOVI de forma gratuita','','Pequeños espacios de lectura y reflexión para comenzar hoy mismo.','auto',2,'[]','{}'),
('live-events','Encuentros en vivo',true,9,'Encontrémonos en vivo','','','auto',3,'[]','{}'),
('memberships','Membresías',true,10,'Una plataforma, diferentes formas de aprender','','Accedé gratis, comprá solamente los cursos que te interesan o formá parte de EFOVI con una membresía.','auto',3,'[]','{}'),
('final-cta','CTA final',true,11,'Comenzá hoy tu camino de formación','Escuela de Formación para la Vida','Elegí por dónde empezar y construí tu propio recorrido dentro de EFOVI.','auto',1,'[]','{}'),
('footer','Pie de página',true,12,'','','Formando personas para una vida con propósito.','auto',1,'[]','{}')
on conflict (section_key) do nothing;

create index if not exists cms_site_navigation_public_idx on public.cms_site_navigation(visible,nav_order);
create index if not exists cms_home_sections_public_idx on public.cms_home_sections(visible,sort_order);
create index if not exists cms_courses_home_idx on public.cms_courses(show_on_home,home_sort_order) where visible;
create index if not exists cms_resources_home_idx on public.cms_resources(show_on_home,home_sort_order) where visible and deleted_at is null;

alter table public.cms_site_navigation enable row level security;
alter table public.cms_home_sections enable row level security;
drop policy if exists "Public reads visible navigation" on public.cms_site_navigation;
create policy "Public reads visible navigation" on public.cms_site_navigation for select using (visible);
drop policy if exists "Public reads home sections" on public.cms_home_sections;
create policy "Public reads home sections" on public.cms_home_sections for select using (true);

-- Las APIs administrativas usan SUPABASE_SECRET_KEY y no dependen de permisos del cliente.
-- Ocultar una opción o sección no elimina rutas ni contenidos.

