# Setup

This project is a Next.js (App Router) + TypeScript + Tailwind CSS app wired
up to Supabase for auth and data, with role-based dashboards for admins,
teachers, students and parents.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Once it's ready, open **Project Settings → API** and note down:
   - **Project URL**
   - **anon public key**

## 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in the values from step 1:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

(`SUPABASE_SERVICE_ROLE_KEY` is optional — only needed if you later write a
server-side script that must bypass RLS, e.g. a bulk-import tool. Never
expose it to the browser.)

## 3. Run the database migration

In the Supabase dashboard, open **SQL Editor → New query**, paste in the
contents of [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql),
and click **Run**.

This creates:
- `profiles`, `classes`, `subjects`, `enrollments`, `parent_students`
- a trigger that creates a `profiles` row automatically whenever someone
  signs up (reading `full_name` / `role` from the signup metadata)
- Row Level Security policies on every table (see **How RLS works** below)

> Alternatively, if you use the Supabase CLI locally:
> ```bash
> supabase link --project-ref YOUR-PROJECT-REF
> supabase db push
> ```

## 4. Load the sample data (optional, for local/dev use)

Open a **new query** in the SQL Editor, paste in the contents of
[`supabase/seed.sql`](supabase/seed.sql), and run it.

This creates 9 sample accounts, all with the password `Password123!`:

| Email                      | Role    | Name            |
|-----------------------------|---------|-----------------|
| admin@greenwood.edu         | admin   | Avery Admin     |
| teacher1@greenwood.edu       | teacher | Priya Patel     |
| teacher2@greenwood.edu       | teacher | Daniel Osei     |
| student1@greenwood.edu       | student | Maya Chen       |
| student2@greenwood.edu       | student | Liam Johnson    |
| student3@greenwood.edu       | student | Sofia Garcia    |
| student4@greenwood.edu       | student | Noah Williams   |
| parent1@greenwood.edu        | parent  | Grace Chen      |
| parent2@greenwood.edu        | parent  | Robert Johnson  |

It also creates two classes, four subjects, enrollments and parent-student
links so there's something to look at once you're signed in.

> ⚠️ `seed.sql` inserts rows directly into Supabase's internal `auth.users`
> / `auth.identities` tables, which only works when run as a privileged role
> (the SQL Editor runs as `postgres`, which is fine). Don't run it against a
> production project — it's meant for local/dev/demo use only. For
> production, invite real users via Supabase Auth instead.

## 5. Install dependencies and run the app

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — you'll be redirected to `/login`. Sign in
with any of the sample accounts above and you'll land on the matching
dashboard (`/admin`, `/teacher`, `/student` or `/parent`).

## How routing + RLS work together

- `middleware.ts` runs on every request, refreshes the Supabase session, and:
  - sends signed-out users to `/login`
  - sends signed-in users away from `/login` to their role's dashboard
  - sends a signed-in user to `/unauthorized` if they try to open another
    role's dashboard (e.g. a student opening `/admin`)
- Row Level Security is the real security boundary — the middleware redirect
  is just a UX nicety. Even if someone bypassed the middleware, Postgres
  itself enforces:
  - anyone can read their **own** `profiles` row; admins can read/write all
  - any signed-in user can read `classes`; only admins can write them
  - `subjects` are readable by their teacher, students enrolled in that
    class, those students' parents, and admins
  - `enrollments` are readable by the student, their parents, the class's
    teachers, and admins
  - `parent_students` links are readable by the parent, the student, and
    admins
  - admins can manage (insert/update/delete) every table

## Project structure

```
app/
  login/           Public login page
  admin/           Admin dashboard (role-gated by middleware)
  teacher/         Teacher dashboard
  student/         Student dashboard
  parent/          Parent dashboard
  unauthorized/    Shown when a signed-in user hits the wrong role's area
  auth/callback/   Handles magic-link / invite / password-reset redirects
lib/supabase/
  client.ts        Supabase client for Client Components
  server.ts        Supabase client for Server Components / Route Handlers
  middleware.ts     Session refresh + role-based redirect logic
types/database.types.ts  Typed schema matching the SQL migration
supabase/
  migrations/001_init.sql   Schema + RLS
  seed.sql                  Sample data
```

## Admin dashboard

Signed-in admins land on `/admin`, with three areas:

- **Overview** (`/admin`) — counts of students, teachers, parents and classes.
- **Users** (`/admin/users`) — a filterable/searchable table of every
  account, a form to create new accounts, inline editing of a user's name
  and role, and a panel to link parents to students (`parent_students`).
- **Classes** (`/admin/classes`) — create classes, add subjects to a class,
  assign a teacher to each subject, and enroll/remove students.

**Creating a new user** needs `SUPABASE_SERVICE_ROLE_KEY` set in
`.env.local` (see step 2 above) — it calls
`supabase.auth.admin.createUser(...)` server-side to create the
`auth.users` row and set a temporary password; the existing
`on_auth_user_created` trigger then creates the matching `profiles` row.
Every other admin action (editing a profile, managing classes/subjects/
enrollments/parent links) uses the normal cookie-based server client, so it
still goes through the RLS policies in `001_init.sql` as a second check.

**Access control** is layered three ways: `middleware.ts` keeps non-admins
out of `/admin/*` at the edge; `app/admin/layout.tsx` and every admin server
action (`app/admin/**/actions.ts`) independently re-check
`profiles.role = 'admin'` against the database before reading or writing
anything; and Postgres RLS (`public.is_admin()`) enforces the same rule as
the final backstop even if the first two were somehow bypassed.

## Adding new users in production

Don't use `seed.sql` in production. Instead:
- Invite users via Supabase Auth (dashboard, or `supabase.auth.admin.inviteUserByEmail`
  from a trusted server-side script using the service role key), passing
  `full_name` and `role` in the user's metadata so the trigger sets up their
  profile correctly — then let an admin adjust their role from the admin
  dashboard if needed (`profiles.role` can only be changed by an admin, per
  the RLS policies).
