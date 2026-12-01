import DashboardShell from "@/components/DashboardShell";
import AdminNav from "@/components/AdminNav";
import { createClient } from "@/lib/supabase/server";
import CreateClassForm from "./CreateClassForm";
import ClassCard from "./ClassCard";

export default async function AdminClassesPage() {
  const supabase = await createClient();

  const [
    { data: classes },
    { data: subjects },
    { data: enrollments },
    { data: teachers },
    { data: students },
  ] = await Promise.all([
    supabase.from("classes").select("id, name, grade_level, academic_year").order("name"),
    supabase.from("subjects").select("id, name, code, class_id, teacher_id").order("name"),
    supabase.from("enrollments").select("id, student_id, class_id"),
    supabase.from("profiles").select("id, full_name, email").eq("role", "teacher"),
    supabase.from("profiles").select("id, full_name, email").eq("role", "student"),
  ]);

  return (
    <DashboardShell
      title="Classes"
      subtitle="Create classes, assign subjects and teachers, and enroll students."
    >
      <AdminNav />

      <div className="mb-8">
        <CreateClassForm />
      </div>

      {(classes ?? []).length === 0 ? (
        <div className="rounded-lg border border-line bg-white p-6 text-sm text-ink/60">
          No classes yet — create one above to get started.
        </div>
      ) : (
        <div className="space-y-6">
          {(classes ?? []).map((c) => (
            <ClassCard
              key={c.id}
              classInfo={c}
              subjects={(subjects ?? []).filter((s) => s.class_id === c.id)}
              enrollments={(enrollments ?? []).filter((e) => e.class_id === c.id)}
              teachers={teachers ?? []}
              students={students ?? []}
            />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
