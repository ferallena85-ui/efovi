-- Username estable y roles de autorización para EFOVI. Migración no destructiva.
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists role text not null default 'student';

create unique index if not exists profiles_username_ci_uidx
  on public.profiles (lower(username))
  where username is not null and username <> '';

create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'authenticated'
     and (new.role is distinct from old.role or new.username is distinct from old.username) then
    raise exception 'No podés modificar el rol o username desde el cliente.';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_privileges_trigger on public.profiles;
create trigger protect_profile_privileges_trigger
before update on public.profiles
for each row execute function public.protect_profile_privileges();

-- El aprovisionamiento administrativo se realiza explícitamente fuera de esta migración.
