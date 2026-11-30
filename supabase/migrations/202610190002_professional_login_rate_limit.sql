begin;

create table if not exists public.professional_login_attempts (
  identifier_hash text primary key,
  failed_count integer not null default 0 check (failed_count >= 0),
  window_started_at timestamptz not null default now(),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.professional_login_attempts enable row level security;
revoke all on table public.professional_login_attempts from anon, authenticated;

comment on table public.professional_login_attempts is
  'Contadores privados para limitar intentos de acceso al portal profesional. Solo service_role.';

commit;
