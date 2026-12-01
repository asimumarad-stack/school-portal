import DashboardShell from "@/components/DashboardShell";
import AdminNav from "@/components/AdminNav";
import { createClient } from "@/lib/supabase/server";
import CreateUserForm from "./CreateUserForm";
import UsersTable, { type UserRow } from "./UsersTable";
import ParentLinkPanel from "./ParentLinkPanel";
import type { UserRole } from "@/types/database.types";

const ROLES: UserRole[] = ["admin", "teacher", "student", "parent"];

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { role?: string; q?: string };
}) {
  const { role, q } = searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at", { ascending: false });

  if (role && (ROLES as string[]).includes(role)) {
    query = query.eq("role", role as UserRole);
  }
  if (q && q.trim()) {
    const term = q.trim();
    query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
  }

  const { data: users } = await query;

  const [{ data: parents }, { data: students }, { data: links }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email").eq("role", "parent"),
    supabase.from("profiles").select("id, full_name, email").eq("role", "student"),
    supabase.from("parent_students").select("id, parent_id, student_id"),
  ]);

  return (
    <DashboardShell title="Users" subtitle="Every account on the platform, in one place.">
      <AdminNav />

      <form method="GET" className="flex flex-wrap gap-3 mb-6">
        <select
          name="role"
          defaultValue={role ?? ""}
          className="rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r[0].toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>

        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search name or email"
          className="flex-1 min-w-[12rem] rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-chalk focus:ring-1 focus:ring-chalk"
        />

        <button
          type="submit"
          className="rounded-md border border-line px-4 py-2 text-sm text-ink/70 hover:text-ink transition-colors"
        >
          Filter
        </button>
        {(role || q) && (
          <a
            href="/admin/users"
            className="rounded-md px-4 py-2 text-sm text-ink/50 hover:text-ink transition-colors"
          >
            Clear
          </a>
        )}
      </form>

      <div className="mb-8">
        <UsersTable users={(users ?? []) as UserRow[]} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <CreateUserForm />
        <ParentLinkPanel parents={parents ?? []} students={students ?? []} links={links ?? []} />
      </div>
    </DashboardShell>
  );
}
