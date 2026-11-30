-- Nuevas cuentas sin suscripción Free automática. No modifica registros históricos.
create or replace function public.handle_new_efovi_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,first_name,last_name,email,phone,country,province,city)
  values(new.id,coalesce(new.raw_user_meta_data->>'first_name',''),coalesce(new.raw_user_meta_data->>'last_name',''),coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'phone',''),coalesce(new.raw_user_meta_data->>'country',''),coalesce(new.raw_user_meta_data->>'province',''),coalesce(new.raw_user_meta_data->>'city',''))
  on conflict(id) do update set first_name=excluded.first_name,last_name=excluded.last_name,email=excluded.email,phone=excluded.phone,country=excluded.country,province=excluded.province,city=excluded.city,updated_at=now();
  return new;
end;
$$;
