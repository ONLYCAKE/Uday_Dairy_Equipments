"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Phone,
  MessageSquare,
  Mail,
  Edit2,
  Plus,
  FileText,
  CalendarPlus,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { CustomerFormModal, CustomerFormValues, StaffOption } from "./CustomerFormModal";
import { OfflineEnquiryModal, ProductOption } from "./OfflineEnquiryModal";
import { computeProfileCompleteness } from "@/lib/customers/completeness";

interface CustomerDetailProps {
  customer: CustomerFormValues & {
    id: string;
    normalizedPhone: string;
    assignedTo: { id: string; name: string } | null;
    enquiries: Array<{
      id: string;
      reference: string;
      type: string;
      status: string;
      source: string;
      createdAt: string;
      product: { nameEn: string } | null;
      items: Array<{ id: string; quantity: number | null; product: { nameEn: string } | null }>;
      serviceRequest: { machineType: string | null; brandModel: string | null; issueText: string } | null;
    }>;
    quotations: Array<{
      id: string;
      reference: string;
      status: string;
      grandTotal: string;
      createdAt: string;
    }>;
    followUps: Array<{
      id: string;
      title: string;
      dueAt: string;
      status: string;
    }>;
    equipment?: Array<{
      id: string;
      equipmentName: string;
      category: string;
      brandModel: string | null;
      serialNumber: string | null;
      condition: string | null;
      purchasedFromUday: boolean;
    }>;
    activities: Array<{
      id: string;
      action: string;
      note: string | null;
      createdAt: string;
      actorName: string | null;
    }>;
  };
  isOwner: boolean;
  staffUsers: StaffOption[];
  products: ProductOption[];
}

export function AdminCustomerDetailClient({
  customer,
  isOwner,
  staffUsers,
  products,
}: CustomerDetailProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const [noteText, setNoteText] = useState("");
  const [commChannel, setCommChannel] = useState<"CALL_LOGGED" | "WHATSAPP_LOGGED" | "EMAIL_LOGGED">("CALL_LOGGED");
  const [logging, setLogging] = useState(false);

  const [followUpTitle, setFollowUpTitle] = useState("");
  const [followUpDue, setFollowUpDue] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [equipOpen, setEquipOpen] = useState(false);
  const [equipName, setEquipName] = useState("");
  const [equipCategory, setEquipCategory] = useState("Cream Separator");
  const [equipBrand, setEquipBrand] = useState("");
  const [equipCondition, setEquipCondition] = useState("Good");
  const [savingEquip, setSavingEquip] = useState(false);

  async function handleAddEquipment(e: React.FormEvent) {
    e.preventDefault();
    if (!equipName.trim()) return;
    setSavingEquip(true);
    try {
      const res = await fetch(`/api/v1/admin/customers/${customer.id}/equipment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipmentName: equipName.trim(),
          category: equipCategory,
          brandModel: equipBrand.trim() || null,
          condition: equipCondition,
          purchasedFromUday: true,
        }),
      });
      if (res.ok) {
        setEquipName("");
        setEquipBrand("");
        setEquipOpen(false);
        setFeedback("Equipment added.");
        router.refresh();
      }
    } finally {
      setSavingEquip(false);
    }
  }

  async function handleLogActivity(e: React.FormEvent, action: "CALL_LOGGED" | "WHATSAPP_LOGGED" | "EMAIL_LOGGED" | "NOTE_ADDED") {
    e.preventDefault();
    if (!noteText.trim()) return;
    setLogging(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/admin/customers/${customer.id}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: noteText.trim() }),
      });
      if (res.ok) {
        setNoteText("");
        setFeedback("Activity logged.");
        router.refresh();
      }
    } finally {
      setLogging(false);
    }
  }

  async function handleScheduleFollowUp(e: React.FormEvent) {
    e.preventDefault();
    if (!followUpTitle.trim() || !followUpDue) return;
    setScheduling(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/follow-ups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customer.id,
          title: followUpTitle.trim(),
          dueAt: new Date(followUpDue).toISOString(),
        }),
      });
      if (res.ok) {
        setFollowUpTitle("");
        setFollowUpDue("");
        setFeedback("Follow-up scheduled.");
        router.refresh();
      }
    } finally {
      setScheduling(false);
    }
  }

  const serviceRequests = customer.enquiries.filter((e) => e.serviceRequest);
  const completeness = computeProfileCompleteness(customer);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <Link href="/admin/customers" className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Customers
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 mt-2">
          <div>
            <h1 className="text-2xl font-bold text-[#153548]">{customer.name}</h1>
            <p className="text-sm text-[#52646C]">
              {customer.businessName ? `${customer.businessName} • ` : ""}
              {customer.district || customer.city || "Gujarat"} • {customer.normalizedPhone}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="h-10 px-3 rounded-lg border border-[#DCE4E2] bg-white text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Edit2 className="w-3.5 h-3.5" /> Edit Customer
            </button>
            <button
              type="button"
              onClick={() => setEnquiryOpen(true)}
              className="h-10 px-3 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Create Enquiry
            </button>
            <Link
              href={`/admin/quotations/new?customerId=${customer.id}`}
              className="h-10 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" /> Create Quotation
            </Link>
            <a
              href={`tel:${customer.normalizedPhone}`}
              className="h-10 px-3 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" /> Call
            </a>
            <a
              href={`https://wa.me/${customer.normalizedPhone.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-3 rounded-lg bg-[#25D366] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
            </a>
            {customer.email && (
              <a
                href={`mailto:${customer.email}`}
                className="h-10 px-3 rounded-lg border border-[#788C91] text-[#172B36] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </a>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-[#16745B]/10 border border-[#16745B] text-xs font-medium text-[#16745B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {feedback}
        </div>
      )}

      {/* Profile Completeness */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div>
          <span className="font-bold text-[#153548]">
            Profile Completeness: {completeness.percentage}% ({completeness.completed}/{completeness.total})
          </span>
          {completeness.missing.length > 0 && (
            <p className="text-[#52646C] mt-0.5">
              Missing: {completeness.missing.join(", ")}
            </p>
          )}
        </div>
        <div className="w-36 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
          <div
            className="h-full bg-[#16745B]"
            style={{ width: `${completeness.percentage}%` }}
          />
        </div>
      </div>

      {/* Customer Profile Summary */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <p className="text-[#52646C]">Email</p>
          <p className="font-semibold text-[#153548] mt-0.5">{customer.email || "-"}</p>
        </div>
        <div>
          <p className="text-[#52646C]">Preferred Contact</p>
          <p className="font-semibold text-[#153548] mt-0.5 capitalize">
            {customer.preferredChannel || "phone"} ({customer.preferredLanguage || "en"})
          </p>
        </div>
        <div>
          <p className="text-[#52646C]">Source</p>
          <p className="font-semibold text-[#153548] mt-0.5 capitalize">
            {customer.leadSource?.replace("_", " ") || "-"}
          </p>
        </div>
        <div>
          <p className="text-[#52646C]">Assigned Staff</p>
          <p className="font-semibold text-[#153548] mt-0.5">
            {customer.assignedTo?.name || "Unassigned"}
          </p>
        </div>
        {customer.gstin && (
          <div>
            <p className="text-[#52646C]">GSTIN</p>
            <p className="font-mono font-semibold text-[#153548] mt-0.5">{customer.gstin}</p>
          </div>
        )}
        {customer.address && (
          <div className="col-span-2 sm:col-span-3">
            <p className="text-[#52646C]">Address</p>
            <p className="font-medium text-[#172B36] mt-0.5">{customer.address}</p>
          </div>
        )}
      </div>

      {/* Enquiries & Quotations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#153548]">
            Enquiries ({customer.enquiries.length})
          </h2>
          {customer.enquiries.length === 0 ? (
            <p className="text-xs text-[#52646C]">No enquiries yet.</p>
          ) : (
            <div className="divide-y divide-[#DCE4E2] text-xs">
              {customer.enquiries.map((e) => (
                <div key={e.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/admin/enquiries/${e.id}`}
                      className="font-mono font-semibold text-[#16745B] hover:underline"
                    >
                      {e.reference}
                    </Link>
                    <span className="ml-2 font-semibold text-[#153548]">
                      {e.type} • {e.status}
                    </span>
                    <p className="text-[#52646C] mt-0.5">
                      {e.items.length > 0
                        ? e.items
                            .map((i) => `${i.product?.nameEn || "Item"} (x${i.quantity ?? 1})`)
                            .join(", ")
                        : e.product?.nameEn || "General"}
                    </p>
                  </div>
                  <span className="text-[#52646C]">{e.createdAt.slice(0, 10)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#153548]">
            Quotations ({customer.quotations.length})
          </h2>
          {customer.quotations.length === 0 ? (
            <p className="text-xs text-[#52646C]">No quotations yet.</p>
          ) : (
            <div className="divide-y divide-[#DCE4E2] text-xs">
              {customer.quotations.map((q) => (
                <div key={q.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/admin/quotations/${q.id}`}
                      className="font-mono font-semibold text-[#16745B] hover:underline"
                    >
                      {q.reference}
                    </Link>
                    <span className="ml-2 font-semibold text-[#153548]">{q.status}</span>
                  </div>
                  <span className="font-semibold text-[#153548]">
                    INR {Number(q.grandTotal).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Follow-ups & Service Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#153548]">
            Follow-up Tasks ({customer.followUps.length})
          </h2>
          <form onSubmit={handleScheduleFollowUp} className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Follow-up title..."
              value={followUpTitle}
              onChange={(e) => setFollowUpTitle(e.target.value)}
              className="flex-1 min-w-[140px] h-10 px-3 rounded-lg border border-[#788C91] text-xs"
            />
            <input
              type="date"
              value={followUpDue}
              onChange={(e) => setFollowUpDue(e.target.value)}
              className="h-10 px-2 rounded-lg border border-[#788C91] text-xs"
            />
            <button
              type="submit"
              disabled={scheduling}
              className="h-10 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <CalendarPlus className="w-3.5 h-3.5" /> Schedule
            </button>
          </form>
          {customer.followUps.length > 0 && (
            <div className="divide-y divide-[#DCE4E2] text-xs pt-1">
              {customer.followUps.map((f) => (
                <div key={f.id} className="py-2 flex items-center justify-between">
                  <span className="font-medium text-[#172B36]">{f.title}</span>
                  <span className="text-[#52646C]">
                    {f.dueAt.slice(0, 10)} • {f.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#153548]">
            Service Requests ({serviceRequests.length})
          </h2>
          {serviceRequests.length === 0 ? (
            <p className="text-xs text-[#52646C]">No service requests.</p>
          ) : (
            <div className="divide-y divide-[#DCE4E2] text-xs">
              {serviceRequests.map((s) => (
                <div key={s.id} className="py-2">
                  <p className="font-semibold text-[#153548]">
                    {s.reference} • {s.serviceRequest?.machineType || "Equipment"}
                  </p>
                  <p className="text-[#52646C] mt-0.5">{s.serviceRequest?.issueText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Customer Equipment Registry */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#153548]">
            Customer Equipment ({customer.equipment?.length || 0})
          </h2>
          <button
            type="button"
            onClick={() => setEquipOpen((v) => !v)}
            className="h-8 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Equipment
          </button>
        </div>

        {equipOpen && (
          <form onSubmit={handleAddEquipment} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE4E2] grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input
              type="text"
              required
              placeholder="Equipment name *"
              value={equipName}
              onChange={(e) => setEquipName(e.target.value)}
              className="h-10 px-2.5 rounded border border-[#788C91]"
            />
            <input
              type="text"
              required
              placeholder="Category *"
              value={equipCategory}
              onChange={(e) => setEquipCategory(e.target.value)}
              className="h-10 px-2.5 rounded border border-[#788C91]"
            />
            <input
              type="text"
              placeholder="Brand / Model"
              value={equipBrand}
              onChange={(e) => setEquipBrand(e.target.value)}
              className="h-10 px-2.5 rounded border border-[#788C91]"
            />
            <button
              type="submit"
              disabled={savingEquip}
              className="h-10 px-3 rounded bg-[#16745B] text-white font-semibold"
            >
              {savingEquip ? "Saving..." : "Save Equipment"}
            </button>
          </form>
        )}

        {!customer.equipment || customer.equipment.length === 0 ? (
          <p className="text-xs text-[#52646C]">No equipment registered yet.</p>
        ) : (
          <div className="divide-y divide-[#DCE4E2] text-xs">
            {customer.equipment.map((eq) => (
              <div key={eq.id} className="py-2 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-[#153548]">{eq.equipmentName}</span>
                  <span className="ml-2 text-[#52646C]">
                    ({eq.category}{eq.brandModel ? ` • ${eq.brandModel}` : ""})
                  </span>
                </div>
                <span className="text-[#16745B] font-medium">{eq.condition || "Active"}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Communication & Activity Log */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-4">
        <h2 className="text-base font-bold text-[#153548]">
          Communication &amp; Activity History
        </h2>
        <form
          onSubmit={(e) => handleLogActivity(e, commChannel)}
          className="flex flex-wrap gap-2 items-center"
        >
          <select
            aria-label="Communication type"
            value={commChannel}
            onChange={(e) =>
              setCommChannel(
                e.target.value as "CALL_LOGGED" | "WHATSAPP_LOGGED" | "EMAIL_LOGGED"
              )
            }
            className="h-10 px-3 rounded-lg border border-[#788C91] bg-white text-xs"
          >
            <option value="CALL_LOGGED">Phone Call</option>
            <option value="WHATSAPP_LOGGED">WhatsApp</option>
            <option value="EMAIL_LOGGED">Email</option>
          </select>
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Log completed communication or internal note..."
            className="flex-1 min-w-[200px] h-10 px-3 rounded-lg border border-[#788C91] text-xs"
          />
          <button
            type="submit"
            disabled={logging}
            className="h-10 px-3 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            {logging && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Log Communication
          </button>
          <button
            type="button"
            disabled={logging}
            onClick={(e) => handleLogActivity(e, "NOTE_ADDED")}
            className="h-10 px-3 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold"
          >
            Add Note
          </button>
        </form>

        {customer.activities.length === 0 ? (
          <p className="text-xs text-[#52646C]">No logged activities yet.</p>
        ) : (
          <ul className="divide-y divide-[#DCE4E2] text-xs">
            {customer.activities.map((a) => (
              <li key={a.id} className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#153548]">{a.action}</span>
                  {a.actorName && (
                    <span className="text-[#52646C]"> by {a.actorName}</span>
                  )}
                  {a.note && <p className="text-[#172B36] mt-0.5">{a.note}</p>}
                </div>
                <span className="text-[#52646C] shrink-0">{a.createdAt.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <CustomerFormModal
        key={customer.id}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={() => router.refresh()}
        initialData={{ ...customer, phone: customer.normalizedPhone }}
        isOwner={isOwner}
        staffUsers={staffUsers}
      />

      <OfflineEnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        onCreated={() => router.refresh()}
        isOwner={isOwner}
        staffUsers={staffUsers}
        products={products}
        customers={[
          {
            id: customer.id,
            name: customer.name,
            normalizedPhone: customer.normalizedPhone,
            district: customer.district || null,
          },
        ]}
        preselectedCustomerId={customer.id}
      />
    </div>
  );
}
