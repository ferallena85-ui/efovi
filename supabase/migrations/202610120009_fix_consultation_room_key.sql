begin;

create or replace function public.create_consultation_request(
  p_teacher_id text,
  p_requester_name text,
  p_requester_email text,
  p_modality text,
  p_starts_at timestamptz,
  p_reason text,
  p_consent boolean
) returns public.consultation_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_teacher public.cms_teachers%rowtype;
  v_duration integer;
  v_end timestamptz;
  v_row public.consultation_requests;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if not p_consent then raise exception 'CONSENT_REQUIRED'; end if;

  select * into v_teacher
  from public.cms_teachers
  where id = p_teacher_id
    and consultations_enabled
    and professional_access_active
    and professional_suspended_at is null
    and active
    and status = 'published'
    and deleted_at is null
  for share;

  if not found then raise exception 'TEACHER_UNAVAILABLE'; end if;
  if p_modality not in ('virtual', 'presencial')
    or not (v_teacher.consultation_modalities ? p_modality)
  then raise exception 'MODALITY_UNAVAILABLE'; end if;
  if p_starts_at < now() + make_interval(hours => v_teacher.minimum_notice_hours)
  then raise exception 'MINIMUM_NOTICE'; end if;

  v_duration := case
    when p_modality = 'virtual' then v_teacher.virtual_duration_minutes
    else v_teacher.in_person_duration_minutes
  end;
  v_end := p_starts_at + make_interval(mins => v_duration);

  update public.consultation_requests
  set status = 'cancelled',
      status_note = 'Solicitud vencida automáticamente',
      cancelled_at = now(),
      updated_at = now()
  where teacher_id = p_teacher_id
    and status = 'pending'
    and expires_at < now();

  insert into public.consultation_requests(
    teacher_id, user_id, requester_name, requester_email, modality,
    starts_at, ends_at, reason, consent_at, expires_at, room_key
  ) values (
    p_teacher_id, auth.uid(), trim(p_requester_name), lower(trim(p_requester_email)),
    p_modality, p_starts_at, v_end, coalesce(trim(p_reason), ''), now(),
    now() + make_interval(mins => v_teacher.pending_expiry_minutes),
    replace(gen_random_uuid()::text, '-', '')
  ) returning * into v_row;

  return v_row;
exception
  when unique_violation or exclusion_violation then
    raise exception 'SLOT_UNAVAILABLE';
end
$$;

revoke all on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) from public;
grant execute on function public.create_consultation_request(text,text,text,text,timestamptz,text,boolean) to authenticated;

commit;
notify pgrst, 'reload schema';
