"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2 } from "lucide-react";

export function AdminSaleDetailClient({
  saleId,
  status,
  grandTotal,
  paidTotal,
  payments = [],
}: {
  saleId: string;
  status: string;
  grandTotal: string;
  paidTotal: string;
  payments?: Array<{
    id: string;
    amount: string;
    method: string;
    reference: string | null;
    notes: string | null;
  }>;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const outstanding = Math.max(0, Number(grandTotal) - Number(paidTotal));

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!amount) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/sales/${saleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADD_PAYMENT",
          amount: Number(amount),
          method,
          reference: reference || null,
        }),
      });
      if (res.ok) {
        setAmount("");
        setReference("");
        setMsg("Payment recorded.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    const reason = window.prompt("Enter cancellation reason (required):");
    if (!reason || reason.trim().length < 2) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/admin/sales/${saleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CANCEL",
          cancellationReason: reason.trim(),
        }),
      });
      if (res.ok) {
        setMsg("Sale cancelled.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleReverse(paymentId: string) {
    const reason = window.prompt("Enter reason for reversing this payment (required):");
    if (!reason || reason.trim().length < 2) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/sales/${saleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REVERSE_PAYMENT",
          paymentId,
          cancellationReason: reason.trim(),
        }),
      });
      const j = await res.json();
      if (res.ok) {
        setMsg("Payment reversed.");
        router.refresh();
      } else {
        setMsg(j?.error?.message || "Failed to reverse payment.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (status === "CANCELLED") return null;

  return (
    <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-4 text-sm">
      {msg && (
        <div className="p-2.5 rounded-lg bg-[#16745B]/10 border border-[#16745B] text-xs text-[#16745B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {msg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#153548]">
          Outstanding Balance: &#8377;{outstanding.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={handleCancel}
          className="h-10 px-3 rounded-lg border border-[#A82D35] text-[#A82D35] text-xs font-semibold"
        >
          Cancel Sale
        </button>
      </div>

      {outstanding > 0 && (
        <form onSubmit={handlePayment} className="flex flex-wrap gap-2 items-center">
          <input
            type="number"
            min={1}
            step="0.01"
            required
            placeholder="Payment amount (INR)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#788C91] text-xs"
          />
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#788C91] bg-white text-xs"
          >
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="NEFT">NEFT / RTGS</option>
            <option value="CHEQUE">Cheque</option>
          </select>
          <input
            type="text"
            placeholder="Ref / UTR (optional)"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#788C91] text-xs"
          />
          <button
            type="submit"
            disabled={busy}
            className="h-10 px-4 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Record Payment
          </button>
        </form>
      )}

      {payments.filter((p) => Number(p.amount) > 0).length > 0 && (
        <div className="pt-2 border-t border-[#DCE4E2] space-y-1.5">
          <p className="text-xs font-semibold text-[#52646C]">Eligible Payments for Reversal</p>
          {payments
            .filter(
              (p) =>
                Number(p.amount) > 0 &&
                !payments.some((r) => (r.notes || "").startsWith(`REVERSAL of ${p.id}:`))
            )
            .map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs">
                <span>
                  {p.method} • ₹{Number(p.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleReverse(p.id)}
                  className="px-2.5 py-1 rounded border border-[#A82D35] text-[#A82D35] font-semibold hover:bg-[#A82D35]/10"
                >
                  Reverse
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
