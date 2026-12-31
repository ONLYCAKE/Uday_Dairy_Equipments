"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const STAGES = ["NEW", "CONTACTED", "QUOTED", "FOLLOW_UP", "WON", "LOST"] as const;

interface PipelineLead {
  id: string;
  reference: string;
  customerName: string;
  customerDistrict: string | null;
  status: string;
  product: { nameEn: string } | null;
}

export function AdminPipelineClient({ initialLeads }: { initialLeads: PipelineLead[] }) {
  const router = useRouter();
  const [leads, setLeads] = useState(initialLeads);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lostModal, setLostModal] = useState<{ leadId: string; reference: string } | null>(null);
  const [lostReason, setLostReason] = useState("");

  async function commitStageChange(leadId: string, nextStatus: string, outcomeReason?: string) {
    setError(null);
    setUpdatingId(leadId);
    const prev = leads;
    setLeads((curr) =>
      curr.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l))
    );

    try {
      const res = await fetch(`/api/v1/admin/enquiries/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          ...(outcomeReason ? { outcomeReason } : {}),
        }),
      });
      if (!res.ok) {
        setLeads(prev);
        const j = await res.json().catch(() => ({}));
        setError(j?.error?.message || "Failed to update stage");
        return;
      }
      router.refresh();
    } catch {
      setLeads(prev);
      setError("Network error while updating stage.");
    } finally {
      setUpdatingId(null);
    }
  }

  function handleStageChange(lead: PipelineLead, nextStatus: string) {
    if (nextStatus === "LOST") {
      setLostReason("");
      setLostModal({ leadId: lead.id, reference: lead.reference });
      return;
    }
    commitStageChange(lead.id, nextStatus);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#153548]">Sales Pipeline</h1>
        <p className="text-sm text-[#52646C]">
          Active retail, wholesale, and general enquiries grouped by stage.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-[#A82D35]/10 border border-[#A82D35] text-sm text-[#A82D35]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.status === stage);
          return (
            <div
              key={stage}
              className="bg-white border border-[#DCE4E2] rounded-xl p-3 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#DCE4E2]">
                <span className="text-xs font-bold text-[#153548]">{stage}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F6F7F4] text-[#52646C]">
                  {stageLeads.length}
                </span>
              </div>
              <div className="space-y-2">
                {stageLeads.map((l) => (
                  <div
                    key={l.id}
                    className="p-3 rounded-lg border border-[#DCE4E2] bg-[#F6F7F4]/50 text-xs space-y-2"
                  >
                    <Link
                      href={`/admin/enquiries/${l.id}`}
                      className="font-mono text-[11px] text-[#16745B] font-semibold hover:underline block"
                    >
                      {l.reference}
                    </Link>
                    <p className="font-semibold text-[#153548]">{l.customerName}</p>
                    {l.product?.nameEn && (
                      <p className="text-[#52646C] truncate">{l.product.nameEn}</p>
                    )}
                    <select
                      aria-label={`Change stage for ${l.reference}`}
                      value={l.status}
                      disabled={updatingId === l.id}
                      onChange={(e) => handleStageChange(l, e.target.value)}
                      className="w-full h-8 px-2 rounded border border-[#788C91] bg-white text-[11px]"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {lostModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lost-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!lostReason.trim()) return;
              const target = lostModal;
              setLostModal(null);
              commitStageChange(target.leadId, "LOST", lostReason.trim());
            }}
            className="w-full max-w-md bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4 shadow-xl"
          >
            <h2 id="lost-modal-title" className="text-lg font-bold text-[#153548]">
              Mark {lostModal.reference} as LOST
            </h2>
            <p className="text-xs text-[#52646C]">
              Please enter the reason for marking this lead as lost.
            </p>
            <textarea
              rows={3}
              required
              autoFocus
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              placeholder="e.g. Budget mismatch, purchased elsewhere..."
              className="w-full p-3 rounded-lg border border-[#788C91] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLostModal(null)}
                className="h-10 px-4 rounded-lg border border-[#DCE4E2] text-sm font-medium text-[#153548]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-[#A82D35] text-white text-sm font-semibold"
              >
                Confirm LOST
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
