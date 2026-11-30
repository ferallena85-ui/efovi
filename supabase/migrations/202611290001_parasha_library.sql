-- Migración aditiva. No modifica ni reclasifica publicaciones anteriores.
begin;
create table if not exists public.parasha_books (
  slug text primary key, name text not null, hebrew text not null, position integer not null
);
create table if not exists public.parasha_portions (
  slug text primary key, name text not null, book_slug text not null references public.parasha_books(slug) on delete restrict, position integer not null
);
create table if not exists public.parasha_summaries (
  portion_slug text primary key references public.parasha_portions(slug) on delete restrict,
  title text not null default '', biblical_reference text not null default '', description text not null default '',
  banner_url text, banner_path text, cover_url text, cover_path text, subtitle text not null default '',
  content text not null default '', video_url text, author text not null default '', sources text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  updated_at timestamptz not null default now()
);
alter table public.parasha_books enable row level security;
alter table public.parasha_portions enable row level security;
alter table public.parasha_summaries enable row level security;
revoke insert, update, delete on public.parasha_books, public.parasha_portions, public.parasha_summaries from anon, authenticated;
grant select on public.parasha_books, public.parasha_portions, public.parasha_summaries to anon, authenticated;
do $$ begin create policy "Read parasha books" on public.parasha_books for select using (true); exception when duplicate_object then null; end $$;
do $$ begin create policy "Read parasha portions" on public.parasha_portions for select using (true); exception when duplicate_object then null; end $$;
do $$ begin create policy "Read published parasha summaries" on public.parasha_summaries for select using (status = 'published'); exception when duplicate_object then null; end $$;
insert into public.parasha_books values
 ('bereshit','Bereshit — Génesis','בראשית',1),('shemot','Shemot — Éxodo','שמות',2),('vayikra','Vayikrá — Levítico','ויקרא',3),('bamidbar','Bamidbar — Números','במדבר',4),('devarim','Devarim — Deuteronomio','דברים',5)
on conflict (slug) do nothing;
insert into public.parasha_portions (slug,name,book_slug,position) values
 ('bereshit','Bereshit','bereshit',1),('noaj','Noaj','bereshit',2),('lej-leja','Lej Lejá','bereshit',3),('vayera','Vayerá','bereshit',4),('jaie-sara','Jaié Sará','bereshit',5),('toldot','Toldot','bereshit',6),('vayetze','Vayetzé','bereshit',7),('vayishlaj','Vayishlaj','bereshit',8),('vayeshev','Vayeshev','bereshit',9),('miketz','Miketz','bereshit',10),('vayigash','Vayigash','bereshit',11),('vayeji','Vayejí','bereshit',12),
 ('shemot','Shemot','shemot',13),('vaera','Vaerá','shemot',14),('bo','Bo','shemot',15),('beshalaj','Beshalaj','shemot',16),('yitro','Yitró','shemot',17),('mishpatim','Mishpatim','shemot',18),('teruma','Terumá','shemot',19),('tetzave','Tetzavé','shemot',20),('ki-tisa','Ki Tisá','shemot',21),('vayakhel','Vayakhel','shemot',22),('pekude','Pekudé','shemot',23),
 ('vayikra','Vayikrá','vayikra',24),('tzav','Tzav','vayikra',25),('shemini','Sheminí','vayikra',26),('tazria','Tazría','vayikra',27),('metzora','Metzorá','vayikra',28),('ajarei-mot','Ajaréi Mot','vayikra',29),('kedoshim','Kedoshim','vayikra',30),('emor','Emor','vayikra',31),('behar','Behar','vayikra',32),('bejukotai','Bejukotái','vayikra',33),
 ('bamidbar','Bamidbar','bamidbar',34),('naso','Nasó','bamidbar',35),('behaaloteja','Behaalotejá','bamidbar',36),('shelaj','Shelaj','bamidbar',37),('koraj','Koraj','bamidbar',38),('jukat','Jukat','bamidbar',39),('balak','Balak','bamidbar',40),('pinjas','Pinjás','bamidbar',41),('matot','Matot','bamidbar',42),('masei','Maséi','bamidbar',43),
 ('devarim','Devarim','devarim',44),('vaetjanan','Vaetjanán','devarim',45),('ekev','Ékev','devarim',46),('ree','Reé','devarim',47),('shoftim','Shoftim','devarim',48),('ki-tetze','Ki Tetzé','devarim',49),('ki-tavo','Ki Tavó','devarim',50),('nitzavim','Nitzavim','devarim',51),('vayelej','Vayélej','devarim',52),('haazinu','Haazinu','devarim',53),('vezot-haberaja','Vezot Haberajá','devarim',54)
on conflict (slug) do nothing;
-- Mantiene la relación y el editor de categorías existentes.
insert into public.cms_parasha_categories(slug,name,active,display_order)
 select slug,name,true,position from public.parasha_portions where true on conflict (slug) do nothing;
insert into public.cms_section_categories(section_key,slug,name,active,display_order)
 select 'parasha',slug,name,true,position from public.parasha_portions where true on conflict (section_key,slug) do nothing;
commit;
