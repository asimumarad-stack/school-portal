"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { linkParentStudentAction, unlinkParentStudentAction } from "./actions";

type Person = { id: string; full_name: string | null; email: string | null };
type Link = { id: string; parent_id: string; student_id: string };

export default function ParentLinkPanel({
  parents,
  students,
  links,
}: {
  parents: Person[];
  students: Person[];
  links: Link[];
}) {
  const router = useRouter();
  const [parentId, setParentId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(
    null
  );

  const nameOf = (id: string, list: Person[]) =>
    list.find((p) => p.id === id)?.full_name || list.find((p) => p.id === id)?.email || "Unknown";

  async function handleLink(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    const result = await linkParentStudentAction({ parent_id: parentId, student_id: studentId });
    if (result.error) {
      setMessage({ type: "error", text: result.error });
    } else {
      setMessage({ type: "success", text: result.success ?? "Linked." });
      setParentId("");
      setStudentId("");
      router.refresh();
    }
    setSubmitting(false);
  }

  async function handleUnlink(id: string) {
    setSubmitting(true);
    await unlinkParentStudentAction(id);
    router.refresh();
    setSubmitting(false);
  }

  return (
    <div className="rounded-lg border border-line bg-white p-6">
      <h2 className="font-serif text-lg text-ink mb-4">Link a parent to a student</h2>

      <form onSubmit={handleLink} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
        <div>
          <label htmlFor="parent-select" className="block text-sm text-ink/70 mb-1.5">
            Parent
          </label>
          <select
            id="parent-select"
            required
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
          >
            <option value="" disabled>
              Choose a parent
            </option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name || p.email}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="student-select" className="block text-sm text-ink/70 mb-1.5">
            Student
          </label>
          <select
            id="student-select"
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
          >
            <option value="" disabled>
              Choose a student
            </option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name || s.email}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-chalk px-4 py-2 text-sm text-white font-medium hover:bg-chalk-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Link
        </button>
      </form>

      {message && (
        <p
          className={`mt-3 text-sm rounded-md px-3 py-2 border ${
            message.type === "error"
              ? "text-red-700 bg-red-50 border-red-200"
              : "text-chalk-dark bg-chalk/10 border-chalk/20"
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="mt-6">
        <h3 className="text-sm text-ink/60 mb-2">Existing links</h3>
        {links.length === 0 ? (
          <p className="text-sm text-ink/40">No parent-student links yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {links.map((link) => (
              <li key={link.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-ink">
                  {nameOf(link.parent_id, parents)}{" "}
                  <span className="text-ink/40">→</span> {nameOf(link.student_id, students)}
                </span>
                <button
                  onClick={() => handleUnlink(link.id)}
                  disabled={submitting}
                  className="text-xs text-ink/50 hover:text-red-700 transition-colors"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
