begin;
create extension if not exists btree_gist;
drop index if exists public.consultation_requests_slot_uidx;
do $$ begin
 alter table public.consultation_requests add constraint consultation_requests_no_overlap
 exclude using gist(teacher_id with =,tstzrange(starts_at,ends_at,'[)') with &&) where(status in('pending','confirmed'));
exception when duplicate_object then null;end$$;

create or replace function public.create_consultation_request(
 p_teacher_id text,p_requester_name text,p_requester_email text,p_modality text,p_starts_at timestamptz,p_reason text,p_consent boolean
) returns public.consultation_requests language plpgsql security definer set search_path=public as $$
declare v_teacher public.cms_teachers%rowtype;v_end timestamptz;v_row public.consultation_requests;v_local_start timestamp;v_local_end timestamp;v_allowed boolean;v_blocked boolean;
begin
 if auth.uid() is null then raise exception 'AUTH_REQUIRED';end if;
 if not p_consent then raise exception 'CONSENT_REQUIRED';end if;
 select * into v_teacher from public.cms_teachers where id=p_teacher_id and consultations_enabled and active and status='published' and deleted_at is null for share;
 if not found then raise exception 'TEACHER_UNAVAILABLE';end if;
 if p_modality not in('virtual','presencial') or not(v_teacher.consultation_modalities ? p_modality) then raise exception 'MODALITY_UNAVAILABLE';end if;
 if p_starts_at < now()+make_interval(hours=>v_teacher.minimum_notice_hours) then raise exception 'MINIMUM_NOTICE';end if;
 v_end:=p_starts_at+make_interval(mins=>v_teacher.session_duration_minutes);
 v_local_start:=p_starts_at at time zone v_teacher.agenda_timezone;v_local_end:=v_end at time zone v_teacher.agenda_timezone;
 select exists(select 1 from public.teacher_weekly_availability w where w.teacher_id=p_teacher_id and w.active and w.modality=p_modality and w.weekday=extract(dow from v_local_start)::int and v_local_start::time>=w.start_time and v_local_end::date=v_local_start::date and v_local_end::time<=w.end_time)
 or exists(select 1 from public.teacher_availability_exceptions e where e.teacher_id=p_teacher_id and e.exception_date=v_local_start::date and e.exception_type='available' and(e.modality is null or e.modality=p_modality)and(e.start_time is null or(v_local_start::time>=e.start_time and v_local_end::time<=e.end_time))) into v_allowed;
 select exists(select 1 from public.teacher_availability_exceptions e where e.teacher_id=p_teacher_id and e.exception_date=v_local_start::date and e.exception_type='blocked' and(e.modality is null or e.modality=p_modality)and(e.start_time is null or tsrange(v_local_start,v_local_end,'[)')&&tsrange(e.exception_date+e.start_time,e.exception_date+e.end_time,'[)'))) into v_blocked;
 if not v_allowed or v_blocked then raise exception 'SLOT_UNAVAILABLE';end if;
 update public.consultation_requests set status='cancelled',status_note='Solicitud vencida automáticamente',cancelled_at=now(),updated_at=now() where teacher_id=p_teacher_id and status='pending' and expires_at<now();
 insert into public.consultation_requests(teacher_id,user_id,requester_name,requester_email,modality,starts_at,ends_at,reason,consent_at,expires_at,room_key)
 values(p_teacher_id,auth.uid(),trim(p_requester_name),lower(trim(p_requester_email)),p_modality,p_starts_at,v_end,coalesce(trim(p_reason),''),now(),now()+make_interval(mins=>v_teacher.pending_expiry_minutes),encode(gen_random_bytes(24),'hex')) returning * into v_row;
 return v_row;
exception when exclusion_violation then raise exception 'SLOT_UNAVAILABLE';end$$;
revoke all on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) from public;
grant execute on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) to authenticated;
commit;
notify pgrst,'reload schema';
