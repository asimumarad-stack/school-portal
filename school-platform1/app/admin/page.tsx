import DashboardShell from "@/components/DashboardShell";

export default function AdminPage() {
  return (
    <DashboardShell
      title="Admin dashboard"
      subtitle="This is a starting point — wire up real data here."
    >
      <div className="rounded-lg border border-line bg-white p-6 text-sm text-ink/70">
        Nothing to show yet. Build out admin tools here: manage profiles,
        classes, subjects, enrollments and parent links.
      </div>
    </DashboardShell>
  );
}
