"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function AdminSaleForm({
  customers,
  products,
  isOwner,
}: {
  customers: Array<{ id: string; name: string; normalizedPhone: string }>;
  products: Array<{ id: string; nameEn: string }>;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [channel, setChannel] = useState<"RETAIL" | "WHOLESALE" | "SERVICE">("RETAIL");
  const [externalInvoice, setExternalInvoice] = useState("");
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [purchaseCost, setPurchaseCost] = useState("");
  const [gstRate, setGstRate] = useState(18);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const prod = products.find((p) => p.id === productId);
    try {
      const res = await fetch("/api/v1/admin/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          channel,
          externalInvoice: externalInvoice || null,
          items: [
            {
              productId: productId || null,
              nameEn: prod?.nameEn || "Dairy Equipment",
              quantity,
              unitPrice,
              ...(isOwner && purchaseCost ? { purchaseCost: Number(purchaseCost) } : {}),
              gstRate,
            },
          ],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to record sale.");
      } else {
        router.push(`/admin/sales/${json.data.id}`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4 max-w-2xl text-sm">
      {error && (
        <div className="p-3 rounded-lg bg-[#A82D35]/10 border border-[#A82D35] text-xs text-[#A82D35]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Customer *</label>
          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.normalizedPhone})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Channel</label>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as "RETAIL" | "WHOLESALE" | "SERVICE")}
            className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
          >
            <option value="RETAIL">Retail</option>
            <option value="WHOLESALE">Wholesale</option>
            <option value="SERVICE">Service</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Product *</label>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">External Invoice Ref</label>
          <input
            type="text"
            value={externalInvoice}
            onChange={(e) => setExternalInvoice(e.target.value)}
            placeholder="e.g. INV-2026-041"
            className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Quantity *</label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Unit Selling Price (INR) *</label>
          <input
            type="number"
            min={0}
            value={unitPrice}
            onChange={(e) => setUnitPrice(Number(e.target.value))}
            className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">GST %</label>
          <input
            type="number"
            min={0}
            max={28}
            value={gstRate}
            onChange={(e) => setGstRate(Number(e.target.value))}
            className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
          />
        </div>

        {isOwner && (
          <div>
            <label className="block text-xs font-medium text-[#52646C] mb-1">Purchase Cost (OWNER only)</label>
            <input
              type="number"
              min={0}
              value={purchaseCost}
              onChange={(e) => setPurchaseCost(e.target.value)}
              placeholder="Optional"
              className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="h-10 px-5 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
      >
        {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        Record Confirmed Sale
      </button>
    </form>
  );
}
