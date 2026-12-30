-- Skema Database E-Modul SMAM 18 Jakarta (Prefix: emodul_)
-- Aman untuk Supabase gratis sekarang maupun migrasi pg_dump ke PostgreSQL mandiri.

create extension if not exists pgcrypto;

-- Trigger helper khusus emodul (tidak bentrok dengan aplikasi lain)
create or replace function public.emodul_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profil Tim Guru Serumpun
create table if not exists public.emodul_teachers (
  slug text primary key,
  name text not null,
  email text not null unique,
  role text not null,
  motto text not null default '',
  photo_url text,
  initials text not null,
  -- Nullable tanpa hard FK ke auth.users agar mudah di-restore ke PostgreSQL murni
  auth_user_id uuid unique,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_emodul_teachers_updated_at on public.emodul_teachers;
create trigger trg_emodul_teachers_updated_at
  before update on public.emodul_teachers
  for each row execute function public.emodul_set_updated_at();

-- 2. Daftar Mata Pelajaran & Jenjang
create table if not exists public.emodul_subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  grade text not null,
  name text not null,
  grade_label text not null,
  phase text not null,
  status text not null default 'coming-soon' check (status in ('active', 'coming-soon')),
  description text not null default '',
  teacher_slugs text[] not null default '{}',
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint emodul_subjects_slug_grade_key unique (slug, grade)
);

drop trigger if exists trg_emodul_subjects_updated_at on public.emodul_subjects;
create trigger trg_emodul_subjects_updated_at
  before update on public.emodul_subjects
  for each row execute function public.emodul_set_updated_at();

-- 3. Isi Bab E-Modul (Payload JSONB mengikuti interface ModuleData)
create table if not exists public.emodul_modules (
  id uuid primary key default gen_random_uuid(),
  subject_slug text not null,
  grade text not null,
  chapter_id text not null,
  semester smallint not null check (semester in (1, 2)),
  sort_order integer not null default 1,
  status text not null default 'draft' check (status in ('published', 'draft')),
  title text not null,
  subtitle text not null default '',
  teacher_slugs text[] not null default '{}',
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint emodul_modules_unique_key unique (subject_slug, grade, chapter_id),
  constraint emodul_modules_subject_fk foreign key (subject_slug, grade)
    references public.emodul_subjects (slug, grade) on delete cascade
);

create index if not exists idx_emodul_modules_lookup
  on public.emodul_modules (subject_slug, grade, semester, sort_order);

drop trigger if exists trg_emodul_modules_updated_at on public.emodul_modules;
create trigger trg_emodul_modules_updated_at
  before update on public.emodul_modules
  for each row execute function public.emodul_set_updated_at();

-- 4. Progres & Catatan Siswa (untuk sinkronisasi lintas perangkat di Tahap 2)
create table if not exists public.emodul_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  module_key text not null, -- format: "fisika/kelas-10/pengukuran"
  visited_tabs text[] not null default '{}',
  hypothesis text not null default '',
  commitment text not null default '',
  best_quiz_score integer check (best_quiz_score between 0 and 100),
  lab_rows jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint emodul_progress_user_module_key unique (user_id, module_key)
);

drop trigger if exists trg_emodul_progress_updated_at on public.emodul_progress;
create trigger trg_emodul_progress_updated_at
  before update on public.emodul_progress
  for each row execute function public.emodul_set_updated_at();

-- ==================== ROW LEVEL SECURITY (RLS) ====================
alter table public.emodul_teachers enable row level security;
alter table public.emodul_subjects enable row level security;
alter table public.emodul_modules enable row level security;
alter table public.emodul_progress enable row level security;

-- Guru & mapel dapat dibaca publik (untuk halaman profil & portal e-modul)
create policy "emodul_teachers_public_read"
  on public.emodul_teachers for select
  using (true);

create policy "emodul_teachers_self_update"
  on public.emodul_teachers for update
  to authenticated
  using (auth.uid() = auth_user_id)
  with check (auth.uid() = auth_user_id);

create policy "emodul_subjects_public_read"
  on public.emodul_subjects for select
  using (true);

create policy "emodul_subjects_admin_manage"
  on public.emodul_subjects for all
  to authenticated
  using (
    exists (
      select 1 from public.emodul_teachers t
      where t.auth_user_id = auth.uid() and t.is_admin = true
    )
  )
  with check (
    exists (
      select 1 from public.emodul_teachers t
      where t.auth_user_id = auth.uid() and t.is_admin = true
    )
  );

-- Modul terbit dapat dibaca publik; draft hanya oleh penulis/admin
create policy "emodul_modules_read"
  on public.emodul_modules for select
  using (
    status = 'published'
    or exists (
      select 1 from public.emodul_teachers t
      where t.auth_user_id = auth.uid()
        and (t.is_admin = true or t.slug = any(emodul_modules.teacher_slugs))
    )
  );

create policy "emodul_modules_teacher_manage"
  on public.emodul_modules for all
  to authenticated
  using (
    exists (
      select 1 from public.emodul_teachers t
      where t.auth_user_id = auth.uid()
        and (t.is_admin = true or t.slug = any(emodul_modules.teacher_slugs))
    )
  )
  with check (
    exists (
      select 1 from public.emodul_teachers t
      where t.auth_user_id = auth.uid()
        and (t.is_admin = true or t.slug = any(emodul_modules.teacher_slugs))
    )
  );

-- Progres hanya dapat dibaca/ditulis oleh pemilik akun sendiri
create policy "emodul_progress_owner_all"
  on public.emodul_progress for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ==================== SEED AWAL ====================
insert into public.emodul_teachers (slug, name, email, role, motto, initials, is_admin)
values (
  'fadhillah-umar',
  'Fadhillah Umar, S.Pd.',
  'fadhillah.umar155@guru.sma.belajar.id',
  'Guru Fisika (Kelas X, XI, XII) · SMA Muhammadiyah 18 Jakarta',
  'Belajar fisika dari fenomena dan nalar, bukan sekadar menghafal rumus.',
  'FU',
  true
)
on conflict (slug) do nothing;

insert into public.emodul_subjects (slug, grade, name, grade_label, phase, status, description, teacher_slugs, sort_order)
values (
  'fisika',
  'kelas-10',
  'IPA (Fisika)',
  'Kelas X',
  'Fase E',
  'active',
  'E-Modul interaktif berbasis Experiential Learning dengan Virtual Lab SVG/Canvas, LKPD digital, dan evaluasi konsep.',
  array['fadhillah-umar'],
  1
)
on conflict (slug, grade) do nothing;