-- Habilitación explícita y no destructiva del cuestionario por curso.
-- Los cursos que ya tienen preguntas quedan habilitados; los demás quedan deshabilitados.
alter table public.cms_courses
  add column if not exists quiz_enabled boolean;

update public.cms_courses as course
set quiz_enabled = exists (
  select 1
  from public.course_modules as module
  join public.course_quiz_questions as question on question.module_id = module.id
  where module.course_id = course.id
    and module.archived_at is null
)
where course.quiz_enabled is null;

alter table public.cms_courses
  alter column quiz_enabled set default false;

alter table public.cms_courses
  alter column quiz_enabled set not null;

comment on column public.cms_courses.quiz_enabled is
  'Controla si la evaluación se muestra y puede enviarse. No elimina preguntas existentes.';
