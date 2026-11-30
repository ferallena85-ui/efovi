begin;
create extension if not exists pgcrypto;

alter table public.profiles add column if not exists must_change_password boolean not null default false;
alter table public.cms_teachers add column if not exists professional_access_active boolean not null default false;
alter table public.cms_teachers add column if not exists professional_suspended_at timestamptz;
alter table public.cms_teachers add column if not exists virtual_fee_ars numeric(12,2);
alter table public.cms_teachers add column if not exists in_person_fee_ars numeric(12,2);
alter table public.cms_teachers add column if not exists virtual_duration_minutes integer not null default 60;
alter table public.cms_teachers add column if not exists in_person_duration_minutes integer not null default 60;
do $$ begin alter table public.cms_teachers add constraint cms_teachers_fees_nonnegative check((virtual_fee_ars is null or virtual_fee_ars>=0) and(in_person_fee_ars is null or in_person_fee_ars>=0)) not valid; exception when duplicate_object then null; end $$;

create table if not exists public.professional_permissions(
 teacher_id text primary key references public.cms_teachers(id) on delete cascade,
 manage_appointments boolean not null default false,
 manage_availability boolean not null default false,
 manage_fees boolean not null default false,
 manage_google_meet boolean not null default false,
 edit_profile boolean not null default false,
 create_resources boolean not null default false,
 edit_own_resources boolean not null default false,
 publish_resources boolean not null default false,
 create_courses boolean not null default false,
 publish_courses boolean not null default false,
 updated_at timestamptz not null default now(), updated_by uuid references auth.users(id) on delete set null
);

create table if not exists public.professional_audit_log(
 id uuid primary key default gen_random_uuid(), actor_user_id uuid references auth.users(id) on delete set null,
 teacher_id text references public.cms_teachers(id) on delete set null, action text not null,
 entity_type text not null, entity_id text, old_values jsonb, new_values jsonb,
 created_at timestamptz not null default now()
);
create index if not exists professional_audit_teacher_idx on public.professional_audit_log(teacher_id,created_at desc);

alter table public.consultation_requests add column if not exists quoted_fee_ars numeric(12,2);
do $$ begin alter table public.consultation_requests add constraint consultation_requests_fee_nonnegative check(quoted_fee_ars is null or quoted_fee_ars>=0) not valid; exception when duplicate_object then null; end $$;
alter table public.cms_resources add column if not exists author_teacher_id text references public.cms_teachers(id) on delete set null;
alter table public.cms_resources add column if not exists review_status text not null default 'not_required';
do $$ begin alter table public.cms_resources add constraint cms_resources_review_status_check check(review_status in('not_required','draft','pending_review','approved','rejected')) not valid; exception when duplicate_object then null; end $$;
create index if not exists cms_resources_author_idx on public.cms_resources(author_teacher_id,status,updated_at desc);

create or replace function public.has_professional_permission(permission_name text)
returns boolean language sql stable security definer set search_path=public as $$
 select exists(
  select 1 from public.cms_teachers t join public.professional_permissions p on p.teacher_id=t.id
  where t.auth_user_id=auth.uid() and t.professional_access_active and t.professional_suspended_at is null and t.deleted_at is null
  and case permission_name
   when 'manage_appointments' then p.manage_appointments when 'manage_availability' then p.manage_availability
   when 'manage_fees' then p.manage_fees when 'manage_google_meet' then p.manage_google_meet
   when 'edit_profile' then p.edit_profile when 'create_resources' then p.create_resources
   when 'edit_own_resources' then p.edit_own_resources when 'publish_resources' then p.publish_resources
   when 'create_courses' then p.create_courses when 'publish_courses' then p.publish_courses else false end
 );
$$;

alter table public.professional_permissions enable row level security;
alter table public.professional_audit_log enable row level security;
drop policy if exists "Professionals read own permissions" on public.professional_permissions;
create policy "Professionals read own permissions" on public.professional_permissions for select using(exists(select 1 from public.cms_teachers t where t.id=teacher_id and t.auth_user_id=auth.uid()));
drop policy if exists "Professionals read own audit" on public.professional_audit_log;
create policy "Professionals read own audit" on public.professional_audit_log for select using(exists(select 1 from public.cms_teachers t where t.id=teacher_id and t.auth_user_id=auth.uid()));

drop policy if exists "Professionals read own availability" on public.teacher_weekly_availability;
create policy "Professionals read own availability" on public.teacher_weekly_availability for select using(public.has_professional_permission('manage_availability') and exists(select 1 from public.cms_teachers t where t.id=teacher_id and t.auth_user_id=auth.uid()));
drop policy if exists "Professionals read own exceptions" on public.teacher_availability_exceptions;
create policy "Professionals read own exceptions" on public.teacher_availability_exceptions for select using(public.has_professional_permission('manage_availability') and exists(select 1 from public.cms_teachers t where t.id=teacher_id and t.auth_user_id=auth.uid()));

commit;
notify pgrst,'reload schema';
