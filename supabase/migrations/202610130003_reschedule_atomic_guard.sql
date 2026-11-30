begin;
create or replace function public.guard_consultation_against_reschedules() returns trigger language plpgsql set search_path=public as $$
begin
 if new.status not in('pending','confirmed') then return new;end if;
 perform pg_advisory_xact_lock(hashtextextended(new.teacher_id||new.starts_at::text,0));
 if exists(select 1 from public.consultation_reschedule_requests r where r.teacher_id=new.teacher_id and r.status='pending' and r.consultation_id<>new.id and tstzrange(r.requested_starts_at,r.requested_ends_at,'[)')&&tstzrange(new.starts_at,new.ends_at,'[)')) then raise exception 'SLOT_UNAVAILABLE';end if;
 return new;
end$$;
drop trigger if exists consultation_reschedule_atomic_guard on public.consultation_requests;
create trigger consultation_reschedule_atomic_guard before insert or update of starts_at,ends_at,status on public.consultation_requests for each row execute function public.guard_consultation_against_reschedules();
commit;
