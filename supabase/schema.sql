-- ============================================================
-- Portal Berita Sekolah — skema Supabase PostgreSQL
-- Jalankan seluruh isi file ini sekali di Supabase SQL Editor.
--============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1. Tabel
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'writer' check (role in ('admin', 'writer')),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  thumbnail_url text,
  category_id bigint references public.categories(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured boolean not null default false,
  views_count integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_status_published_idx on public.posts (status, published_at desc);
create index if not exists posts_category_idx on public.posts (category_id);
create index if not exists posts_author_idx on public.posts (author_id);
create index if not exists posts_slug_idx on public.posts (slug);

-- ------------------------------------------------------------
-- 2. Fungsi pembantu (SECURITY DEFINER menghindari RLS rekursif)
-- ------------------------------------------------------------

create or replace function public.current_role()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

-- Hanya pengguna login yang perlu memanggil fungsi ini dari kebijakan RLS.
revoke all on function public.current_role() from anon;
grant execute on function public.current_role() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    'writer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Fungsi trigger tidak perlu bisa dipanggil lewat RPC.
revoke all on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- Penulis tidak dapat menerbitkan/mengarsipkan lewat UPDATE biasa.
create or replace function public.guard_post_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status
     and new.status in ('published', 'archived')
     and public.current_role() <> 'admin' then
    raise exception 'Hanya editor yang dapat mengubah status menjadi published atau archived.';
  end if;
  return new;
end;
$$;

drop trigger if exists posts_guard_status on public.posts;
create trigger posts_guard_status
  before update on public.posts
  for each row execute function public.guard_post_status();

revoke all on function public.guard_post_status() from public, anon, authenticated;

-- Peran hanya dapat diubah admin.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and public.current_role() <> 'admin' then
    raise exception 'Hanya admin yang dapat mengubah peran pengguna.';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

revoke all on function public.guard_profile_role() from public, anon, authenticated;

-- RPC aman untuk menambah pembacaan tanpa memberi akses UPDATE ke publik.
create or replace function public.increment_post_views(p_post_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.posts
     set views_count = coalesce(views_count, 0) + 1
   where id = p_post_id
     and status = 'published';
end;
$$;

grant execute on function public.increment_post_views(uuid) to anon, authenticated;

-- SECURITY DEFINER sengaja dipertahankan: pembaca publik boleh menambah
-- pembacaan berita terbit tanpa mendapat izin UPDATE langsung ke public.posts.
comment on function public.increment_post_views(uuid) is
  'Public view counter. SECURITY DEFINER is intentional: anonymous readers may increment published posts without UPDATE privileges on public.posts.';

-- ------------------------------------------------------------
-- 3. Row Level Security
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.posts enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or public.current_role() = 'admin')
  with check (id = (select auth.uid()) or public.current_role() = 'admin');

drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories
  for select using (true);

drop policy if exists categories_insert_admin on public.categories;
create policy categories_insert_admin on public.categories
  for insert to authenticated with check (public.current_role() = 'admin');

drop policy if exists categories_update_admin on public.categories;
create policy categories_update_admin on public.categories
  for update to authenticated
  using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');

drop policy if exists categories_delete_admin on public.categories;
create policy categories_delete_admin on public.categories
  for delete to authenticated using (public.current_role() = 'admin');

drop policy if exists posts_read on public.posts;
create policy posts_read on public.posts
  for select using (status = 'published' or (select auth.uid()) is not null);

drop policy if exists posts_insert_own on public.posts;
create policy posts_insert_own on public.posts
  for insert to authenticated
  with check (author_id = (select auth.uid()));

drop policy if exists posts_update_own_or_admin on public.posts;
create policy posts_update_own_or_admin on public.posts
  for update to authenticated
  using (author_id = (select auth.uid()) or public.current_role() = 'admin')
  with check (author_id = (select auth.uid()) or public.current_role() = 'admin');

drop policy if exists posts_delete_admin on public.posts;
create policy posts_delete_admin on public.posts
  for delete to authenticated using (public.current_role() = 'admin');

-- ------------------------------------------------------------
-- 4. Storage bucket news-images
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'news-images', 'news-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists news_images_read on storage.objects;
create policy news_images_read on storage.objects
  for select using (bucket_id = 'news-images');

drop policy if exists news_images_insert on storage.objects;
create policy news_images_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'news-images');

drop policy if exists news_images_update on storage.objects;
create policy news_images_update on storage.objects
  for update to authenticated
  using (bucket_id = 'news-images')
  with check (bucket_id = 'news-images');

drop policy if exists news_images_delete on storage.objects;
create policy news_images_delete on storage.objects
  for delete to authenticated using (bucket_id = 'news-images');

-- ------------------------------------------------------------
-- 5. Contoh kategori (aman dijalankan ulang)
-- ------------------------------------------------------------

insert into public.categories (name, slug) values
  ('Prestasi', 'prestasi'),
  ('Pengumuman', 'pengumuman'),
  ('Kegiatan OSIS', 'kegiatan-osis'),
  ('Akademik', 'akademik'),
  ('Artikel', 'artikel')
on conflict (slug) do nothing;

-- ------------------------------------------------------------
-- 6. Menjadikan akun pertama sebagai admin
--    Buat akun via Supabase Dashboard > Authentication > Users,
--    lalu jalankan (ganti email):
--
--    update public.profiles set role = 'admin'
--    where id = (select id from auth.users where email = 'admin@sekolah.sch.id');
--
--    Tambah penulis lain dengan cara yang sama (biarkan role = 'writer').
-- ------------------------------------------------------------
