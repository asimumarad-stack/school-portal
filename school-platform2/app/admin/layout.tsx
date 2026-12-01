import { requireAdminUser } from "@/lib/supabase/require-admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Redirects to /login (signed out) or /unauthorized (signed in, not an
  // admin) before anything under /admin/* renders. middleware.ts already
  // does this at the edge; this is the server-side check sitting directly
  // in front of the page/data, independent of the middleware matcher.
  await requireAdminUser();

  return <>{children}</>;
}
