"use client";

import { useState } from "react";
import { X, Loader2, Plus, Trash2 } from "lucide-react";
import { StaffOption } from "./CustomerFormModal";

export interface ProductOption {
  id: string;
  nameEn: string;
  sku: string | null;
}

export interface CustomerOption {
  id: string;
  name: string;
  normalizedPhone: string;
  district: string | null;
}

interface ItemRow {
  productId: string;
  quantity: number;
  freeText: string;
}

export function OfflineEnquiryModal({
  open,
  onClose,
  onCreated,
  isOwner,
  staffUsers,
  products,
  customers,
  preselectedCustomerId,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  isOwner: boolean;
  staffUsers: StaffOption[];
  products: ProductOption[];
  customers: CustomerOption[];
  preselectedCustomerId?: string;
}) {
  const [customerMode, setCustomerMode] = useState<"existing" | "new">(
    preselectedCustomerId || customers.length > 0 ? "existing" : "new"
  );
  const [existingCustomerId, setExistingCustomerId] = useState(
    preselectedCustomerId || ""
  );
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerDistrict, setCustomerDistrict] = useState("");
  const [businessName, setBusinessName] = useState("");

  const [source, setSource] = useState("phone");
  const [type, setType] = useState("RETAIL");
  const [priority, setPriority] = useState("MEDIUM");
  const [assignedToId, setAssignedToId] = useState("");
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");
  const [requirement, setRequirement] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ItemRow[]>([
    { productId: "", quantity: 1, freeText: "" },
  ]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (customerMode === "existing" && !existingCustomerId) {
      setError("Please select an existing customer.");
      return;
    }
    if (customerMode === "new" && (!customerName.trim() || !customerPhone.trim())) {
      setError("Customer name and mobile number are required.");
      return;
    }

    const validItems = items
      .filter((i) => i.productId)
      .map((i) => ({
        productId: i.productId,
        quantity: Math.max(1, i.quantity),
        freeText: i.freeText.trim(),
      }));

    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(customerMode === "existing"
            ? { existingCustomerId }
            : {
                customerName,
                customerPhone,
                customerEmail,
                customerDistrict,
                businessName,
              }),
          source,
          type,
          priority,
          ...(isOwner && assignedToId ? { assignedToId } : {}),
          nextFollowUpAt,
          requirement,
          notes,
          items: validItems,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to create offline enquiry.");
      } else {
        onCreated();
        onClose();
      }
    } catch {
      setError("Network error while creating offline enquiry.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-[#DCE4E2] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCE4E2]">
          <h2 className="text-lg font-bold text-[#153548]">Create Offline Enquiry</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-[#52646C] hover:bg-[#F6F7F4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          {error && (
            <div className="p-3 rounded-lg bg-[#A82D35]/10 border border-[#A82D35] text-[#A82D35] text-xs font-medium">
              {error}
            </div>
          )}

          {!preselectedCustomerId && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCustomerMode("existing")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  customerMode === "existing"
                    ? "bg-[#153548] text-white border-[#153548]"
                    : "bg-white text-[#153548] border-[#DCE4E2]"
                }`}
              >
                Existing Customer
              </button>
              <button
                type="button"
                onClick={() => setCustomerMode("new")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  customerMode === "new"
                    ? "bg-[#153548] text-white border-[#153548]"
                    : "bg-white text-[#153548] border-[#DCE4E2]"
                }`}
              >
                New Customer
              </button>
            </div>
          )}

          {customerMode === "existing" ? (
            <div>
              <label htmlFor="off-cust" className="block text-xs font-medium text-[#52646C] mb-1">
                Select Customer *
              </label>
              <select
                id="off-cust"
                value={existingCustomerId}
                disabled={Boolean(preselectedCustomerId)}
                onChange={(e) => setExistingCustomerId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white disabled:bg-[#F6F7F4]"
              >
                <option value="">-- Choose customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.normalizedPhone})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="off-cname" className="block text-xs font-medium text-[#52646C] mb-1">
                  Customer Name *
                </label>
                <input
                  id="off-cname"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
                />
              </div>
              <div>
                <label htmlFor="off-cphone" className="block text-xs font-medium text-[#52646C] mb-1">
                  Mobile Number *
                </label>
                <input
                  id="off-cphone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
                />
              </div>
              <div>
                <label htmlFor="off-cemail" className="block text-xs font-medium text-[#52646C] mb-1">
                  Email (optional)
                </label>
                <input
                  id="off-cemail"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
                />
              </div>
              <div>
                <label htmlFor="off-cdist" className="block text-xs font-medium text-[#52646C] mb-1">
                  City / District
                </label>
                <input
                  id="off-cdist"
                  type="text"
                  value={customerDistrict}
                  onChange={(e) => setCustomerDistrict(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="off-source" className="block text-xs font-medium text-[#52646C] mb-1">
                Lead Source *
              </label>
              <select
                id="off-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="indiamart">IndiaMART</option>
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="walk_in">Walk-in</option>
                <option value="referral">Referral</option>
                <option value="existing_customer">Existing Customer</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="off-type" className="block text-xs font-medium text-[#52646C] mb-1">
                Enquiry Type *
              </label>
              <select
                id="off-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="RETAIL">Retail</option>
                <option value="WHOLESALE">Wholesale</option>
                <option value="SERVICE">Service</option>
                <option value="GENERAL">General</option>
              </select>
            </div>
            <div>
              <label htmlFor="off-priority" className="block text-xs font-medium text-[#52646C] mb-1">
                Priority
              </label>
              <select
                id="off-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          {/* Products & Quantities */}
          <div className="space-y-2 rounded-lg border border-[#DCE4E2] bg-[#F8FAFC] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#153548]">
                Products &amp; Quantities
              </span>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [...prev, { productId: "", quantity: 1, freeText: "" }])
                }
                className="text-xs font-semibold text-[#16745B] inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Product
              </button>
            </div>
            {items.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <select
                  aria-label={`Product ${idx + 1}`}
                  value={row.productId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setItems((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, productId: val } : r))
                    );
                  }}
                  className="col-span-6 h-10 px-2 rounded-lg border border-[#788C91] bg-white text-xs"
                >
                  <option value="">-- Select product --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nameEn} {p.sku ? `(${p.sku})` : ""}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  aria-label={`Quantity ${idx + 1}`}
                  value={row.quantity}
                  onChange={(e) => {
                    const qty = Math.max(1, parseInt(e.target.value, 10) || 1);
                    setItems((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, quantity: qty } : r))
                    );
                  }}
                  className="col-span-2 h-10 px-2 rounded-lg border border-[#788C91] text-xs"
                />
                <input
                  type="text"
                  placeholder="Model/note"
                  value={row.freeText}
                  onChange={(e) => {
                    const ft = e.target.value;
                    setItems((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, freeText: ft } : r))
                    );
                  }}
                  className="col-span-3 h-10 px-2 rounded-lg border border-[#788C91] text-xs"
                />
                <div className="col-span-1 flex justify-end">
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[#A82D35] p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {isOwner && (
              <div>
                <label htmlFor="off-staff" className="block text-xs font-medium text-[#52646C] mb-1">
                  Assign Staff
                </label>
                <select
                  id="off-staff"
                  value={assignedToId}
                  onChange={(e) => setAssignedToId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
                >
                  <option value="">Assign to me</option>
                  {staffUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label htmlFor="off-followup" className="block text-xs font-medium text-[#52646C] mb-1">
                Next Follow-up Date
              </label>
              <input
                id="off-followup"
                type="date"
                value={nextFollowUpAt}
                onChange={(e) => setNextFollowUpAt(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="off-req" className="block text-xs font-medium text-[#52646C] mb-1">
              Customer Requirements *
            </label>
            <textarea
              id="off-req"
              rows={2}
              required
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#788C91]"
            />
          </div>

          <div>
            <label htmlFor="off-notes" className="block text-xs font-medium text-[#52646C] mb-1">
              Internal Notes
            </label>
            <input
              id="off-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#DCE4E2]">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-[#788C91] text-[#172B36] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Create Enquiry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
