-- Control del dropdown del menú principal. No elimina ni modifica contenido.
alter table public.cms_site_navigation
  add column if not exists dropdown_enabled boolean not null default true;

update public.cms_site_navigation
set dropdown_enabled = false
where item_key in ('inicio', 'carrera');

comment on column public.cms_site_navigation.dropdown_enabled is
  'Controla si el botón principal muestra opciones derivadas de su módulo.';
