begin;

alter table public.consultation_requests
  add column if not exists student_hidden_at timestamptz,
  add column if not exists rejected_at timestamptz,
  add column if not exists reschedule_count integer not null default 0;

create table if not exists public.consultation_reschedule_requests(
  id uuid primary key default gen_random_uuid(),
  consultation_id uuid not null references public.consultation_requests(id) on delete cascade,
  teacher_id text not null references public.cms_teachers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  original_starts_at timestamptz not null,
  original_ends_at timestamptz not null,
  requested_starts_at timestamptz not null,
  requested_ends_at timestamptz not null,
  status text not null default 'pending' check(status in('pending','accepted','rejected')),
  response_note text not null default '',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint consultation_reschedule_valid_range check(requested_ends_at>requested_starts_at)
);
create unique index if not exists consultation_reschedule_one_pending_idx on public.consultation_reschedule_requests(consultation_id) where status='pending';
create index if not exists consultation_reschedule_slot_idx on public.consultation_reschedule_requests(teacher_id,requested_starts_at) where status='pending';
alter table public.consultation_reschedule_requests enable row level security;
revoke all on public.consultation_reschedule_requests from anon,authenticated;

create or replace function public.request_consultation_reschedule(p_consultation_id uuid,p_starts_at timestamptz)
returns public.consultation_reschedule_requests language plpgsql security definer set search_path=public as $$
declare v_booking public.consultation_requests%rowtype;v_slot public.teacher_availability_slots%rowtype;v_row public.consultation_reschedule_requests;
begin
 if auth.uid() is null then raise exception 'AUTH_REQUIRED';end if;
 select * into v_booking from public.consultation_requests where id=p_consultation_id and user_id=auth.uid() for update;
 if not found then raise exception 'NOT_FOUND';end if;
 if v_booking.status not in('pending','confirmed') or v_booking.starts_at<=now() then raise exception 'NOT_RESCHEDULABLE';end if;
 if v_booking.reschedule_count>=1 or exists(select 1 from public.consultation_reschedule_requests where consultation_id=p_consultation_id and status='pending') then raise exception 'RESCHEDULE_LIMIT';end if;
 select * into v_slot from public.teacher_availability_slots where teacher_id=v_booking.teacher_id and modality=v_booking.modality and starts_at=p_starts_at and active limit 1;
 if not found then raise exception 'SLOT_UNAVAILABLE';end if;
 perform pg_advisory_xact_lock(hashtextextended(v_booking.teacher_id||p_starts_at::text,0));
 if exists(select 1 from public.consultation_requests where teacher_id=v_booking.teacher_id and status in('pending','confirmed') and id<>v_booking.id and tstzrange(starts_at,ends_at,'[)')&&tstzrange(v_slot.starts_at,v_slot.ends_at,'[)'))
 or exists(select 1 from public.consultation_reschedule_requests where teacher_id=v_booking.teacher_id and status='pending' and tstzrange(requested_starts_at,requested_ends_at,'[)')&&tstzrange(v_slot.starts_at,v_slot.ends_at,'[)')) then raise exception 'SLOT_UNAVAILABLE';end if;
 insert into public.consultation_reschedule_requests(consultation_id,teacher_id,user_id,original_starts_at,original_ends_at,requested_starts_at,requested_ends_at)
 values(v_booking.id,v_booking.teacher_id,auth.uid(),v_booking.starts_at,v_booking.ends_at,v_slot.starts_at,v_slot.ends_at) returning * into v_row;return v_row;
end$$;
revoke all on function public.request_consultation_reschedule(uuid,timestamptz) from public;
grant execute on function public.request_consultation_reschedule(uuid,timestamptz) to authenticated;

create or replace function public.decide_consultation_reschedule(p_id uuid,p_teacher_id text,p_accept boolean,p_note text default '')
returns void language plpgsql security definer set search_path=public as $$
declare v_request public.consultation_reschedule_requests%rowtype;
begin
 select * into v_request from public.consultation_reschedule_requests where id=p_id and teacher_id=p_teacher_id and status='pending' for update;
 if not found then raise exception 'NOT_FOUND';end if;
 perform pg_advisory_xact_lock(hashtextextended(v_request.teacher_id||v_request.requested_starts_at::text,0));
 if p_accept then
  if exists(select 1 from public.consultation_requests where teacher_id=v_request.teacher_id and status in('pending','confirmed') and id<>v_request.consultation_id and tstzrange(starts_at,ends_at,'[)')&&tstzrange(v_request.requested_starts_at,v_request.requested_ends_at,'[)')) then raise exception 'SLOT_UNAVAILABLE';end if;
  update public.consultation_requests set starts_at=v_request.requested_starts_at,ends_at=v_request.requested_ends_at,reschedule_count=reschedule_count+1,updated_at=now() where id=v_request.consultation_id;
 end if;
 update public.consultation_reschedule_requests set status=case when p_accept then 'accepted' else 'rejected' end,response_note=coalesce(p_note,''),responded_at=now() where id=p_id;
end$$;
revoke all on function public.decide_consultation_reschedule(uuid,text,boolean,text) from public,anon,authenticated;
grant execute on function public.decide_consultation_reschedule(uuid,text,boolean,text) to service_role;

update public.cms_site_navigation set visible=false where href='/encuentros-en-vivo' or item_key='encuentros';
update public.cms_home_sections set visible=false where section_key='live-events';

commit;
notify pgrst,'reload schema';
