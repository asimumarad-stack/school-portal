import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/database.types";

/**
 * Re-checks "is this user an admin?" directly against the database.
 *
 * middleware.ts already redirects non-admins away from /admin/*, but that's
 * a UX nicety that runs on the edge and reads from a cookie-derived session.
 * This is the server-side gate: every admin page (via app/admin/layout.tsx)
 * and every admin server action calls this before reading or writing
 * anything, so there's a real check sitting directly in front of each
 * mutation — not just a route redirect. Postgres RLS (is_admin()) is the
 * final backstop underneath both.
 */
export async function requireAdminUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", user.id)
    .single();

  if (!profile || (profile.role as UserRole) !== "admin") {
    redirect("/unauthorized");
  }

  return { supabase, user, profile };
}

/**
 * Same check, but returns an error instead of redirecting — for use inside
 * server actions, where a redirect would interrupt the calling client
 * component's try/catch rather than surface a clean message.
 */
export async function assertAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, error: "You're not signed in." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (!profile || (profile.role as UserRole) !== "admin") {
    return { ok: false as const, error: "Only admins can do that." };
  }

  return { ok: true as const, supabase, user, profile };
}
