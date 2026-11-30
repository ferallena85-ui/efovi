-- Membresía única EFOVI. Migración aditiva y no destructiva.
create table if not exists public.membership_plan_settings (
  id boolean primary key default true check (id),
  code text not null default 'efovi' check (code = 'efovi'),
  name text not null default 'Membresía EFOVI',
  price_amount numeric(12,2) not null default 20000 check (price_amount >= 0),
  currency text not null default 'ARS' check (currency = 'ARS'),
  billing_frequency integer not null default 1 check (billing_frequency > 0),
  billing_frequency_type text not null default 'months' check (billing_frequency_type = 'months'),
  consultation_discount_percent numeric(5,2) not null default 25 check (consultation_discount_percent between 0 and 100),
  benefits jsonb not null default '["Acceso a todos los cursos publicados","Acceso a recursos y Parashot exclusivas","25% de descuento en consultas","Aula, progreso y certificados según cada curso"]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.membership_plan_settings(id) values(true) on conflict(id) do nothing;

alter table public.membership_subscriptions drop constraint if exists membership_subscriptions_plan_code_check;
alter table public.membership_subscriptions add constraint membership_subscriptions_plan_code_check
  check (plan_code in ('free','membership_courses','membership_complete','efovi')) not valid;
alter table public.membership_subscriptions validate constraint membership_subscriptions_plan_code_check;
alter table public.membership_subscriptions add column if not exists plan_price_amount numeric(12,2);
alter table public.membership_subscriptions add column if not exists currency text default 'ARS';
alter table public.membership_subscriptions add column if not exists next_payment_at timestamptz;
alter table public.membership_subscriptions add column if not exists cancelled_at timestamptz;
alter table public.membership_subscriptions add column if not exists provider_status text;
alter table public.membership_subscriptions add column if not exists external_reference text;
alter table public.membership_subscriptions add column if not exists metadata jsonb not null default '{}'::jsonb;
create unique index if not exists membership_subscriptions_provider_subscription_uidx
  on public.membership_subscriptions(provider,provider_subscription_id) where provider_subscription_id is not null;
create unique index if not exists membership_subscriptions_external_reference_uidx
  on public.membership_subscriptions(external_reference) where external_reference is not null;

alter table public.cms_resources add column if not exists access_level text not null default 'free';
alter table public.cms_resources drop constraint if exists cms_resources_access_level_check;
alter table public.cms_resources add constraint cms_resources_access_level_check check(access_level in ('free','members')) not valid;
alter table public.cms_resources validate constraint cms_resources_access_level_check;
alter table public.cms_parasha add column if not exists access_level text not null default 'free';
alter table public.cms_parasha drop constraint if exists cms_parasha_access_level_check;
alter table public.cms_parasha add constraint cms_parasha_access_level_check check(access_level in ('free','members')) not valid;
alter table public.cms_parasha validate constraint cms_parasha_access_level_check;

alter table public.consultation_requests add column if not exists standard_fee_ars numeric(12,2);
alter table public.consultation_requests add column if not exists membership_discount_percent numeric(5,2) not null default 0;
alter table public.consultation_requests add column if not exists discount_amount_ars numeric(12,2) not null default 0;
alter table public.consultation_requests add column if not exists final_fee_ars numeric(12,2);

alter table public.membership_plan_settings enable row level security;
drop policy if exists "Public reads active membership plan" on public.membership_plan_settings;
create policy "Public reads active membership plan" on public.membership_plan_settings for select using(active=true);

comment on table public.membership_plan_settings is 'Configuración comercial vigente; cada suscripción guarda además el precio contratado.';
comment on column public.cms_resources.access_level is 'free o members; no elimina ni altera contenidos existentes.';
comment on column public.cms_parasha.access_level is 'free o members; no elimina ni altera contenidos existentes.';
