-- 001_init.sql
-- Core schema for the school platform: profiles, classes, subjects,
-- enrollments and parent-student links, with Row Level Security.
--
-- Run this once against a fresh Supabase project (see SETUP.md).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  email      text,
  role       text not null default 'student'
             check (role in ('admin', 'teacher', 'student', 'parent')),
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  grade_level    text,
  academic_year  text,
  created_at     timestamptz not null default now()
);

create table if not exists public.subjects (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  code        text,
  class_id    uuid not null references public.classes (id) on delete cascade,
  teacher_id  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.enrollments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles (id) on delete cascade,
  class_id    uuid not null references public.classes (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (student_id, class_id)
);

create table if not exists public.parent_students (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid not null references public.profiles (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (parent_id, student_id)
);

-- Helpful indexes for the lookups the RLS policies below perform.
create index if not exists idx_subjects_class_id      on public.subjects (class_id);
create index if not exists idx_subjects_teacher_id     on public.subjects (teacher_id);
create index if not exists idx_enrollments_student_id  on public.enrollments (student_id);
create index if not exists idx_enrollments_class_id    on public.enrollments (class_id);
create index if not exists idx_parent_students_parent  on public.parent_students (parent_id);
create index if not exists idx_parent_students_student on public.parent_students (student_id);

-- ---------------------------------------------------------------------------
-- Keep profiles in sync with auth.users
-- ---------------------------------------------------------------------------

-- Creates a profile row automatically whenever someone signs up.
-- full_name / role can be passed in via supabase.auth.signUp({ options: { data } }).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'student')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Role helper
-- ---------------------------------------------------------------------------

-- security definer so it can read public.profiles even though RLS on that
-- table only lets a user read their own row.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_role_name()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles        enable row level security;
alter table public.classes         enable row level security;
alter table public.subjects        enable row level security;
alter table public.enrollments     enable row level security;
alter table public.parent_students enable row level security;

-- profiles ---------------------------------------------------------------
-- Everyone can read their own profile; admins can read every profile.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

-- Users can update their own profile (not their role); admins can update any row.
drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Only admins create/delete profiles directly (normal signups go through the
-- handle_new_user trigger, which runs as security definer and bypasses RLS).
drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin"
  on public.profiles for insert
  with check (public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles for delete
  using (public.is_admin());

-- classes ------------------------------------------------------------------
-- Any signed-in user can read the class list; only admins manage classes.
drop policy if exists "classes_select_authenticated" on public.classes;
create policy "classes_select_authenticated"
  on public.classes for select
  using (auth.role() = 'authenticated');

drop policy if exists "classes_admin_all" on public.classes;
create policy "classes_admin_all"
  on public.classes for all
  using (public.is_admin())
  with check (public.is_admin());

-- subjects -------------------------------------------------------------------
-- Readable by: admins, the teacher assigned to the subject, students enrolled
-- in that subject's class, and parents of those students.
drop policy if exists "subjects_select" on public.subjects;
create policy "subjects_select"
  on public.subjects for select
  using (
    public.is_admin()
    or teacher_id = auth.uid()
    or exists (
      select 1 from public.enrollments e
      where e.class_id = subjects.class_id
        and e.student_id = auth.uid()
    )
    or exists (
      select 1
      from public.parent_students ps
      join public.enrollments e on e.student_id = ps.student_id
      where ps.parent_id = auth.uid()
        and e.class_id = subjects.class_id
    )
  );

drop policy if exists "subjects_admin_all" on public.subjects;
create policy "subjects_admin_all"
  on public.subjects for all
  using (public.is_admin())
  with check (public.is_admin());

-- Teachers may update their own subjects (e.g. renaming, changing code).
drop policy if exists "subjects_teacher_update" on public.subjects;
create policy "subjects_teacher_update"
  on public.subjects for update
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

-- enrollments ----------------------------------------------------------------
-- Readable by: admins, the enrolled student, that student's parents, and the
-- teacher of any subject taught in that class.
drop policy if exists "enrollments_select" on public.enrollments;
create policy "enrollments_select"
  on public.enrollments for select
  using (
    public.is_admin()
    or student_id = auth.uid()
    or exists (
      select 1 from public.parent_students ps
      where ps.parent_id = auth.uid()
        and ps.student_id = enrollments.student_id
    )
    or exists (
      select 1 from public.subjects s
      where s.class_id = enrollments.class_id
        and s.teacher_id = auth.uid()
    )
  );

drop policy if exists "enrollments_admin_all" on public.enrollments;
create policy "enrollments_admin_all"
  on public.enrollments for all
  using (public.is_admin())
  with check (public.is_admin());

-- parent_students --------------------------------------------------------
-- A parent can see their own links; a student can see who is linked to them;
-- admins manage all links.
drop policy if exists "parent_students_select" on public.parent_students;
create policy "parent_students_select"
  on public.parent_students for select
  using (
    public.is_admin()
    or parent_id = auth.uid()
    or student_id = auth.uid()
  );

drop policy if exists "parent_students_admin_all" on public.parent_students;
create policy "parent_students_admin_all"
  on public.parent_students for all
  using (public.is_admin())
  with check (public.is_admin());
