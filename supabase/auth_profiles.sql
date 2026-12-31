-- =====================================================================
-- E-Modul SMAM 18 Jakarta — Skema Autentikasi Opsi A (Hybrid Ringan)
-- Jalankan file ini di Supabase SQL Editor untuk mengaktifkan login
-- Guru & Admin berbasis Supabase Auth + tabel public.profiles.
-- File supabase/schema.sql utama tetap tidak disentuh.
-- =====================================================================

-- 1. Tabel profil & peran pengguna (default role: 'student')
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'student'
    check (role in ('student', 'teacher', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index pencarian cepat per peran
create index if not exists idx_profiles_role on public.profiles (role);

-- 2. Aktifkan Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Pengguna terautentikasi hanya boleh membaca profil miliknya sendiri
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Hak akses minimum (tidak boleh self-update role dari client!)
revoke all on public.profiles from anon;
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;

-- 3. Trigger otomatis saat user baru dibuat di auth.users
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

-- 4. Contoh cara menaikkan akun menjadi Guru atau Admin (jalankan manual di SQL Editor):
-- update public.profiles
-- set role = 'teacher', full_name = 'Nama Guru, S.Pd.'
-- where email = 'guru@sekolah.sch.id';
--
-- update public.profiles
-- set role = 'admin', full_name = 'Admin Sekolah'
-- where email = 'admin@sekolah.sch.id';

-- 5. Tabel opsional progres modul lintas perangkat (tidak wajib untuk Opsi A)
create table if not exists public.module_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_slug text not null,
  grade text not null,
  chapter_id text not null,
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  best_quiz_score numeric(5,2),
  updated_at timestamptz not null default now(),
  unique (user_id, subject_slug, grade, chapter_id)
);

alter table public.module_progress enable row level security;

drop policy if exists "module_progress_own_all" on public.module_progress;
create policy "module_progress_own_all"
  on public.module_progress
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
