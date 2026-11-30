begin;

alter table public.consultation_requests
  add column if not exists meeting_access_enabled boolean not null default false;

create table if not exists public.consultation_settings (
  id boolean primary key default true check (id),
  request_confirmation_message text not null default 'Tu solicitud de consulta fue enviada correctamente. En breve el profesional revisará tu solicitud. Estate atento a tu correo electrónico, donde recibirás novedades sobre la confirmación de tu turno.',
  appointment_confirmed_message text not null default 'Tu turno fue confirmado por el profesional. Revisá la fecha, el horario y la modalidad de tu consulta.',
  updated_at timestamptz not null default now()
);

insert into public.consultation_settings (id)
values (true)
on conflict (id) do nothing;

alter table public.consultation_settings enable row level security;
revoke all on public.consultation_settings from anon, authenticated;

commit;
notify pgrst, 'reload schema';
