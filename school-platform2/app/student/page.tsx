import DashboardShell from "@/components/DashboardShell";

export default function StudentPage() {
  return (
    <DashboardShell
      title="Student dashboard"
      subtitle="This is a starting point — wire up real data here."
    >
      <div className="rounded-lg border border-line bg-white p-6 text-sm text-ink/70">
        Nothing to show yet. Build out your classes and subjects here.
      </div>
    </DashboardShell>
  );
}
