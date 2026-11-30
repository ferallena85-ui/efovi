-- Primera etapa de pagos de cursos EFOVI.
-- Migración no destructiva: ejecutar manualmente en Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  course_id text references public.cms_courses(id) on update cascade on delete restrict,
  -- UUID compatible con membership_subscriptions.id. Se conserva como referencia
  -- histórica aun si la suscripción o la cuenta se eliminan posteriormente.
  membership_id uuid,
  provider text not null check (provider in ('mercadopago', 'manual_transfer')),
  provider_payment_id text,
  external_reference text not null unique,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  payment_method text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','cancelled','refunded')),
  status_detail text,
  metadata jsonb not null default '{}'::jsonb,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(course_id, membership_id) = 1)
);

create unique index if not exists payments_provider_payment_uidx
  on public.payments(provider, provider_payment_id)
  where provider_payment_id is not null;
create index if not exists payments_user_status_idx on public.payments(user_id, status, created_at desc);
create index if not exists payments_course_idx on public.payments(course_id, created_at desc) where course_id is not null;
create unique index if not exists payments_one_open_intent_uidx
  on public.payments(user_id, course_id, provider)
  where status = 'pending' and provider_payment_id is null and course_id is not null and user_id is not null;

alter table public.payments enable row level security;
drop policy if exists "Users read own payments" on public.payments;
create policy "Users read own payments" on public.payments
  for select using (auth.uid() = user_id);

alter table public.student_course_enrollments
  add column if not exists status text,
  add column if not exists source text,
  add column if not exists payment_id uuid references public.payments(id) on delete set null,
  add column if not exists enrolled_at timestamptz;

-- Preserva las inscripciones anteriores. Después del backfill, una inserción incompleta
-- queda revocada por defecto y nunca obtiene acceso accidentalmente.
update public.student_course_enrollments
set status = coalesce(status, 'active'),
    source = coalesce(source, 'free'),
    enrolled_at = coalesce(enrolled_at, created_at, now())
where status is null or source is null or enrolled_at is null;

alter table public.student_course_enrollments
  alter column status set default 'revoked',
  alter column status set not null,
  alter column source set default 'admin',
  alter column source set not null,
  alter column enrolled_at set default now(),
  alter column enrolled_at set not null;

do $$ begin
  alter table public.student_course_enrollments add constraint student_course_enrollments_status_check
    check (status in ('active','revoked'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.student_course_enrollments add constraint student_course_enrollments_source_check
    check (source in ('free','purchase','membership','admin'));
exception when duplicate_object then null; end $$;

create index if not exists student_course_enrollments_active_idx
  on public.student_course_enrollments(user_id, course_id) where status = 'active';

-- No se insertan pagos, compras, alumnos ni datos de demostración.
