import DashboardShell from "@/components/DashboardShell";
import AdminNav from "@/components/AdminNav";
import StatCard from "@/components/StatCard";
import { createClient } from "@/lib/supabase/server";

async function getCounts() {
  const supabase = await createClient();

  const [students, teachers, parents, classes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "teacher"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "parent"),
    supabase.from("classes").select("id", { count: "exact", head: true }),
  ]);

  return {
    students: students.count ?? 0,
    teachers: teachers.count ?? 0,
    parents: parents.count ?? 0,
    classes: classes.count ?? 0,
  };
}

export default async function AdminOverviewPage() {
  const counts = await getCounts();

  return (
    <DashboardShell
      title="Admin dashboard"
      subtitle="A snapshot of everyone and everything on the platform."
    >
      <AdminNav />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Students" value={counts.students} />
        <StatCard label="Teachers" value={counts.teachers} />
        <StatCard label="Parents" value={counts.parents} />
        <StatCard label="Active classes" value={counts.classes} />
      </div>

      <p className="mt-4 text-xs text-ink/40">
        "Active classes" counts every class on record — this schema doesn't
        yet distinguish archived classes from active ones.
      </p>
    </DashboardShell>
  );
}
