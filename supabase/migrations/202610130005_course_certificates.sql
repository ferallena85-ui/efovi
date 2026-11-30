begin;

alter table public.cms_courses
  add column if not exists certificate_enabled boolean not null default true;

comment on column public.cms_courses.certificate_enabled is
  'Permite mostrar y emitir el certificado de finalización de este curso.';

commit;
