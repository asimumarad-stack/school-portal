// Hand-written types mirroring supabase/migrations/001_init.sql.
// If you prefer generated types, run:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_REF > types/database.types.ts

export type UserRole = "admin" | "teacher" | "student" | "parent";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string | null;
          role?: UserRole;
          created_at?: string;
        };
      };
      classes: {
        Row: {
          id: string;
          name: string;
          grade_level: string | null;
          academic_year: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          grade_level?: string | null;
          academic_year?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          grade_level?: string | null;
          academic_year?: string | null;
          created_at?: string;
        };
      };
      subjects: {
        Row: {
          id: string;
          name: string;
          code: string | null;
          class_id: string;
          teacher_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code?: string | null;
          class_id: string;
          teacher_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string | null;
          class_id?: string;
          teacher_id?: string | null;
          created_at?: string;
        };
      };
      enrollments: {
        Row: {
          id: string;
          student_id: string;
          class_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          class_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          class_id?: string;
          created_at?: string;
        };
      };
      parent_students: {
        Row: {
          id: string;
          parent_id: string;
          student_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          parent_id: string;
          student_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          parent_id?: string;
          student_id?: string;
          created_at?: string;
        };
      };
    };
  };
}
