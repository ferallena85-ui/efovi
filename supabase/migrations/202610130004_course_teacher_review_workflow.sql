begin;

alter table public.cms_courses
  add column if not exists created_by_teacher_id text references public.cms_teachers(id) on delete set null,
  add column if not exists review_status text not null default 'approved',
  add column if not exists review_note text,
  add column if not exists pending_changes jsonb,
  add column if not exists submitted_at timestamptz,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;

do $$ begin
  alter table public.cms_courses add constraint cms_courses_review_status_check
    check (review_status in ('draft','pending_review','changes_requested','approved'));
exception when duplicate_object then null; end $$;

create table if not exists public.cms_course_teachers (
  course_id text not null references public.cms_courses(id) on delete cascade,
  teacher_id text not null references public.cms_teachers(id) on delete cascade,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (course_id, teacher_id)
);

create index if not exists cms_course_teachers_teacher_idx
  on public.cms_course_teachers(teacher_id, course_id);
create index if not exists cms_courses_review_status_idx
  on public.cms_courses(review_status, submitted_at desc);

insert into public.cms_course_teachers(course_id, teacher_id)
select id, teacher_id from public.cms_courses where teacher_id is not null
on conflict (course_id, teacher_id) do nothing;

alter table public.cms_course_teachers enable row level security;

drop policy if exists "course teacher links public read" on public.cms_course_teachers;
create policy "course teacher links public read"
on public.cms_course_teachers for select
using (
  exists (
    select 1 from public.cms_courses c
    where c.id = course_id and c.status = 'published' and c.visible = true
  )
);

comment on column public.cms_courses.pending_changes is
  'Borrador completo propuesto por un docente para revisión; nunca se usa en el render público.';

commit;
