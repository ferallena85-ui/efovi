begin;
alter table public.cms_teachers add column if not exists directory_visible boolean not null default true;
create index if not exists cms_teachers_public_directory_idx on public.cms_teachers(directory_visible, display_order) where deleted_at is null and active = true and status = 'published';
alter table public.cms_teacher_page_settings
  add column if not exists regular_plan_name text not null default 'Tarifa habitual',
  add column if not exists regular_plan_description text not null default 'Disponible para visitantes y usuarios sin una membresía activa. Se aplica la tarifa estándar definida por cada profesional.',
  add column if not exists member_plan_name text not null default 'Miembros EFOVI',
  add column if not exists member_plan_description text not null default 'Beneficio exclusivo para miembros con una suscripción activa.',
  add column if not exists regular_button_text text not null default 'Ver docentes',
  add column if not exists member_button_text text not null default 'Contratar membresía',
  add column if not exists rates_note text not null default 'El descuento se valida al solicitar el turno y se aplica sobre la tarifa vigente del profesional.';
update public.cms_teacher_page_settings set benefits = '[]'::jsonb, updated_at = now() where id = true and jsonb_array_length(coalesce(benefits, '[]'::jsonb)) <> 2;
commit;
notify pgrst, 'reload schema';
