-- Identidad y membresías iniciales de alumnos EFOVI. Ejecutar manualmente.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text not null default '',
  phone text not null default '',
  country text not null default '',
  province text not null default '',
  city text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.membership_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null check (plan_code in ('free','membership_courses','membership_complete')),
  status text not null check (status in ('active','pending','past_due','cancelled','expired')),
  provider text,
  provider_subscription_id text,
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists membership_subscriptions_one_active_idx on public.membership_subscriptions(user_id) where status='active';
create index if not exists membership_subscriptions_user_idx on public.membership_subscriptions(user_id,created_at desc);

alter table public.profiles enable row level security;
alter table public.membership_subscriptions enable row level security;
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select using (auth.uid()=id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id);
drop policy if exists "Users read own memberships" on public.membership_subscriptions;
create policy "Users read own memberships" on public.membership_subscriptions for select using (auth.uid()=user_id);

create or replace function public.handle_new_efovi_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,first_name,last_name,email,phone,country,province,city)
  values(new.id,coalesce(new.raw_user_meta_data->>'first_name',''),coalesce(new.raw_user_meta_data->>'last_name',''),coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'phone',''),coalesce(new.raw_user_meta_data->>'country',''),coalesce(new.raw_user_meta_data->>'province',''),coalesce(new.raw_user_meta_data->>'city',''))
  on conflict(id) do update set first_name=excluded.first_name,last_name=excluded.last_name,email=excluded.email,phone=excluded.phone,country=excluded.country,province=excluded.province,city=excluded.city,updated_at=now();
  insert into public.membership_subscriptions(user_id,plan_code,status)
  values(new.id,'free','active')
  on conflict do nothing;
  return new;
end;$$;

drop trigger if exists on_auth_user_created_efovi on auth.users;
create trigger on_auth_user_created_efovi after insert on auth.users for each row execute function public.handle_new_efovi_user();

create or replace function public.current_membership()
returns table(plan_code text,status text,expires_at timestamptz)
language sql stable security invoker as $$
  select m.plan_code,m.status,m.expires_at from public.membership_subscriptions m
  where m.user_id=auth.uid() and m.status='active' order by m.started_at desc limit 1;
$$;

-- No se insertan usuarios ni membresías ficticias.
