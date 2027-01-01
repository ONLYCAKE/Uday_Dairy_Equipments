"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";

export interface FollowUpCustomerOption {
  id: string;
  name: string;
  normalizedPhone: string;
}

export interface FollowUpStaffOption {
  id: string;
  name: string;
  role: string;
}

export interface FollowUpFormInitial {
  id?: string;
  customerId?: string;
  enquiryId?: string | null;
  quotationId?: string | null;
  title?: string;
  description?: string | null;
  dueAt?: string;
  priority?: string;
  contactMethod?: string;
  assignedToId?: string | null;
}

export function FollowUpFormModal({
  open,
  onClose,
  onSaved,
  customers,
  staffUsers,
  isOwner,
  initialData,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  customers: FollowUpCustomerOption[];
  staffUsers: FollowUpStaffOption[];
  isOwner: boolean;
  initialData?: FollowUpFormInitial | null;
}) {
  const isEdit = Boolean(initialData?.id);
  const [customerId, setCustomerId] = useState(
    initialData?.customerId || customers[0]?.id || ""
  );
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [dueDate, setDueDate] = useState(
    initialData?.dueAt
      ? new Date(initialData.dueAt).toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        })
      : new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
  );
  const [dueTime, setDueTime] = useState("11:00");
  const [priority, setPriority] = useState(initialData?.priority || "MEDIUM");
  const [contactMethod, setContactMethod] = useState(
    initialData?.contactMethod || "phone"
  );
  const [assignedToId, setAssignedToId] = useState(
    initialData?.assignedToId || ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const dueAtIso = new Date(`${dueDate}T${dueTime}:00+05:30`).toISOString();
      const res = await fetch("/api/v1/admin/follow-ups", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit
            ? {
                id: initialData!.id,
                action: "EDIT",
                title,
                description,
                priority,
                contactMethod,
                dueAt: dueAtIso,
                ...(isOwner ? { assignedToId: assignedToId || null } : {}),
              }
            : {
                customerId,
                enquiryId: initialData?.enquiryId || null,
                quotationId: initialData?.quotationId || null,
                title,
                description,
                dueAt: dueAtIso,
                priority,
                contactMethod,
                ...(isOwner && assignedToId ? { assignedToId } : {}),
              }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to save follow-up.");
      } else {
        onSaved();
        onClose();
      }
    } catch {
      setError("Network error while saving follow-up.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl border border-[#DCE4E2] w-full max-w-lg shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCE4E2]">
          <h2 className="text-lg font-bold text-[#153548]">
            {isEdit ? "Edit Follow-up" : "Schedule Follow-up"}
          </h2>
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

          {!isEdit && (
            <div>
              <label htmlFor="fu-cust" className="block text-xs font-medium text-[#52646C] mb-1">
                Customer *
              </label>
              <select
                id="fu-cust"
                value={customerId}
                disabled={Boolean(initialData?.customerId)}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white disabled:bg-[#F6F7F4]"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.normalizedPhone})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="fu-title" className="block text-xs font-medium text-[#52646C] mb-1">
              Follow-up Reason / Title *
            </label>
            <input
              id="fu-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Confirm quotation delivery & pricing"
              className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fu-date" className="block text-xs font-medium text-[#52646C] mb-1">
                Date (IST) *
              </label>
              <input
                id="fu-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>
            <div>
              <label htmlFor="fu-time" className="block text-xs font-medium text-[#52646C] mb-1">
                Time (IST) *
              </label>
              <input
                id="fu-time"
                type="time"
                required
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fu-priority" className="block text-xs font-medium text-[#52646C] mb-1">
                Priority
              </label>
              <select
                id="fu-priority"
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
            <div>
              <label htmlFor="fu-channel" className="block text-xs font-medium text-[#52646C] mb-1">
                Channel
              </label>
              <select
                id="fu-channel"
                value={contactMethod}
                onChange={(e) => setContactMethod(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="visit">Visit</option>
              </select>
            </div>
          </div>

          {isOwner && (
            <div>
              <label htmlFor="fu-staff" className="block text-xs font-medium text-[#52646C] mb-1">
                Assign Staff
              </label>
              <select
                id="fu-staff"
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
            <label htmlFor="fu-desc" className="block text-xs font-medium text-[#52646C] mb-1">
              Notes
            </label>
            <textarea
              id="fu-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#788C91]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#DCE4E2]">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-[#788C91] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isEdit ? "Save Changes" : "Schedule Follow-up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
