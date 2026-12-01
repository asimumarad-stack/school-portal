"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/types/database.types";

type ActionResult = { error?: string; success?: string };

const VALID_ROLES: UserRole[] = ["admin", "teacher", "student", "parent"];

function isValidRole(value: string): value is UserRole {
  return (VALID_ROLES as string[]).includes(value);
}

/**
 * Creates a brand new account: a row in auth.users (via the service-role
 * admin API) plus, automatically, a matching profiles row (via the
 * on_auth_user_created trigger, which reads full_name/role out of the
 * metadata set here).
 */
export async function createUserAction(input: {
  email: string;
  password: string;
  full_name: string;
  role: string;
}): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  const email = input.email.trim().toLowerCase();
  const full_name = input.full_name.trim();

  if (!email) return { error: "Email is required." };
  if (!full_name) return { error: "Full name is required." };
  if (!isValidRole(input.role)) return { error: "Choose a valid role." };
  if (!input.password || input.password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Admin client unavailable." };
  }

  const { error } = await adminClient.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name, role: input.role },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { success: `${full_name} was added as a ${input.role}.` };
}

/**
 * Updates an existing profile's name and/or role. Goes through the normal
 * cookie-based server client (not the service-role client), so it's still
 * subject to the profiles_update RLS policy as a second check on top of the
 * assertAdmin() call above.
 */
export async function updateUserAction(input: {
  id: string;
  full_name: string;
  role: string;
}): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  const full_name = input.full_name.trim();
  if (!full_name) return { error: "Full name is required." };
  if (!isValidRole(input.role)) return { error: "Choose a valid role." };

  const { error } = await admin.supabase
    .from("profiles")
    .update({ full_name, role: input.role })
    .eq("id", input.id);

  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { success: "Profile updated." };
}

export async function linkParentStudentAction(input: {
  parent_id: string;
  student_id: string;
}): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  if (!input.parent_id || !input.student_id) {
    return { error: "Choose both a parent and a student." };
  }

  const { error } = await admin.supabase
    .from("parent_students")
    .insert({ parent_id: input.parent_id, student_id: input.student_id });

  if (error) {
    if (error.code === "23505") {
      return { error: "That parent is already linked to that student." };
    }
    return { error: error.message };
  }

  revalidatePath("/admin/users");
  return { success: "Linked." };
}

export async function unlinkParentStudentAction(id: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  const { error } = await admin.supabase.from("parent_students").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  return { success: "Unlinked." };
}
