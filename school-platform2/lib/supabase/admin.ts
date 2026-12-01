import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Service-role Supabase client. Bypasses RLS entirely, so it must only be
 * used:
 *   - from files marked "use server" (server actions), never from a
 *     Client Component or anything that ships to the browser
 *   - after the caller has already run requireAdminUser()/assertAdmin()
 *   - for the one thing the anon/cookie client can't do: creating a brand
 *     new row in auth.users (supabase.auth.admin.createUser). The
 *     on_auth_user_created trigger then creates the matching profiles row.
 *
 * Every other admin mutation (profiles, classes, subjects, enrollments,
 * parent_students) goes through the normal cookie-based server client in
 * lib/supabase/server.ts, so it's still subject to RLS as a second layer of
 * defense.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to .env.local to create " +
        "new user accounts from the admin dashboard (see .env.local.example)."
    );
  }

  return createSupabaseClient<Database>(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
