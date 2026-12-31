"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2 } from "lucide-react";

export function AdminSaleDetailClient({
  saleId,
  status,
  grandTotal,
  paidTotal,
}: {
  saleId: string;
  status: string;
  grandTotal: string;
  paidTotal: string;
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
          className="h-9 px-3 rounded-lg border border-[#A82D35] text-[#A82D35] text-xs font-semibold"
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
            className="h-9 px-3 rounded-lg border border-[#788C91] text-xs"
          />
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#788C91] bg-white text-xs"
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
            className="h-9 px-3 rounded-lg border border-[#788C91] text-xs"
          />
          <button
            type="submit"
            disabled={busy}
            className="h-9 px-4 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Record Payment
          </button>
        </form>
      )}
    </div>
  );
}
