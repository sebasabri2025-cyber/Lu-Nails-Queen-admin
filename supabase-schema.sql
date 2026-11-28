-- LU NAILS QUEEN — ADMIN V2
-- Ejecutar en Supabase > SQL Editor.
-- IMPORTANTE: este script está pensado para ejecutarse sobre el proyecto actual.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'editor' check (role in ('admin','editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'image' check (type in ('image','video')),
  category_id uuid references public.gallery_categories(id) on delete restrict,
  cat text not null default '',
  tag text not null default '',
  title text not null,
  desc text not null default '',
  alt text not null default '',
  storage_path text,
  public_url text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_label text not null default '',
  description text not null default '',
  price numeric(12,2),
  price_text text,
  currency text not null default 'ARS',
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.studio_items (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'image' check (type in ('image','video')),
  title text not null default '',
  description text not null default '',
  alt text not null default '',
  storage_path text,
  public_url text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migración segura desde la versión anterior.
alter table public.gallery_items add column if not exists category_id uuid references public.gallery_categories(id) on delete restrict;
alter table public.gallery_items alter column tag set default '';
alter table public.gallery_items alter column desc set default '';
alter table public.gallery_items alter column alt set default '';

-- Compatibilidad con la versión anterior: crear categorías desde cat si faltan.
insert into public.gallery_categories (name, sort_order)
select x.name, row_number() over(order by x.name) - 1
from (values ('Soft Gel'), ('Semipermanente y Nail Art'), ('Crecimiento'), ('Videos')) as x(name)
where not exists (select 1 from public.gallery_categories c where c.name = x.name);

-- Relacionar contenido existente por nombre de categoría.
update public.gallery_items g
set category_id = c.id
from public.gallery_categories c
where g.category_id is null and g.cat = c.name;

-- Valores iniciales de servicios si todavía no existen.
insert into public.services (name, short_label, description, price, currency, sort_order)
select 'Soft Gel', 'Extensión flexible', 'Sistema de extensión de uñas mediante tips de gel flexible que se adhieren sobre la uña natural y se curan con lámpara UV/LED.', 32000, 'ARS', 0
where not exists (select 1 from public.services where lower(name) = 'soft gel');
insert into public.services (name, short_label, description, price, currency, sort_order)
select 'Kapping Gel', 'Refuerzo sobre uña natural', 'Refuerzo y nivelación de la uña natural con gel para aportar resistencia y un acabado prolijo.', 26000, 'ARS', 1
where not exists (select 1 from public.services where lower(name) = 'kapping gel');
insert into public.services (name, short_label, description, price, currency, sort_order)
select 'Esmaltado Semipermanente', 'Color de larga duración', 'Esmaltado semipermanente con acabado brillante y duración prolongada.', 23000, 'ARS', 2
where not exists (select 1 from public.services where lower(name) = 'esmaltado semipermanente');
insert into public.services (name, short_label, description, price, currency, sort_order)
select 'Retiro propio + otro servicio', 'Retiro', 'Retiro de un servicio realizado en Lu Nails Queen para continuar con una nueva prestación.', 12000, 'ARS', 3
where not exists (select 1 from public.services where lower(name) = lower('Retiro propio + otro servicio'));
insert into public.services (name, short_label, description, price, currency, sort_order)
select 'Retiro de otra colega + otro servicio', 'Retiro', 'Retiro de producto realizado por otra profesional para continuar con un nuevo servicio.', 14000, 'ARS', 4
where not exists (select 1 from public.services where lower(name) = lower('Retiro de otra colega + otro servicio'));
insert into public.services (name, short_label, description, price, currency, sort_order)
select 'Retiro final propio + cuidado', 'Retiro y cuidado', 'Retiro final de un servicio propio acompañado de cuidado de las uñas naturales.', 15000, 'ARS', 5
where not exists (select 1 from public.services where lower(name) = lower('Retiro final propio + cuidado'));
insert into public.services (name, short_label, description, price, currency, sort_order)
select 'Retiro final de otra colega + cuidado', 'Retiro y cuidado', 'Retiro final de un servicio realizado por otra profesional más cuidado de las uñas naturales.', 17000, 'ARS', 6
where not exists (select 1 from public.services where lower(name) = lower('Retiro final de otra colega + cuidado'));

insert into public.site_settings (key, value) values
('studio', '{"title":"Manicuría y Nail Art en Necochea","text":"Atención cuidada en cada detalle, desde la preparación de la uña natural y colocación de tips Soft Gel hasta diseños personalizados.","address":"Calle 59 N.º 2966, Necochea"}'::jsonb),
('contact', '{"whatsapp":"5492262670016","instagram":"@LUNAILSQUEEN","address":"Calle 59 N.º 2966, Necochea"}'::jsonb),
('hours', '{"monday":"Consultar","tuesday":"Consultar","wednesday":"Consultar","thursday":"Consultar","friday":"Consultar","saturday":"Consultar","sunday":"Cerrado"}'::jsonb),
('announcement', '{"enabled":false,"text":""}'::jsonb),
('promotion', '{"enabled":false,"title":"","text":"","until":""}'::jsonb)
on conflict (key) do nothing;

-- Perfil automático.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.gallery_items enable row level security;
alter table public.services enable row level security;
alter table public.studio_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.reviews enable row level security;

-- Profiles
 drop policy if exists "profiles self read" on public.profiles;
 create policy "profiles self read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
 drop policy if exists "profiles admin write" on public.profiles;
 create policy "profiles admin write" on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Categories
 drop policy if exists "categories public read" on public.gallery_categories;
 create policy "categories public read" on public.gallery_categories for select to anon, authenticated using (true);
 drop policy if exists "categories admin write" on public.gallery_categories;
 create policy "categories admin write" on public.gallery_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Gallery
 drop policy if exists "gallery public read" on public.gallery_items;
 create policy "gallery public read" on public.gallery_items for select to anon, authenticated using (published = true);
 drop policy if exists "gallery admin all" on public.gallery_items;
 create policy "gallery admin all" on public.gallery_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Services
 drop policy if exists "services public read" on public.services;
 create policy "services public read" on public.services for select to anon, authenticated using (published = true);
 drop policy if exists "services admin all" on public.services;
 create policy "services admin all" on public.services for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Studio
 drop policy if exists "studio public read" on public.studio_items;
 create policy "studio public read" on public.studio_items for select to anon, authenticated using (published = true);
 drop policy if exists "studio admin all" on public.studio_items;
 create policy "studio admin all" on public.studio_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Settings: lectura pública; escritura admin.
 drop policy if exists "settings public read" on public.site_settings;
 create policy "settings public read" on public.site_settings for select to anon, authenticated using (true);
 drop policy if exists "settings admin all" on public.site_settings;
 create policy "settings admin all" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Reviews
 drop policy if exists "reviews public approved read" on public.reviews;
 create policy "reviews public approved read" on public.reviews for select to anon, authenticated using (status = 'approved');
 drop policy if exists "reviews public insert" on public.reviews;
 create policy "reviews public insert" on public.reviews for insert to anon, authenticated with check (status = 'pending');
 drop policy if exists "reviews admin all" on public.reviews;
 create policy "reviews admin all" on public.reviews for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Storage
insert into storage.buckets (id, name, public) values ('gallery','gallery',true) on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('studio','studio',true) on conflict (id) do update set public = true;

drop policy if exists "gallery storage public read" on storage.objects;
create policy "gallery storage public read" on storage.objects for select to anon, authenticated using (bucket_id = 'gallery');
drop policy if exists "gallery storage admin insert" on storage.objects;
create policy "gallery storage admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'gallery' and public.is_admin());
drop policy if exists "gallery storage admin update" on storage.objects;
create policy "gallery storage admin update" on storage.objects for update to authenticated using (bucket_id = 'gallery' and public.is_admin()) with check (bucket_id = 'gallery' and public.is_admin());
drop policy if exists "gallery storage admin delete" on storage.objects;
create policy "gallery storage admin delete" on storage.objects for delete to authenticated using (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "studio storage public read" on storage.objects;
create policy "studio storage public read" on storage.objects for select to anon, authenticated using (bucket_id = 'studio');
drop policy if exists "studio storage admin insert" on storage.objects;
create policy "studio storage admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'studio' and public.is_admin());
drop policy if exists "studio storage admin update" on storage.objects;
create policy "studio storage admin update" on storage.objects for update to authenticated using (bucket_id = 'studio' and public.is_admin()) with check (bucket_id = 'studio' and public.is_admin());
drop policy if exists "studio storage admin delete" on storage.objects;
create policy "studio storage admin delete" on storage.objects for delete to authenticated using (bucket_id = 'studio' and public.is_admin());

-- Grants explícitos para los roles de la API.
grant select on public.gallery_categories, public.gallery_items, public.services, public.studio_items, public.site_settings, public.reviews to anon, authenticated;
grant insert on public.reviews to anon, authenticated;
grant all on public.profiles, public.gallery_categories, public.gallery_items, public.services, public.studio_items, public.site_settings, public.reviews to authenticated;
