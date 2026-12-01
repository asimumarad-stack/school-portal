"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/supabase/require-admin";

type ActionResult = { error?: string; success?: string };

export async function createClassAction(input: {
  name: string;
  grade_level: string;
  academic_year: string;
}): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  const name = input.name.trim();
  if (!name) return { error: "Class name is required." };

  const { error } = await admin.supabase.from("classes").insert({
    name,
    grade_level: input.grade_level.trim() || null,
    academic_year: input.academic_year.trim() || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/classes");
  revalidatePath("/admin");
  return { success: "Class created." };
}

export async function createSubjectAction(input: {
  class_id: string;
  name: string;
  code: string;
}): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  const name = input.name.trim();
  if (!name) return { error: "Subject name is required." };
  if (!input.class_id) return { error: "Missing class." };

  const { error } = await admin.supabase.from("subjects").insert({
    class_id: input.class_id,
    name,
    code: input.code.trim() || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/classes");
  return { success: "Subject added." };
}

export async function assignTeacherAction(input: {
  subject_id: string;
  teacher_id: string | null;
}): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  const { error } = await admin.supabase
    .from("subjects")
    .update({ teacher_id: input.teacher_id })
    .eq("id", input.subject_id);

  if (error) return { error: error.message };

  revalidatePath("/admin/classes");
  return { success: "Teacher assigned." };
}

export async function enrollStudentAction(input: {
  class_id: string;
  student_id: string;
}): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  if (!input.student_id) return { error: "Choose a student." };

  const { error } = await admin.supabase
    .from("enrollments")
    .insert({ class_id: input.class_id, student_id: input.student_id });

  if (error) {
    if (error.code === "23505") {
      return { error: "That student is already enrolled in this class." };
    }
    return { error: error.message };
  }

  revalidatePath("/admin/classes");
  revalidatePath("/admin");
  return { success: "Student enrolled." };
}

export async function unenrollStudentAction(enrollment_id: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!admin.ok) return { error: admin.error };

  const { error } = await admin.supabase.from("enrollments").delete().eq("id", enrollment_id);
  if (error) return { error: error.message };

  revalidatePath("/admin/classes");
  return { success: "Student removed from class." };
}
