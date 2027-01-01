"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface SettingRow {
  key: string;
  value: string;
  verified: boolean;
}

export function AdminSettingsClient({ initialSettings }: { initialSettings: SettingRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialSettings);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSave(row: SettingRow) {
    setSavingKey(row.key);
    setMsg(null);
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(row),
      });
      if (res.ok) {
        setMsg(`Saved "${row.key}".`);
        router.refresh();
      } else {
        const j = await res.json();
        setMsg(j?.error?.message || "Failed to save setting");
      }
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#153548]">Business Settings</h1>
        <p className="text-sm text-[#52646C]">
          Unverified settings remain hidden from the public website until marked verified.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#166B51]/10 border border-[#166B51] text-sm text-[#166B51]">
          {msg}
        </div>
      )}

      <div className="md:hidden space-y-3">
        {rows.map((s, idx) => (
          <div key={s.key} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[#153548]">{s.key}</span>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#52646C]">
                <input
                  type="checkbox"
                  checked={s.verified}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...s, verified: e.target.checked };
                    setRows(next);
                  }}
                  aria-label={`Verify ${s.key}`}
                  className="w-4 h-4 accent-[#16745B]"
                />
                Verified
              </label>
            </div>
            <input
              type="text"
              value={s.value}
              onChange={(e) => {
                const next = [...rows];
                next[idx] = { ...s, value: e.target.value };
                setRows(next);
              }}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
            <button
              type="button"
              disabled={savingKey === s.key}
              onClick={() => handleSave(s)}
              className="w-full h-10 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold"
            >
              {savingKey === s.key ? "Saving..." : "Save"}
            </button>
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
            <tr>
              <th className="px-4 py-3 font-semibold">Key</th>
              <th className="px-4 py-3 font-semibold">Value</th>
              <th className="px-4 py-3 font-semibold">Verified</th>
              <th className="px-4 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {rows.map((s, idx) => (
              <tr key={s.key}>
                <td className="px-4 py-3 font-mono text-xs">{s.key}</td>
                <td className="px-4 py-3">
                  <input
                    type="text"
                    value={s.value}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx] = { ...s, value: e.target.value };
                      setRows(next);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-sm"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={s.verified}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx] = { ...s, verified: e.target.checked };
                      setRows(next);
                    }}
                    aria-label={`Verify ${s.key}`}
                    className="w-4 h-4 accent-[#16745B]"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={savingKey === s.key}
                    onClick={() => handleSave(s)}
                    className="h-10 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold"
                  >
                    {savingKey === s.key ? "Saving..." : "Save"}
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
