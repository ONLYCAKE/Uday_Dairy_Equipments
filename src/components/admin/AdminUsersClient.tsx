"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

export function AdminUsersClient({ initialUsers }: { initialUsers: UserRow[] }) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STAFF" | "OWNER">("STAFF");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMsg(json?.error?.message || "Failed to create user");
        return;
      }
      setShowCreate(false);
      setName("");
      setEmail("");
      setPassword("");
      setMsg("User created.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(u: UserRow) {
    setMsg(null);
    const res = await fetch(`/api/v1/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !u.active }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json?.error?.message || "Failed to update user");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Staff &amp; Users</h1>
          <p className="text-sm text-[#52646C]">
            Manage owner and staff accounts ({initialUsers.length} total).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="h-10 px-4 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Staff / User
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#153548]/10 border border-[#153548] text-sm text-[#153548]">
          {msg}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#153548]">Provision New User</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
            <input
              type="password"
              required
              minLength={10}
              placeholder="Password (min 10 chars) *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "STAFF" | "OWNER")}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm bg-white"
            >
              <option value="STAFF">STAFF</option>
              <option value="OWNER">OWNER</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-4 rounded-lg bg-[#153548] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Create User
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="h-10 px-4 rounded-lg border border-[#DCE4E2] text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="md:hidden space-y-3">
        {initialUsers.map((u) => (
          <div key={u.id} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-sm text-[#172B36]">{u.name}</span>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  u.active
                    ? "bg-[#166B51]/15 text-[#166B51]"
                    : "bg-[#A82D35]/15 text-[#A82D35]"
                }`}
              >
                {u.active ? "Active" : "Disabled"}
              </span>
            </div>
            <p className="text-xs text-[#52646C] truncate">{u.email}</p>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#153548]">{u.role}</span>
              <button
                type="button"
                onClick={() => toggleActive(u)}
                className="font-semibold text-[#16745B] hover:underline"
              >
                {u.active ? "Disable" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {initialUsers.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-[#172B36]">{u.name}</td>
                <td className="px-4 py-3 text-[#52646C]">{u.email}</td>
                <td className="px-4 py-3 font-semibold text-[#153548]">{u.role}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      u.active
                        ? "bg-[#166B51]/15 text-[#166B51]"
                        : "bg-[#A82D35]/15 text-[#A82D35]"
                    }`}
                  >
                    {u.active ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(u)}
                    className="text-xs font-semibold text-[#16745B] hover:underline"
                  >
                    {u.active ? "Disable" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
