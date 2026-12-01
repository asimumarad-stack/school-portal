"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createSubjectAction,
  assignTeacherAction,
  enrollStudentAction,
  unenrollStudentAction,
} from "./actions";

type Person = { id: string; full_name: string | null; email: string | null };
type Subject = { id: string; name: string; code: string | null; teacher_id: string | null };
type Enrollment = { id: string; student_id: string };
type ClassInfo = {
  id: string;
  name: string;
  grade_level: string | null;
  academic_year: string | null;
};

function personLabel(p: Person) {
  return p.full_name || p.email || "Unknown";
}

function SubjectRow({ subject, teachers }: { subject: Subject; teachers: Person[] }) {
  const router = useRouter();
  const [teacherId, setTeacherId] = useState(subject.teacher_id ?? "");
  const [saving, setSaving] = useState(false);

  async function handleChange(value: string) {
    setTeacherId(value);
    setSaving(true);
    await assignTeacherAction({ subject_id: subject.id, teacher_id: value || null });
    router.refresh();
    setSaving(false);
  }

  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm text-ink">
        {subject.name}
        {subject.code && <span className="text-ink/40"> · {subject.code}</span>}
      </span>
      <select
        value={teacherId}
        onChange={(e) => handleChange(e.target.value)}
        disabled={saving}
        className="rounded-md border border-line bg-white px-2.5 py-1.5 text-xs text-ink focus:border-chalk focus:ring-1 focus:ring-chalk disabled:opacity-60"
      >
        <option value="">No teacher assigned</option>
        {teachers.map((t) => (
          <option key={t.id} value={t.id}>
            {personLabel(t)}
          </option>
        ))}
      </select>
    </li>
  );
}

export default function ClassCard({
  classInfo,
  subjects,
  enrollments,
  teachers,
  students,
}: {
  classInfo: ClassInfo;
  subjects: Subject[];
  enrollments: Enrollment[];
  teachers: Person[];
  students: Person[];
}) {
  const router = useRouter();

  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectSubmitting, setSubjectSubmitting] = useState(false);
  const [subjectError, setSubjectError] = useState<string | null>(null);

  const [studentId, setStudentId] = useState("");
  const [enrollSubmitting, setEnrollSubmitting] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);

  const enrolledIds = new Set(enrollments.map((e) => e.student_id));
  const availableStudents = students.filter((s) => !enrolledIds.has(s.id));
  const studentById = new Map(students.map((s) => [s.id, s]));

  async function handleAddSubject(e: React.FormEvent) {
    e.preventDefault();
    setSubjectSubmitting(true);
    setSubjectError(null);
    const result = await createSubjectAction({
      class_id: classInfo.id,
      name: subjectName,
      code: subjectCode,
    });
    if (result.error) {
      setSubjectError(result.error);
    } else {
      setSubjectName("");
      setSubjectCode("");
      router.refresh();
    }
    setSubjectSubmitting(false);
  }

  async function handleEnroll(e: React.FormEvent) {
    e.preventDefault();
    setEnrollSubmitting(true);
    setEnrollError(null);
    const result = await enrollStudentAction({ class_id: classInfo.id, student_id: studentId });
    if (result.error) {
      setEnrollError(result.error);
    } else {
      setStudentId("");
      router.refresh();
    }
    setEnrollSubmitting(false);
  }

  async function handleUnenroll(enrollmentId: string) {
    await unenrollStudentAction(enrollmentId);
    router.refresh();
  }

  return (
    <div className="rounded-lg border border-line bg-white p-6">
      <div className="mb-4">
        <h3 className="font-serif text-lg text-ink">{classInfo.name}</h3>
        <p className="text-xs text-ink/50">
          {[classInfo.grade_level, classInfo.academic_year].filter(Boolean).join(" · ") ||
            "No grade level or year set"}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Subjects */}
        <div>
          <h4 className="text-sm text-ink/60 mb-2">Subjects</h4>
          {subjects.length === 0 ? (
            <p className="text-sm text-ink/40 mb-3">No subjects yet.</p>
          ) : (
            <ul className="divide-y divide-line mb-3">
              {subjects.map((s) => (
                <SubjectRow key={s.id} subject={s} teachers={teachers} />
              ))}
            </ul>
          )}

          <form onSubmit={handleAddSubject} className="flex flex-wrap gap-2">
            <input
              required
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="Subject name"
              className="flex-1 min-w-[8rem] rounded-md border border-line bg-white px-2.5 py-1.5 text-sm focus:border-chalk focus:ring-1 focus:ring-chalk"
            />
            <input
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              placeholder="Code"
              className="w-20 rounded-md border border-line bg-white px-2.5 py-1.5 text-sm focus:border-chalk focus:ring-1 focus:ring-chalk"
            />
            <button
              type="submit"
              disabled={subjectSubmitting}
              className="rounded-md bg-chalk px-3 py-1.5 text-xs text-white font-medium hover:bg-chalk-dark transition-colors disabled:opacity-60"
            >
              Add subject
            </button>
          </form>
          {subjectError && <p className="mt-2 text-xs text-red-700">{subjectError}</p>}
        </div>

        {/* Enrollments */}
        <div>
          <h4 className="text-sm text-ink/60 mb-2">Enrolled students ({enrollments.length})</h4>
          {enrollments.length === 0 ? (
            <p className="text-sm text-ink/40 mb-3">No students enrolled yet.</p>
          ) : (
            <ul className="divide-y divide-line mb-3">
              {enrollments.map((e) => {
                const student = studentById.get(e.student_id);
                return (
                  <li key={e.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="text-ink">
                      {student ? personLabel(student) : "Unknown student"}
                    </span>
                    <button
                      onClick={() => handleUnenroll(e.id)}
                      className="text-xs text-ink/50 hover:text-red-700 transition-colors"
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <form onSubmit={handleEnroll} className="flex flex-wrap gap-2">
            <select
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="flex-1 min-w-[8rem] rounded-md border border-line bg-white px-2.5 py-1.5 text-sm focus:border-chalk focus:ring-1 focus:ring-chalk"
            >
              <option value="" disabled>
                Choose a student
              </option>
              {availableStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {personLabel(s)}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={enrollSubmitting || availableStudents.length === 0}
              className="rounded-md bg-chalk px-3 py-1.5 text-xs text-white font-medium hover:bg-chalk-dark transition-colors disabled:opacity-60"
            >
              Enroll
            </button>
          </form>
          {enrollError && <p className="mt-2 text-xs text-red-700">{enrollError}</p>}
        </div>
      </div>
    </div>
  );
}
