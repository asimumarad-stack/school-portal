import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <h1 className="font-serif text-2xl text-ink mb-2">Not your dashboard</h1>
        <p className="text-sm text-ink/60 mb-6">
          Your account doesn't have access to that area. If you think this is
          a mistake, ask your school administrator to check your role.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-md bg-chalk px-4 py-2.5 text-white font-medium hover:bg-chalk-dark transition-colors"
        >
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
