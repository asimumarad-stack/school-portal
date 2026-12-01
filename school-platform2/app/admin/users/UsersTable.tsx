"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateUserAction } from "./actions";
import type { UserRole } from "@/types/database.types";

const ROLES: UserRole[] = ["student", "teacher", "parent", "admin"];

export type UserRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  created_at: string;
};

function EditRow({
  user,
  onDone,
}: {
  user: UserRow;
  onDone: () => void;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(user.full_name ?? "");
  const [role, setRole] = useState<UserRole>(user.role);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSubmitting(true);
    setError(null);
    const result = await updateUserAction({ id: user.id, full_name: fullName, role });
    if (result.error) {
      setError(result.error);
      setSubmitting(false);
      return;
    }
    router.refresh();
    setSubmitting(false);
    onDone();
  }

  return (
    <tr className="border-b border-line last:border-0 bg-paper/60">
      <td className="py-2.5 px-3">
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-md border border-line bg-white px-2.5 py-1.5 text-sm focus:border-chalk focus:ring-1 focus:ring-chalk"
        />
      </td>
      <td className="py-2.5 px-3 text-sm text-ink/60">{user.email}</td>
      <td className="py-2.5 px-3">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="w-full rounded-md border border-line bg-white px-2.5 py-1.5 text-sm focus:border-chalk focus:ring-1 focus:ring-chalk"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r[0].toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>
      </td>
      <td className="py-2.5 px-3">
        {error && <p className="text-xs text-red-700 mb-1">{error}</p>}
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={submitting}
            className="text-xs rounded-md bg-chalk px-2.5 py-1.5 text-white font-medium hover:bg-chalk-dark transition-colors disabled:opacity-60"
          >
            {submitting ? "Saving…" : "Save"}
          </button>
          <button
            onClick={onDone}
            disabled={submitting}
            className="text-xs rounded-md border border-line px-2.5 py-1.5 text-ink/70 hover:text-ink transition-colors"
          >
            Cancel
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function UsersTable({ users }: { users: UserRow[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (users.length === 0) {
    return (
      <div className="rounded-lg border border-line bg-white p-6 text-sm text-ink/60">
        No users match this filter.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-line bg-white overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-line text-xs text-ink/50">
            <th className="py-2.5 px-3 font-medium">Name</th>
            <th className="py-2.5 px-3 font-medium">Email</th>
            <th className="py-2.5 px-3 font-medium">Role</th>
            <th className="py-2.5 px-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) =>
            editingId === user.id ? (
              <EditRow key={user.id} user={user} onDone={() => setEditingId(null)} />
            ) : (
              <tr key={user.id} className="border-b border-line last:border-0">
                <td className="py-2.5 px-3 text-sm text-ink">{user.full_name || "—"}</td>
                <td className="py-2.5 px-3 text-sm text-ink/60">{user.email}</td>
                <td className="py-2.5 px-3 text-sm">
                  <span className="inline-block rounded-full border border-line px-2 py-0.5 text-xs text-ink/70 capitalize">
                    {user.role}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <button
                    onClick={() => setEditingId(user.id)}
                    className="text-xs rounded-md border border-line px-2.5 py-1.5 text-ink/70 hover:text-ink transition-colors"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}
