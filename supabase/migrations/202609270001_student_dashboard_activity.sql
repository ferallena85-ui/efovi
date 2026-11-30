-- Actividad real del dashboard del alumno. Migración no destructiva.
alter table public.student_course_enrollments
  add column if not exists last_accessed_at timestamptz;

create index if not exists student_course_enrollments_last_accessed_idx
  on public.student_course_enrollments(user_id, last_accessed_at desc nulls last);
