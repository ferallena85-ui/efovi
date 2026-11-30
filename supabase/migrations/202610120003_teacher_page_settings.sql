begin;
create table if not exists public.cms_teacher_page_settings(
 id boolean primary key default true check(id),
 eyebrow text not null default 'Directorio EFOVI', title text not null default 'Docentes', subtitle text not null default '',
 description text not null default 'Conocé a los profesionales y docentes que acompañan nuestras propuestas de formación, bienestar y crecimiento personal.',
 hero_visible boolean not null default true,
 meetings_visible boolean not null default true, meetings_title text not null default 'Encuentros individuales con nuestros docentes', meetings_text text not null default 'Si querés profundizar en una temática, recibir orientación o tener un espacio personalizado, podés solicitar un encuentro individual con alguno de nuestros docentes.',
 benefits_visible boolean not null default true, benefits jsonb not null default '[{"title":"Plan Gratis","value":"Tarifa habitual","text":"Acceso a encuentros individuales según disponibilidad del docente."},{"title":"Membresía Cursos","value":"15% OFF","text":"En encuentros individuales con docentes participantes."},{"title":"Membresía Completa","value":"30% OFF","text":"En encuentros individuales con docentes participantes."}]'::jsonb,
 directory_visible boolean not null default true, directory_eyebrow text not null default 'Encontrá el acompañamiento que estás buscando', directory_title text not null default '¿En qué te gustaría profundizar?', directory_text text not null default 'Descubrí los docentes que pueden acompañarte.',
 final_visible boolean not null default true, final_eyebrow text not null default 'Un camino compartido', final_title text not null default 'Formación, acompañamiento y comunidad', final_text text not null default 'En EFOVI creemos en el valor de los encuentros humanos y el conocimiento compartido.', final_quote text not null default 'Tu proceso también puede ser acompañado.',
 block_order jsonb not null default '["hero","meetings","benefits","directory","final"]'::jsonb,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.cms_teacher_page_settings enable row level security;
drop policy if exists "Public read teacher page settings" on public.cms_teacher_page_settings;
create policy "Public read teacher page settings" on public.cms_teacher_page_settings for select using(true);
insert into public.cms_teacher_page_settings(id) values(true) on conflict(id) do nothing;
commit;
notify pgrst,'reload schema';
