begin;

alter table public.cms_podcast_settings
  add column if not exists welcome_title text not null default 'Bienvenidos al Podcast EFOVI',
  add column if not exists welcome_subtitle text not null default 'Conversaciones para aprender, crecer y transformar.',
  add column if not exists welcome_media_type text not null default 'image',
  add column if not exists welcome_image_url text,
  add column if not exists welcome_image_path text,
  add column if not exists welcome_image_alt text not null default '',
  add column if not exists welcome_video_id text,
  add column if not exists welcome_button_label text not null default 'IR AL PODCAST';

alter table public.cms_podcast_settings drop constraint if exists cms_podcast_settings_welcome_media_type_check;
alter table public.cms_podcast_settings add constraint cms_podcast_settings_welcome_media_type_check check (welcome_media_type in ('image','video'));

update public.cms_podcast_settings
set welcome_image_url=coalesce(welcome_image_url,banner_url),
    welcome_image_path=coalesce(welcome_image_path,banner_path),
    welcome_image_alt=case when welcome_image_alt='' then banner_alt else welcome_image_alt end
where id=true;

commit;
