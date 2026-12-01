-- seed.sql
-- Sample data: 1 admin, 2 teachers, 4 students, 2 parents, plus a couple of
-- classes/subjects/enrollments so the dashboards have something to show.
--
-- Run this AFTER 001_init.sql, in the Supabase SQL Editor (see SETUP.md).
-- Every account below uses the password:  Password123!
--
-- This inserts directly into auth.users (and auth.identities) so Supabase's
-- normal email/password login works immediately. The on_auth_user_created
-- trigger from 001_init.sql then creates the matching public.profiles row
-- for each user automatically, picking up full_name/role from the metadata
-- set below.

do $$
declare
  default_password text := 'Password123!';

  admin_id    uuid := '00000000-0000-0000-0000-000000000001';
  teacher1_id uuid := '00000000-0000-0000-0000-000000000002';
  teacher2_id uuid := '00000000-0000-0000-0000-000000000003';
  student1_id uuid := '00000000-0000-0000-0000-000000000004';
  student2_id uuid := '00000000-0000-0000-0000-000000000005';
  student3_id uuid := '00000000-0000-0000-0000-000000000006';
  student4_id uuid := '00000000-0000-0000-0000-000000000007';
  parent1_id  uuid := '00000000-0000-0000-0000-000000000008';
  parent2_id  uuid := '00000000-0000-0000-0000-000000000009';

  class_a_id uuid := '10000000-0000-0000-0000-000000000001';
  class_b_id uuid := '10000000-0000-0000-0000-000000000002';

  users jsonb := jsonb_build_array(
    jsonb_build_object('id', admin_id,    'email', 'admin@greenwood.edu',    'full_name', 'Avery Admin',    'role', 'admin'),
    jsonb_build_object('id', teacher1_id, 'email', 'teacher1@greenwood.edu', 'full_name', 'Priya Patel',    'role', 'teacher'),
    jsonb_build_object('id', teacher2_id, 'email', 'teacher2@greenwood.edu', 'full_name', 'Daniel Osei',    'role', 'teacher'),
    jsonb_build_object('id', student1_id, 'email', 'student1@greenwood.edu', 'full_name', 'Maya Chen',      'role', 'student'),
    jsonb_build_object('id', student2_id, 'email', 'student2@greenwood.edu', 'full_name', 'Liam Johnson',   'role', 'student'),
    jsonb_build_object('id', student3_id, 'email', 'student3@greenwood.edu', 'full_name', 'Sofia Garcia',   'role', 'student'),
    jsonb_build_object('id', student4_id, 'email', 'student4@greenwood.edu', 'full_name', 'Noah Williams',  'role', 'student'),
    jsonb_build_object('id', parent1_id,  'email', 'parent1@greenwood.edu',  'full_name', 'Grace Chen',     'role', 'parent'),
    jsonb_build_object('id', parent2_id,  'email', 'parent2@greenwood.edu',  'full_name', 'Robert Johnson', 'role', 'parent')
  );

  u jsonb;
begin
  for u in select * from jsonb_array_elements(users)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token
    )
    values (
      '00000000-0000-0000-0000-000000000000',
      (u ->> 'id')::uuid,
      'authenticated',
      'authenticated',
      u ->> 'email',
      crypt(default_password, gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', u ->> 'full_name', 'role', u ->> 'role'),
      now(),
      now(),
      '', '', '', ''
    )
    on conflict (id) do nothing;

    insert into auth.identities (
      id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    )
    values (
      gen_random_uuid(),
      u ->> 'id',
      (u ->> 'id')::uuid,
      jsonb_build_object('sub', u ->> 'id', 'email', u ->> 'email'),
      'email',
      now(),
      now(),
      now()
    )
    on conflict (provider, provider_id) do nothing;
  end loop;

  -- Classes --------------------------------------------------------------
  insert into public.classes (id, name, grade_level, academic_year)
  values
    (class_a_id, 'Grade 6 - Section A', '6', '2025-2026'),
    (class_b_id, 'Grade 7 - Section B', '7', '2025-2026')
  on conflict (id) do nothing;

  -- Subjects, taught by the two seeded teachers ---------------------------
  insert into public.subjects (name, code, class_id, teacher_id)
  values
    ('Mathematics', 'MATH6', class_a_id, teacher1_id),
    ('Science',     'SCI6',  class_a_id, teacher2_id),
    ('Mathematics', 'MATH7', class_b_id, teacher1_id),
    ('English',     'ENG7',  class_b_id, teacher2_id)
  on conflict do nothing;

  -- Enrollments: students 1-2 in class A, students 3-4 in class B --------
  insert into public.enrollments (student_id, class_id)
  values
    (student1_id, class_a_id),
    (student2_id, class_a_id),
    (student3_id, class_b_id),
    (student4_id, class_b_id)
  on conflict (student_id, class_id) do nothing;

  -- Parent links: parent1 -> student1 & student2, parent2 -> student3 & student4
  insert into public.parent_students (parent_id, student_id)
  values
    (parent1_id, student1_id),
    (parent1_id, student2_id),
    (parent2_id, student3_id),
    (parent2_id, student4_id)
  on conflict (parent_id, student_id) do nothing;
end $$;
