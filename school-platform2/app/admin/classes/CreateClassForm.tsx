"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClassAction } from "./actions";

export default function CreateClassForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const result = await createClassAction({
      name,
      grade_level: gradeLevel,
      academic_year: academicYear,
    });

    if (result.error) {
      setMessage({ type: "error", text: result.error });
    } else {
      setMessage({ type: "success", text: result.success ?? "Class created." });
      setName("");
      setGradeLevel("");
      setAcademicYear("");
      router.refresh();
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-6">
      <h2 className="font-serif text-lg text-ink mb-4">Create a class</h2>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="class-name" className="block text-sm text-ink/70 mb-1.5">
            Class name
          </label>
          <input
            id="class-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
            placeholder="Grade 5 — Maple"
          />
        </div>

        <div>
          <label htmlFor="grade-level" className="block text-sm text-ink/70 mb-1.5">
            Grade level
          </label>
          <input
            id="grade-level"
            value={gradeLevel}
            onChange={(e) => setGradeLevel(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
            placeholder="Grade 5"
          />
        </div>

        <div>
          <label htmlFor="academic-year" className="block text-sm text-ink/70 mb-1.5">
            Academic year
          </label>
          <input
            id="academic-year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
            placeholder="2026-2027"
          />
        </div>
      </div>

      {message && (
        <p
          className={`mt-4 text-sm rounded-md px-3 py-2 border ${
            message.type === "error"
              ? "text-red-700 bg-red-50 border-red-200"
              : "text-chalk-dark bg-chalk/10 border-chalk/20"
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 rounded-md bg-chalk px-4 py-2 text-sm text-white font-medium hover:bg-chalk-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? "Creating…" : "Create class"}
      </button>
    </form>
  );
}
