begin;

alter table public.student_module_progress
  add column if not exists completed boolean not null default false;

-- Los módulos aprobados antes de esta ampliación ya estaban considerados terminados.
update public.student_module_progress
set completed = true
where approved = true and completed = false;

create index if not exists student_module_progress_completion_idx
  on public.student_module_progress(user_id, course_id, completed);

commit;

