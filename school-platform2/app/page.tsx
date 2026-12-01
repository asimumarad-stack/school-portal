import { redirect } from "next/navigation";

// Signed-in / signed-out routing for "/" is actually handled by the
// middleware (see lib/supabase/middleware.ts). This page only renders
// for the brief moment before that redirect resolves, or if middleware
// is ever bypassed, so it simply forwards to /login.
export default function RootPage() {
  redirect("/login");
}
