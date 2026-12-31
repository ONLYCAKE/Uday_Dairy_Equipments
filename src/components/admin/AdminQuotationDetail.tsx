"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Printer, MessageSquare, Mail, CalendarPlus } from "lucide-react";
import { FollowUpFormModal } from "./FollowUpFormModal";

interface QuotationDetailData {
  id: string;
  reference: string;
  revisionNumber: number;
  status: string;
  grandTotal: string;
  customerId?: string;
  customerPhone: string;
  customerEmail: string | null;
  customerName: string;
}

export function AdminQuotationDetail({
  quotation,
  isOwner,
}: {
  quotation: QuotationDetailData;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [followUpOpen, setFollowUpOpen] = useState(false);

  async function handleApprove() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/quotations/${quotation.id}/approve`, {
        method: "POST",
      });
      if (res.ok) {
        setMsg("Quotation approved.");
        router.refresh();
      } else {
        const j = await res.json();
        setMsg(j?.error?.message || "Approval failed");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleShare(channel: "whatsapp" | "email") {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/quotations/${quotation.id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SHARE", channel }),
      });
      if (res.ok) {
        setMsg(`Recorded manual ${channel} sharing.`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDecision(decision: "ACCEPTED" | "REJECTED") {
    const reason =
      decision === "REJECTED"
        ? window.prompt("Enter rejection reason (optional):") || ""
        : "Customer accepted quotation";
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/admin/quotations/${quotation.id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DECISION", decision, reason }),
      });
      if (res.ok) {
        setMsg(`Marked as ${decision}.`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleRevise() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/quotations/${quotation.id}/revise`, {
        method: "POST",
      });
      const json = await res.json();
      if (res.ok && json?.data?.id) {
        router.push(`/admin/quotations/${json.data.id}`);
        router.refresh();
      } else {
        setMsg(json?.error?.message || "Failed to create revision.");
      }
    } finally {
      setBusy(false);
    }
  }

  const waUrl = `https://wa.me/${quotation.customerPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello ${quotation.customerName}, please find your quotation ${quotation.reference} (Total: INR ${quotation.grandTotal}) from Uday Dairy Equipments, Ahmedabad.`
  )}`;

  const mailUrl = `mailto:${quotation.customerEmail || ""}?subject=${encodeURIComponent(
    `Quotation ${quotation.reference} — Uday Dairy Equipments`
  )}&body=${encodeURIComponent(
    `Hello ${quotation.customerName},\n\nPlease find attached quotation ${quotation.reference} (Total: INR ${quotation.grandTotal}) from Uday Dairy Equipments, Ahmedabad.\n\nNote: Please attach the downloaded PDF before sending.`
  )}`;

  return (
    <div className="space-y-4">
      {msg && (
        <div className="p-3 rounded-lg bg-[#166B51]/10 border border-[#166B51] text-sm text-[#166B51]">
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {quotation.status === "DRAFT" && (
          <Link
            href={`/admin/quotations/${quotation.id}/edit`}
            className="h-10 px-4 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            Edit Draft
          </Link>
        )}

        <a
          href={`/api/v1/admin/quotations/${quotation.id}/pdf`}
          className="h-10 px-4 rounded-lg bg-[#153548] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          Download PDF
        </a>

        <Link
          href={`/admin/quotations/${quotation.id}/preview`}
          className="h-10 px-4 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Printer className="w-4 h-4" />
          Preview
        </Link>

        <Link
          href={`/admin/quotations/${quotation.id}/history`}
          className="h-10 px-4 rounded-lg border border-[#788C91] text-[#172B36] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          Revision History
        </Link>

        {quotation.customerId && (
          <button
            type="button"
            onClick={() => setFollowUpOpen(true)}
            className="h-10 px-4 rounded-lg border border-[#16745B] text-[#16745B] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <CalendarPlus className="w-4 h-4" />
            Schedule Follow-up
          </button>
        )}

        {isOwner && quotation.status === "DRAFT" && (
          <button
            type="button"
            disabled={busy}
            onClick={handleApprove}
            className="h-10 px-4 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Approve Quotation
          </button>
        )}

        {(quotation.status === "APPROVED" || quotation.status === "SENT") && (
          <>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-lg border border-[#16745B] text-[#16745B] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4" />
              Open WhatsApp Draft
            </a>
            <a
              href={mailUrl}
              className="h-10 px-4 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Mail className="w-4 h-4" />
              Open Email Draft
            </a>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleShare("whatsapp")}
              className="h-10 px-4 rounded-lg bg-[#153548] text-white text-xs font-semibold"
            >
              Confirm Sent (WhatsApp)
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleShare("email")}
              className="h-10 px-4 rounded-lg bg-[#153548] text-white text-xs font-semibold"
            >
              Confirm Sent (Email)
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleRevise}
              className="h-10 px-4 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold"
            >
              Revise Quotation
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleDecision("ACCEPTED")}
              className="h-10 px-4 rounded-lg bg-[#166B51] text-white text-xs font-semibold"
            >
              Mark Accepted
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleDecision("REJECTED")}
              className="h-10 px-4 rounded-lg border border-[#A82D35] text-[#A82D35] text-xs font-semibold"
            >
              Mark Rejected
            </button>
          </>
        )}
      </div>

      {quotation.customerId && (
        <FollowUpFormModal
          open={followUpOpen}
          onClose={() => setFollowUpOpen(false)}
          onSaved={() => {
            setMsg("Follow-up scheduled.");
            router.refresh();
          }}
          customers={[
            {
              id: quotation.customerId,
              name: quotation.customerName,
              normalizedPhone: quotation.customerPhone,
            },
          ]}
          staffUsers={[]}
          isOwner={isOwner}
          initialData={{
            customerId: quotation.customerId,
            quotationId: quotation.id,
            title: `Follow up on ${quotation.reference}`,
          }}
        />
      )}
    </div>
  );
}
