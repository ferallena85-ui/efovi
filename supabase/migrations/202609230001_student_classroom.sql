-- Aula del alumno EFOVI. Migración no destructiva: revisar y ejecutar manualmente.
create extension if not exists pgcrypto;

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.cms_courses(id) on update cascade on delete cascade,
  position integer not null check (position >= 0),
  title text not null default '',
  duration text not null default '',
  topics jsonb not null default '[]'::jsonb check (jsonb_typeof(topics) = 'array'),
  video_url text,
  pdf_path text,
  pdf_name text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists course_modules_course_idx on public.course_modules(course_id, position) where archived_at is null;
create unique index if not exists course_modules_active_position_uidx on public.course_modules(course_id, position) where archived_at is null;

create table if not exists public.course_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  position integer not null check (position between 1 and 10),
  prompt text not null default '',
  choices jsonb not null default '["","","",""]'::jsonb check (jsonb_typeof(choices) = 'array' and jsonb_array_length(choices) = 4),
  correct_option smallint not null check (correct_option between 0 and 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(module_id, position)
);

create table if not exists public.student_course_enrollments (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.cms_courses(id) on update cascade on delete cascade,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  primary key(user_id, course_id)
);

create table if not exists public.student_module_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.cms_courses(id) on update cascade on delete cascade,
  module_id uuid not null references public.course_modules(id) on delete restrict,
  approved boolean not null default false,
  best_score smallint not null default 0 check (best_score between 0 and 10),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key(user_id, module_id)
);
create index if not exists student_module_progress_course_idx on public.student_module_progress(user_id, course_id);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.cms_courses(id) on update cascade on delete cascade,
  module_id uuid not null references public.course_modules(id) on delete restrict,
  score smallint not null check (score between 0 and 10),
  percentage smallint not null check (percentage between 0 and 100),
  approved boolean not null,
  answers jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now()
);
create index if not exists quiz_attempts_student_module_idx on public.quiz_attempts(user_id, module_id, submitted_at desc);

alter table public.course_modules enable row level security;
alter table public.course_quiz_questions enable row level security;
alter table public.student_course_enrollments enable row level security;
alter table public.student_module_progress enable row level security;
alter table public.quiz_attempts enable row level security;

-- Las tablas editoriales no tienen políticas públicas: se administran con la clave secreta
-- y se entregan al alumno exclusivamente mediante endpoints de servidor con autorización.
drop policy if exists "Students read own enrollments" on public.student_course_enrollments;
create policy "Students read own enrollments" on public.student_course_enrollments for select using (auth.uid() = user_id);
drop policy if exists "Students read own progress" on public.student_module_progress;
create policy "Students read own progress" on public.student_module_progress for select using (auth.uid() = user_id);
drop policy if exists "Students read own attempts" on public.quiz_attempts;
create policy "Students read own attempts" on public.quiz_attempts for select using (auth.uid() = user_id);

-- Bucket privado. Los PDFs se sirven mediante URL firmada generada en backend.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-materials', 'course-materials', false, 15728640, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- No se insertan cursos, módulos, preguntas, alumnos ni datos de demostración.
