"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export interface DuplicateCustomerItem {
  id: string;
  name: string;
  businessName: string | null;
  normalizedPhone: string;
  email: string | null;
  lifecycleStatus: string;
  _count: {
    enquiries: number;
    Sale: number;
  };
}

export interface DuplicateGroup {
  normalizedPhone: string;
  customers: DuplicateCustomerItem[];
}

export function AdminCustomerDuplicatesClient({
  groups,
}: {
  groups: DuplicateGroup[];
}) {
  const router = useRouter();
  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    sourceId?: string;
    targetId?: string;
    reason?: string;
  }>({});
  const [success, setSuccess] = useState<string | null>(null);

  async function handleMerge(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const nextErrors: { sourceId?: string; targetId?: string; reason?: string } = {};

    if (!sourceId) {
      nextErrors.sourceId = "Please select a source customer.";
    }
    if (!targetId) {
      nextErrors.targetId = "Please select a target customer.";
    } else if (sourceId && sourceId === targetId) {
      nextErrors.targetId = "Source and target customers must be different.";
    }
    if (reason.trim().length < 3) {
      nextErrors.reason = "Please provide a merge reason (at least 3 characters).";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/customers/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId, targetId, reason: reason.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json?.error?.message || "Failed to merge customers");
      }
      setSuccess("Customers merged successfully. Source customer archived.");
      setSourceId("");
      setTargetId("");
      setReason("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Merge failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F3146]">
            Duplicate Customer Review
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review customers sharing a normalized phone number and merge duplicates into an authoritative record.
          </p>
        </div>
        <Link
          href="/admin/customers"
          className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        >
          Back to Customers
        </Link>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {groups.length === 0 ? (
        <div className="p-8 bg-white rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
          No duplicate phone groups found among active/inactive customers.
        </div>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={handleMerge}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
          >
            <h2 className="text-base font-semibold text-[#0F3146]">
              Owner-Controlled Merge
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Source Customer (will be archived)
                </label>
                <select
                  value={sourceId}
                  onChange={(e) => {
                    setSourceId(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, sourceId: undefined }));
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select source...</option>
                  {groups.flatMap((g) =>
                    g.customers.map((c) => (
                      <option key={`src-${c.id}`} value={c.id}>
                        {c.name} ({c.normalizedPhone})
                      </option>
                    ))
                  )}
                </select>
                {fieldErrors.sourceId && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.sourceId}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Target Customer (authoritative)
                </label>
                <select
                  value={targetId}
                  onChange={(e) => {
                    setTargetId(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, targetId: undefined }));
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select target...</option>
                  {groups.flatMap((g) =>
                    g.customers.map((c) => (
                      <option key={`tgt-${c.id}`} value={c.id}>
                        {c.name} ({c.normalizedPhone})
                      </option>
                    ))
                  )}
                </select>
                {fieldErrors.targetId && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.targetId}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Merge Reason
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, reason: undefined }));
                  }}
                  placeholder="e.g. Same dairy farm, duplicate entry"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                {fieldErrors.reason && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.reason}</p>
                )}
              </div>
            </div>
            <div>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#0F3146] text-white text-sm font-medium hover:bg-[#174663] disabled:opacity-50"
              >
                {submitting ? "Merging..." : "Merge Selected Customers"}
              </button>
            </div>
          </form>

          {groups.map((group) => (
            <div
              key={group.normalizedPhone}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden"
            >
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#0F3146]">
                  Shared Phone: {group.normalizedPhone}
                </span>
                <span className="text-xs text-slate-500">
                  {group.customers.length} records
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {group.customers.map((c) => (
                  <div
                    key={c.id}
                    className="px-5 py-3 flex flex-wrap items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="font-medium text-[#0F3146] hover:underline"
                      >
                        {c.name}
                      </Link>
                      {c.businessName && (
                        <span className="text-slate-500 ml-2">
                          ({c.businessName})
                        </span>
                      )}
                      <div className="text-xs text-slate-500 mt-0.5">
                        Status: {c.lifecycleStatus}
                        {c.email ? ` • ${c.email}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span>Enquiries: {c._count.enquiries}</span>
                      <span>Sales: {c._count.Sale}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
