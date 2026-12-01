import SignOutButton from "@/components/SignOutButton";

export default function DashboardShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-paper">
      <header className="border-b border-line bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="font-serif text-lg text-chalk-dark">Greenwood</span>
          <SignOutButton />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="font-serif text-2xl text-ink mb-1.5">{title}</h1>
        <p className="text-sm text-ink/60 mb-8">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}
