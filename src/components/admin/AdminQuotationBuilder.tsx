"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2 } from "lucide-react";

interface CustomerOption {
  id: string;
  name: string;
  normalizedPhone: string;
  businessName: string | null;
}

interface ProductOption {
  id: string;
  sku: string | null;
  nameEn: string;
  model: string | null;
}

interface LineRow {
  productId: string;
  sku: string;
  nameEn: string;
  model: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountAmount: number;
  gstRate: number;
}

export function AdminQuotationBuilder({
  customers,
  products,
  initialCustomerId = "",
  initialEnquiryId = "",
  initialItems = [],
  quotationId,
  initialTaxMode = "UNCONFIRMED",
  initialFreightCharges = 0,
  initialPaymentTerms = "",
  initialDeliveryTerms = "",
  initialWarrantyTerms = "",
}: {
  customers: CustomerOption[];
  products: ProductOption[];
  initialCustomerId?: string;
  initialEnquiryId?: string;
  initialItems?: LineRow[];
  quotationId?: string;
  initialTaxMode?: "CGST_SGST" | "IGST" | "UNCONFIRMED";
  initialFreightCharges?: number;
  initialPaymentTerms?: string;
  initialDeliveryTerms?: string;
  initialWarrantyTerms?: string;
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(initialCustomerId || customers[0]?.id || "");
  const [taxMode, setTaxMode] = useState<"CGST_SGST" | "IGST" | "UNCONFIRMED">(initialTaxMode);
  const [freightCharges, setFreightCharges] = useState(initialFreightCharges);
  const [paymentTerms, setPaymentTerms] = useState(initialPaymentTerms);
  const [deliveryTerms, setDeliveryTerms] = useState(initialDeliveryTerms);
  const [warrantyTerms, setWarrantyTerms] = useState(initialWarrantyTerms);
  const [items, setItems] = useState<LineRow[]>(
    initialItems.length > 0
      ? initialItems
      : [
          {
            productId: products[0]?.id || "",
            sku: products[0]?.sku || "",
            nameEn: products[0]?.nameEn || "",
            model: products[0]?.model || "",
            quantity: 1,
            unit: "nos",
            unitPrice: 0,
            discountAmount: 0,
            gstRate: 0,
          },
        ]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addRow() {
    setItems((prev) => [
      ...prev,
      {
        productId: "",
        sku: "",
        nameEn: "",
        model: "",
        quantity: 1,
        unit: "nos",
        unitPrice: 0,
        discountAmount: 0,
        gstRate: 0,
      },
    ]);
  }

  function removeRow(idx: number) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateRow(idx: number, patch: Partial<LineRow>) {
    setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  const previewTotal =
    items.reduce((sum, r) => {
      const gross = r.quantity * r.unitPrice;
      const taxable = Math.max(0, gross - r.discountAmount);
      const tax = (taxable * r.gstRate) / 100;
      return sum + taxable + tax;
    }, 0) + freightCharges;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const url = quotationId
        ? `/api/v1/admin/quotations/${quotationId}`
        : "/api/v1/admin/quotations";
      const method = quotationId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          enquiryId: initialEnquiryId || undefined,
          taxMode,
          freightCharges,
          paymentTerms: paymentTerms || undefined,
          deliveryTerms: deliveryTerms || undefined,
          warrantyTerms: warrantyTerms || undefined,
          items,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to save quotation");
        return;
      }
      router.push(`/admin/quotations/${quotationId || json.data.id}`);
      router.refresh();
    } catch {
      setError("Network error while creating quotation.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl">
      {error && (
        <div role="alert" className="p-3 rounded-lg bg-[#A82D35]/10 border border-[#A82D35] text-sm text-[#A82D35]">
          {error}
        </div>
      )}

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Customer *</label>
          <select
            required
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full h-11 px-3 rounded-lg border border-[#788C91] text-sm bg-white"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.normalizedPhone})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Tax Mode</label>
          <select
            value={taxMode}
            onChange={(e) => setTaxMode(e.target.value as "CGST_SGST" | "IGST" | "UNCONFIRMED")}
            className="w-full h-11 px-3 rounded-lg border border-[#788C91] text-sm bg-white"
          >
            <option value="CGST_SGST">CGST + SGST (Gujarat)</option>
            <option value="IGST">IGST (Inter-state)</option>
            <option value="UNCONFIRMED">Unconfirmed (Draft only)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Freight (INR)</label>
          <input
            type="number"
            min={0}
            value={freightCharges}
            onChange={(e) => setFreightCharges(Number(e.target.value) || 0)}
            className="w-full h-11 px-3 rounded-lg border border-[#788C91] text-sm"
          />
        </div>
      </div>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#153548]">Line Items</h2>
          <button
            type="button"
            onClick={addRow}
            className="h-9 px-3 rounded-lg border border-[#16745B] text-[#16745B] text-xs font-semibold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </div>

        <div className="space-y-3">
          {items.map((row, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end border-b border-[#DCE4E2] pb-3">
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-[#52646C] mb-1">Product / Item *</label>
                <select
                  value={row.productId}
                  onChange={(e) => {
                    const p = products.find((pr) => pr.id === e.target.value);
                    if (p) {
                      updateRow(idx, {
                        productId: p.id,
                        sku: p.sku || "",
                        nameEn: p.nameEn,
                        model: p.model || "",
                      });
                    } else {
                      updateRow(idx, { productId: "", sku: "" });
                    }
                  }}
                  className="w-full h-10 px-2 rounded border border-[#788C91] text-xs bg-white"
                >
                  <option value="">Custom Item</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nameEn}
                    </option>
                  ))}
                </select>
                {!row.productId && (
                  <input
                    type="text"
                    required
                    placeholder="Custom item name"
                    value={row.nameEn}
                    onChange={(e) => updateRow(idx, { nameEn: e.target.value })}
                    className="mt-1 w-full h-9 px-2 rounded border border-[#788C91] text-xs"
                  />
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#52646C] mb-1">Qty</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={row.quantity}
                  onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) || 1 })}
                  className="w-full h-10 px-2 rounded border border-[#788C91] text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#52646C] mb-1">Rate (&#8377;)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={row.unitPrice}
                  onChange={(e) => updateRow(idx, { unitPrice: Number(e.target.value) || 0 })}
                  className="w-full h-10 px-2 rounded border border-[#788C91] text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#52646C] mb-1">Disc (&#8377;)</label>
                <input
                  type="number"
                  min={0}
                  value={row.discountAmount}
                  onChange={(e) => updateRow(idx, { discountAmount: Number(e.target.value) || 0 })}
                  className="w-full h-10 px-2 rounded border border-[#788C91] text-xs"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-[11px] text-[#52646C] mb-1">GST%</label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  value={row.gstRate}
                  onChange={(e) => updateRow(idx, { gstRate: Number(e.target.value) || 0 })}
                  className="w-full h-10 px-2 rounded border border-[#788C91] text-xs"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  aria-label="Remove item"
                  className="h-10 w-10 rounded border border-[#DCE4E2] text-[#A82D35] inline-flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-right text-sm font-bold text-[#153548]">
          Estimated Total: &#8377;{previewTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </div>
      </div>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Payment Terms</label>
          <input
            type="text"
            value={paymentTerms}
            onChange={(e) => setPaymentTerms(e.target.value)}
            placeholder="e.g. 50% advance, balance before dispatch"
            className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Delivery Terms</label>
          <input
            type="text"
            value={deliveryTerms}
            onChange={(e) => setDeliveryTerms(e.target.value)}
            placeholder="e.g. Ex-Ahmedabad, 7-10 days"
            className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Warranty Terms</label>
          <input
            type="text"
            value={warrantyTerms}
            onChange={(e) => setWarrantyTerms(e.target.value)}
            placeholder="e.g. As per manufacturer terms"
            className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-xs"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm inline-flex items-center gap-2"
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {saving ? "Saving Draft..." : "Save Draft Quotation"}
      </button>
    </form>
  );
}
