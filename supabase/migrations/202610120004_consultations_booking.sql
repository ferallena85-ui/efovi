begin;
create extension if not exists pgcrypto;

alter table public.cms_teachers add column if not exists auth_user_id uuid references auth.users(id) on delete set null;
alter table public.cms_teachers add column if not exists consultations_enabled boolean not null default false;
alter table public.cms_teachers add column if not exists consultation_modalities jsonb not null default '[]'::jsonb;
alter table public.cms_teachers add column if not exists session_duration_minutes integer not null default 60;
alter table public.cms_teachers add column if not exists agenda_timezone text not null default 'America/Argentina/Buenos_Aires';
alter table public.cms_teachers add column if not exists minimum_notice_hours integer not null default 24;
alter table public.cms_teachers add column if not exists pending_expiry_minutes integer not null default 60;
alter table public.cms_teachers add column if not exists room_window_before_minutes integer not null default 15;
alter table public.cms_teachers add column if not exists room_window_after_minutes integer not null default 15;

do $$ begin alter table public.cms_teachers add constraint cms_teachers_session_duration_check check(session_duration_minutes between 15 and 480); exception when duplicate_object then null; end $$;
do $$ begin alter table public.cms_teachers add constraint cms_teachers_notice_check check(minimum_notice_hours between 0 and 8760); exception when duplicate_object then null; end $$;
do $$ begin alter table public.cms_teachers add constraint cms_teachers_modalities_check check(jsonb_typeof(consultation_modalities)='array' and consultation_modalities <@ '["virtual","presencial"]'::jsonb); exception when duplicate_object then null; end $$;
create unique index if not exists cms_teachers_auth_user_uidx on public.cms_teachers(auth_user_id) where auth_user_id is not null and deleted_at is null;

create table if not exists public.teacher_weekly_availability(
 id uuid primary key default gen_random_uuid(), teacher_id text not null references public.cms_teachers(id) on delete cascade,
 modality text not null check(modality in('virtual','presencial')), weekday smallint not null check(weekday between 0 and 6),
 start_time time not null, end_time time not null, active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(start_time<end_time)
);
create index if not exists teacher_weekly_availability_lookup_idx on public.teacher_weekly_availability(teacher_id,modality,weekday,active);

create table if not exists public.teacher_availability_exceptions(
 id uuid primary key default gen_random_uuid(), teacher_id text not null references public.cms_teachers(id) on delete cascade,
 exception_date date not null, modality text check(modality in('virtual','presencial')),
 exception_type text not null check(exception_type in('blocked','available')), start_time time, end_time time,
 note text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check((start_time is null and end_time is null) or (start_time is not null and end_time is not null and start_time<end_time))
);
create index if not exists teacher_availability_exceptions_lookup_idx on public.teacher_availability_exceptions(teacher_id,exception_date,modality);

create table if not exists public.consultation_requests(
 id uuid primary key default gen_random_uuid(), teacher_id text not null references public.cms_teachers(id) on delete restrict,
 user_id uuid references auth.users(id) on delete set null, requester_name text not null, requester_email text not null,
 modality text not null check(modality in('virtual','presencial')), starts_at timestamptz not null, ends_at timestamptz not null,
 reason text not null default '', consent_at timestamptz not null,
 status text not null default 'pending' check(status in('pending','confirmed','rejected','cancelled','completed')),
 expires_at timestamptz, meeting_provider text check(meeting_provider in('jitsi','google_meet','external')),
 meeting_url text, room_key text unique, status_note text not null default '',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 confirmed_at timestamptz, cancelled_at timestamptz, completed_at timestamptz, check(starts_at<ends_at)
);
create index if not exists consultation_requests_user_idx on public.consultation_requests(user_id,starts_at desc);
create index if not exists consultation_requests_teacher_idx on public.consultation_requests(teacher_id,status,starts_at);
create unique index if not exists consultation_requests_slot_uidx on public.consultation_requests(teacher_id,starts_at)
 where status in('pending','confirmed');

alter table public.teacher_weekly_availability enable row level security;
alter table public.teacher_availability_exceptions enable row level security;
alter table public.consultation_requests enable row level security;

-- La disponibilidad se entrega únicamente mediante endpoints autenticados.
-- No se crean políticas públicas para evitar exponer bloqueos, notas o patrones de agenda.
drop policy if exists "Users read own consultations" on public.consultation_requests;
create policy "Users read own consultations" on public.consultation_requests for select using(auth.uid()=user_id);
drop policy if exists "Professionals read assigned consultations" on public.consultation_requests;
create policy "Professionals read assigned consultations" on public.consultation_requests for select using(exists(select 1 from public.cms_teachers t where t.id=teacher_id and t.auth_user_id=auth.uid()));

create or replace function public.create_consultation_request(
 p_teacher_id text,p_requester_name text,p_requester_email text,p_modality text,p_starts_at timestamptz,p_reason text,p_consent boolean
) returns public.consultation_requests language plpgsql security definer set search_path=public as $$
declare v_teacher public.cms_teachers%rowtype;v_end timestamptz;v_row public.consultation_requests;
begin
 if auth.uid() is null then raise exception 'AUTH_REQUIRED';end if;
 if not p_consent then raise exception 'CONSENT_REQUIRED';end if;
 select * into v_teacher from public.cms_teachers where id=p_teacher_id and consultations_enabled and active and status='published' and deleted_at is null for share;
 if not found then raise exception 'TEACHER_UNAVAILABLE';end if;
 if p_modality not in('virtual','presencial') or not(v_teacher.consultation_modalities ? p_modality) then raise exception 'MODALITY_UNAVAILABLE';end if;
 if p_starts_at < now()+make_interval(hours=>v_teacher.minimum_notice_hours) then raise exception 'MINIMUM_NOTICE';end if;
 v_end:=p_starts_at+make_interval(mins=>v_teacher.session_duration_minutes);
 update public.consultation_requests set status='cancelled',status_note='Solicitud vencida automáticamente',cancelled_at=now(),updated_at=now() where teacher_id=p_teacher_id and status='pending' and expires_at<now();
 insert into public.consultation_requests(teacher_id,user_id,requester_name,requester_email,modality,starts_at,ends_at,reason,consent_at,expires_at,room_key)
 values(p_teacher_id,auth.uid(),trim(p_requester_name),lower(trim(p_requester_email)),p_modality,p_starts_at,v_end,coalesce(trim(p_reason),''),now(),now()+make_interval(mins=>v_teacher.pending_expiry_minutes),encode(gen_random_bytes(24),'hex')) returning * into v_row;
 return v_row;
exception when unique_violation then raise exception 'SLOT_UNAVAILABLE';end$$;
revoke all on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) from public;
grant execute on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) to authenticated;

commit;
notify pgrst,'reload schema';
