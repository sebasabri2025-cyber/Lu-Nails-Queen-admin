-- LU NAILS QUEEN / SUPABASE
-- Ejecutar una sola vez en Supabase > SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'editor' check (role in ('admin','editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'image' check (type in ('image','video')),
  cat text not null,
  tag text not null,
  title text not null,
  "desc" text not null,
  alt text not null,
  storage_path text,
  public_url text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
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

-- Perfil automático para cada usuario nuevo.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Helper para reconocer administradores.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.gallery_items enable row level security;
alter table public.reviews enable row level security;

-- Profiles: cada usuario puede ver su perfil; admins pueden administrar perfiles.
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles admin write" on public.profiles;
create policy "profiles admin write" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Galería pública: solo contenido publicado.
drop policy if exists "gallery public read" on public.gallery_items;
create policy "gallery public read" on public.gallery_items
for select to anon, authenticated using (published = true);

drop policy if exists "gallery admin all" on public.gallery_items;
create policy "gallery admin all" on public.gallery_items
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Reseñas: cualquiera puede enviar; cualquiera puede leer solo las aprobadas.
drop policy if exists "reviews public approved read" on public.reviews;
create policy "reviews public approved read" on public.reviews
for select to anon, authenticated using (status = 'approved');

drop policy if exists "reviews public insert" on public.reviews;
create policy "reviews public insert" on public.reviews
for insert to anon, authenticated with check (status = 'pending');

drop policy if exists "reviews admin all" on public.reviews;
create policy "reviews admin all" on public.reviews
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Storage: bucket público para que las imágenes se puedan mostrar en la web.
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

drop policy if exists "gallery storage public read" on storage.objects;
create policy "gallery storage public read" on storage.objects
for select to anon, authenticated using (bucket_id = 'gallery');

drop policy if exists "gallery storage admin insert" on storage.objects;
create policy "gallery storage admin insert" on storage.objects
for insert to authenticated with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "gallery storage admin update" on storage.objects;
create policy "gallery storage admin update" on storage.objects
for update to authenticated using (bucket_id = 'gallery' and public.is_admin()) with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "gallery storage admin delete" on storage.objects;
create policy "gallery storage admin delete" on storage.objects
for delete to authenticated using (bucket_id = 'gallery' and public.is_admin());
