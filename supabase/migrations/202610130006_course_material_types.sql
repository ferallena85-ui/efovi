begin;

alter table public.course_module_materials
  add column if not exists material_type text not null default 'pdf',
  add column if not exists external_url text;

alter table public.course_module_materials
  alter column storage_path drop not null;

do $$ begin
  alter table public.course_module_materials add constraint course_module_materials_type_check
    check (material_type in ('video','pdf','image','link'));
exception when duplicate_object then null; end $$;

update public.course_module_materials
set material_type = case
  when mime_type like 'image/%' then 'image'
  else 'pdf'
end
where material_type is null
   or material_type = ''
   or (material_type = 'pdf' and mime_type like 'image/%');

alter table public.course_module_materials drop constraint if exists course_module_materials_module_id_storage_path_key;
create unique index if not exists course_module_materials_file_unique
  on public.course_module_materials(module_id, storage_path)
  where storage_path is not null;

alter table public.course_module_materials drop constraint if exists course_module_materials_source_check;
alter table public.course_module_materials add constraint course_module_materials_source_check check (
  (material_type in ('pdf','image') and storage_path is not null)
  or (material_type in ('video','link') and external_url is not null)
);

update storage.buckets
set public = false,
    file_size_limit = 20971520,
    allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp']
where id = 'course-materials';

commit;
