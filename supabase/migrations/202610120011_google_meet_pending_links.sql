begin;

alter table public.consultation_requests
  drop constraint if exists consultation_requests_google_meet_url_check;

alter table public.consultation_requests
  add constraint consultation_requests_google_meet_url_check check (
    meeting_url is null or (
      modality = 'virtual'
      and meeting_provider = 'google_meet'
      and meeting_url ~* '^https://meet\.google\.com/[a-z]{3}-[a-z]{4}-[a-z]{3}/?$'
    )
  ) not valid;

commit;
notify pgrst, 'reload schema';
