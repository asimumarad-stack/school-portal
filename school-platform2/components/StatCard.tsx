export default function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-line bg-white p-6">
      <p className="text-sm text-ink/60 mb-2">{label}</p>
      <p className="font-serif text-3xl text-ink">{value.toLocaleString()}</p>
    </div>
  );
}
