"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";

const SALES_STATUSES = ["NEW", "CONTACTED", "QUOTED", "FOLLOW_UP", "WON", "LOST", "CLOSED"];
const SERVICE_STATUSES = ["RECEIVED", "ASSESSED", "IN_PROGRESS", "REFERRED", "RESOLVED", "CLOSED"];

interface Activity {
  id: string;
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  note: string | null;
  createdAt: string;
  actor: { name: string } | null;
}

interface EnquiryDetail {
  id: string;
  reference: string;
  type: string;
  status: string;
  customerName: string;
  customerPhone: string;
  customerDistrict: string | null;
  customerType: string | null;
  businessName: string | null;
  requirement: string | null;
  offlineQuoteReference: string | null;
  nextFollowUpAt: string | null;
  product: { nameEn: string } | null;
  serviceRequest: { machineType: string | null; brandModel: string | null; issueText: string } | null;
  activities: Activity[];
}

export function AdminEnquiryDetail({ enquiry }: { enquiry: EnquiryDetail }) {
  const router = useRouter();
  const statuses = enquiry.type === "SERVICE" ? SERVICE_STATUSES : SALES_STATUSES;

  const [status, setStatus] = useState(enquiry.status);
  const [offlineQuoteReference, setOfflineQuoteReference] = useState(
    enquiry.offlineQuoteReference || ""
  );
  const [nextFollowUpAt, setNextFollowUpAt] = useState(
    enquiry.nextFollowUpAt ? enquiry.nextFollowUpAt.slice(0, 10) : ""
  );
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/enquiries/${enquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          offlineQuoteReference: offlineQuoteReference || null,
          nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt).toISOString() : null,
        }),
      });
      if (res.ok) {
        setMsg("Lead updated.");
        router.refresh();
      } else {
        const j = await res.json();
        setMsg(j?.error?.message || "Update failed");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    setAddingNote(true);
    try {
      const res = await fetch(`/api/v1/admin/enquiries/${enquiry.id}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note }),
      });
      if (res.ok) {
        setNote("");
        router.refresh();
      }
    } finally {
      setAddingNote(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/admin/enquiries" className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Enquiries
        </Link>
        <h1 className="text-2xl font-bold text-[#153548] mt-1">
          {enquiry.reference} ({enquiry.type})
        </h1>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#166B51]/10 border border-[#166B51] text-sm text-[#166B51]">
          {msg}
        </div>
      )}

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs text-[#52646C]">Customer</p>
          <p className="font-semibold text-[#153548]">{enquiry.customerName}</p>
        </div>
        <div>
          <p className="text-xs text-[#52646C]">Phone</p>
          <p className="font-semibold text-[#153548]">{enquiry.customerPhone}</p>
        </div>
        <div>
          <p className="text-xs text-[#52646C]">District</p>
          <p>{enquiry.customerDistrict || "-"}</p>
        </div>
        <div>
          <p className="text-xs text-[#52646C]">Product</p>
          <p>{enquiry.product?.nameEn || "-"}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs text-[#52646C]">Requirement / Issue</p>
          <p className="mt-1 whitespace-pre-line">
            {enquiry.serviceRequest?.issueText || enquiry.requirement || "-"}
          </p>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#153548]">Update Status &amp; Follow-Up</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#52646C] mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#788C91] text-sm bg-white"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#52646C] mb-1">Next Follow-Up</label>
            <input
              type="date"
              value={nextFollowUpAt}
              onChange={(e) => setNextFollowUpAt(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#788C91] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#52646C] mb-1">Offline Quote Ref</label>
            <input
              type="text"
              value={offlineQuoteReference}
              onChange={(e) => setOfflineQuoteReference(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#788C91] text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="h-11 px-5 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Changes
        </button>
      </form>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#153548]">Activity &amp; Notes</h2>
        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a follow-up note..."
            className="flex-1 h-11 px-3 rounded-lg border border-[#788C91] text-sm"
          />
          <button
            type="submit"
            disabled={addingNote}
            className="h-11 px-5 rounded-lg bg-[#153548] text-white text-sm font-semibold"
          >
            Add Note
          </button>
        </form>
        <ul className="divide-y divide-[#DCE4E2] text-sm">
          {enquiry.activities.map((a) => (
            <li key={a.id} className="py-3">
              <div className="flex justify-between text-xs text-[#52646C]">
                <span>
                  <strong>{a.action}</strong> {a.actor ? `by ${a.actor.name}` : ""}
                </span>
                <span>{new Date(a.createdAt).toLocaleString()}</span>
              </div>
              {a.note && <p className="mt-1 text-[#172B36]">{a.note}</p>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
