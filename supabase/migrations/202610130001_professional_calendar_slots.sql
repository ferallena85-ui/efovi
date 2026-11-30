begin;

create table if not exists public.teacher_availability_slots (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null references public.cms_teachers(id) on delete cascade,
  modality text not null check (modality in ('virtual','presencial')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  source text not null default 'manual' check (source in ('manual','range')),
  batch_id uuid,
  note text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teacher_availability_slots_valid_range check (ends_at > starts_at),
  constraint teacher_availability_slots_unique_start unique (teacher_id, modality, starts_at)
);

create index if not exists teacher_availability_slots_lookup_idx
  on public.teacher_availability_slots(teacher_id, modality, starts_at)
  where active;

alter table public.teacher_availability_slots enable row level security;
revoke all on public.teacher_availability_slots from anon, authenticated;

-- Las solicitudes pendientes no vencen ni liberan el horario automáticamente.
update public.consultation_requests set expires_at = null where status = 'pending';

create or replace function public.create_consultation_request(
  p_teacher_id text,
  p_requester_name text,
  p_requester_email text,
  p_modality text,
  p_starts_at timestamptz,
  p_reason text,
  p_consent boolean
) returns public.consultation_requests
language plpgsql security definer set search_path = public as $$
declare
  v_teacher public.cms_teachers%rowtype;
  v_duration integer;
  v_end timestamptz;
  v_row public.consultation_requests;
  v_local_start timestamp;
  v_local_end timestamp;
  v_allowed boolean := false;
  v_blocked boolean := false;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if not p_consent then raise exception 'CONSENT_REQUIRED'; end if;

  select * into v_teacher from public.cms_teachers
  where id=p_teacher_id and consultations_enabled and professional_access_active
    and professional_suspended_at is null and active and status='published' and deleted_at is null
  for share;
  if not found then raise exception 'TEACHER_UNAVAILABLE'; end if;
  if p_modality not in ('virtual','presencial') or not (v_teacher.consultation_modalities ? p_modality)
  then raise exception 'MODALITY_UNAVAILABLE'; end if;
  if p_starts_at < now()+make_interval(hours=>v_teacher.minimum_notice_hours)
  then raise exception 'MINIMUM_NOTICE'; end if;

  select s.ends_at into v_end from public.teacher_availability_slots s
  where s.teacher_id=p_teacher_id and s.modality=p_modality and s.starts_at=p_starts_at and s.active
  limit 1;
  v_allowed := found;

  if not v_allowed then
    v_duration := case when p_modality='virtual' then v_teacher.virtual_duration_minutes else v_teacher.in_person_duration_minutes end;
    v_end := p_starts_at+make_interval(mins=>v_duration);
    v_local_start := p_starts_at at time zone coalesce(v_teacher.agenda_timezone,'America/Argentina/Buenos_Aires');
    v_local_end := v_end at time zone coalesce(v_teacher.agenda_timezone,'America/Argentina/Buenos_Aires');
    select exists(select 1 from public.teacher_weekly_availability w
      where w.teacher_id=p_teacher_id and w.active and w.modality=p_modality
        and w.weekday=extract(dow from v_local_start)::int and v_local_start::time>=w.start_time
        and v_local_end::date=v_local_start::date and v_local_end::time<=w.end_time)
      or exists(select 1 from public.teacher_availability_exceptions e
      where e.teacher_id=p_teacher_id and e.exception_date=v_local_start::date and e.exception_type='available'
        and (e.modality is null or e.modality=p_modality)
        and (e.start_time is null or (v_local_start::time>=e.start_time and v_local_end::time<=e.end_time)))
      into v_allowed;
  else
    v_local_start := p_starts_at at time zone coalesce(v_teacher.agenda_timezone,'America/Argentina/Buenos_Aires');
    v_local_end := v_end at time zone coalesce(v_teacher.agenda_timezone,'America/Argentina/Buenos_Aires');
  end if;

  select exists(select 1 from public.teacher_availability_exceptions e
    where e.teacher_id=p_teacher_id and e.exception_date=v_local_start::date and e.exception_type='blocked'
      and (e.modality is null or e.modality=p_modality)
      and (e.start_time is null or tsrange(v_local_start,v_local_end,'[)') && tsrange(e.exception_date+e.start_time,e.exception_date+e.end_time,'[)')))
    into v_blocked;
  if not v_allowed or v_blocked then raise exception 'SLOT_UNAVAILABLE'; end if;

  insert into public.consultation_requests(
    teacher_id,user_id,requester_name,requester_email,modality,starts_at,ends_at,
    reason,consent_at,expires_at,room_key
  ) values (
    p_teacher_id,auth.uid(),trim(p_requester_name),lower(trim(p_requester_email)),p_modality,
    p_starts_at,v_end,coalesce(trim(p_reason),''),now(),null,replace(gen_random_uuid()::text,'-','')
  ) returning * into v_row;
  return v_row;
exception when unique_violation or exclusion_violation then raise exception 'SLOT_UNAVAILABLE';
end $$;

revoke all on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) from public;
grant execute on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) to authenticated;

commit;
notify pgrst, 'reload schema';
