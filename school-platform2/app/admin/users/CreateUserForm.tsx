"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserAction } from "./actions";
import type { UserRole } from "@/types/database.types";

const ROLES: UserRole[] = ["student", "teacher", "parent", "admin"];

export default function CreateUserForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const result = await createUserAction({ email, full_name: fullName, password, role });

    if (result.error) {
      setMessage({ type: "error", text: result.error });
    } else {
      setMessage({ type: "success", text: result.success ?? "User created." });
      setEmail("");
      setFullName("");
      setPassword("");
      setRole("student");
      router.refresh();
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-6">
      <h2 className="font-serif text-lg text-ink mb-4">Add a user</h2>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="new-full-name" className="block text-sm text-ink/70 mb-1.5">
            Full name
          </label>
          <input
            id="new-full-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
            placeholder="Jordan Lee"
          />
        </div>

        <div>
          <label htmlFor="new-email" className="block text-sm text-ink/70 mb-1.5">
            Email
          </label>
          <input
            id="new-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
            placeholder="jordan@greenwood.edu"
          />
        </div>

        <div>
          <label htmlFor="new-role" className="block text-sm text-ink/70 mb-1.5">
            Role
          </label>
          <select
            id="new-role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r[0].toUpperCase() + r.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="new-password" className="block text-sm text-ink/70 mb-1.5">
            Temporary password
          </label>
          <input
            id="new-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-chalk focus:ring-1 focus:ring-chalk"
            placeholder="At least 8 characters"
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
        {submitting ? "Creating…" : "Create user"}
      </button>
    </form>
  );
}
