"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Phone, MessageSquare, Mail, CalendarPlus, Loader2, CheckCircle2 } from "lucide-react";
import { FollowUpFormModal } from "./FollowUpFormModal";

const SERVICE_STATUSES = [
  "RECEIVED",
  "ASSESSED",
  "IN_PROGRESS",
  "REFERRED",
  "RESOLVED",
  "CLOSED",
];

interface ServiceDetailProps {
  service: {
    id: string;
    reference: string;
    status: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string | null;
    assignedToId: string | null;
    machineType: string | null;
    brandModel: string | null;
    issueText: string;
    priority: string;
    equipmentId: string | null;
    scheduledAt: string | null;
    diagnosis: string | null;
    workPerformed: string | null;
    sparePartsNotes: string | null;
    estimatedCost: string | null;
    finalCharge: string | null;
    resolution: string | null;
    activities: Array<{
      id: string;
      action: string;
      note: string | null;
      createdAt: string;
      actorName: string | null;
    }>;
  };
  equipmentList: Array<{ id: string; equipmentName: string; brandModel: string | null }>;
  staffUsers: Array<{ id: string; name: string; role: string }>;
  isOwner: boolean;
}

export function AdminServiceDetailClient({
  service,
  equipmentList,
  staffUsers,
  isOwner,
}: ServiceDetailProps) {
  const router = useRouter();
  const [status, setStatus] = useState(service.status);
  const [priority, setPriority] = useState(service.priority || "MEDIUM");
  const [assignedToId, setAssignedToId] = useState(service.assignedToId || "");
  const [equipmentId, setEquipmentId] = useState(service.equipmentId || "");
  const [scheduledDate, setScheduledDate] = useState(
    service.scheduledAt ? service.scheduledAt.slice(0, 10) : ""
  );
  const [diagnosis, setDiagnosis] = useState(service.diagnosis || "");
  const [workPerformed, setWorkPerformed] = useState(service.workPerformed || "");
  const [sparePartsNotes, setSparePartsNotes] = useState(service.sparePartsNotes || "");
  const [estimatedCost, setEstimatedCost] = useState(service.estimatedCost || "");
  const [finalCharge, setFinalCharge] = useState(service.finalCharge || "");
  const [resolution, setResolution] = useState(service.resolution || "");

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [followUpOpen, setFollowUpOpen] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/service-requests/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          ...(isOwner ? { assignedToId: assignedToId || null } : {}),
          equipmentId: equipmentId || null,
          scheduledAt: scheduledDate ? new Date(`${scheduledDate}T10:00:00+05:30`).toISOString() : null,
          diagnosis,
          workPerformed,
          sparePartsNotes,
          estimatedCost: estimatedCost ? Number(estimatedCost) : null,
          finalCharge: finalCharge ? Number(finalCharge) : null,
          resolution,
        }),
      });
      if (res.ok) {
        setMsg("Service request updated.");
        router.refresh();
      } else {
        const j = await res.json();
        setMsg(j?.error?.message || "Failed to update service request.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <Link href="/admin/service-requests" className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Service Requests
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4 mt-2">
          <div>
            <h1 className="text-2xl font-bold text-[#153548]">
              {service.reference} — {service.status}
            </h1>
            <p className="text-sm text-[#52646C]">
              Customer:{" "}
              <Link
                href={`/admin/customers/${service.customerId}`}
                className="font-semibold text-[#16745B] hover:underline"
              >
                {service.customerName}
              </Link>{" "}
              ({service.customerPhone}) • {service.machineType || "Equipment"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFollowUpOpen(true)}
              className="h-9 px-3 rounded-lg border border-[#16745B] text-[#16745B] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CalendarPlus className="w-3.5 h-3.5" /> Schedule Follow-up
            </button>
            <a
              href={`tel:${service.customerPhone}`}
              className="h-9 px-3 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" /> Call
            </a>
            <a
              href={`https://wa.me/${service.customerPhone.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3 rounded-lg bg-[#25D366] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
            </a>
            {service.customerEmail && (
              <a
                href={`mailto:${service.customerEmail}`}
                className="h-9 px-3 rounded-lg border border-[#788C91] text-[#172B36] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </a>
            )}
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#16745B]/10 border border-[#16745B] text-xs font-medium text-[#16745B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {msg}
        </div>
      )}

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-2 text-sm">
        <p className="text-xs font-semibold text-[#52646C]">Reported Issue</p>
        <p className="text-[#172B36] whitespace-pre-line">{service.issueText}</p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4 text-sm">
        <h2 className="text-base font-bold text-[#153548]">Diagnosis, Parts &amp; Resolution</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="srv-status" className="block text-xs font-medium text-[#52646C] mb-1">
              Status
            </label>
            <select
              id="srv-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
            >
              {SERVICE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="srv-priority" className="block text-xs font-medium text-[#52646C] mb-1">
              Priority
            </label>
            <select
              id="srv-priority"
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
            <label htmlFor="srv-date" className="block text-xs font-medium text-[#52646C] mb-1">
              Scheduled Date
            </label>
            <input
              id="srv-date"
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="srv-equip" className="block text-xs font-medium text-[#52646C] mb-1">
              Linked Customer Equipment
            </label>
            <select
              id="srv-equip"
              value={equipmentId}
              onChange={(e) => setEquipmentId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
            >
              <option value="">-- None --</option>
              {equipmentList.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.equipmentName} {eq.brandModel ? `(${eq.brandModel})` : ""}
                </option>
              ))}
            </select>
          </div>

          {isOwner && (
            <div>
              <label htmlFor="srv-staff" className="block text-xs font-medium text-[#52646C] mb-1">
                Assigned Staff
              </label>
              <select
                id="srv-staff"
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="">Unassigned</option>
                {staffUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="srv-diag" className="block text-xs font-medium text-[#52646C] mb-1">
              Diagnosis
            </label>
            <textarea
              id="srv-diag"
              rows={2}
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#788C91]"
            />
          </div>
          <div>
            <label htmlFor="srv-work" className="block text-xs font-medium text-[#52646C] mb-1">
              Work Performed
            </label>
            <textarea
              id="srv-work"
              rows={2}
              value={workPerformed}
              onChange={(e) => setWorkPerformed(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#788C91]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="srv-parts" className="block text-xs font-medium text-[#52646C] mb-1">
            Spare Parts Required
          </label>
          <input
            id="srv-parts"
            type="text"
            value={sparePartsNotes}
            onChange={(e) => setSparePartsNotes(e.target.value)}
            placeholder="e.g. Bowl gasket x2, Bearing 6204"
            className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="srv-est" className="block text-xs font-medium text-[#52646C] mb-1">
              Estimated Cost (INR, Private)
            </label>
            <input
              id="srv-est"
              type="number"
              min={0}
              value={estimatedCost}
              onChange={(e) => setEstimatedCost(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
            />
          </div>
          <div>
            <label htmlFor="srv-final" className="block text-xs font-medium text-[#52646C] mb-1">
              Final Service Charge (INR, Private)
            </label>
            <input
              id="srv-final"
              type="number"
              min={0}
              value={finalCharge}
              onChange={(e) => setFinalCharge(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="srv-res" className="block text-xs font-medium text-[#52646C] mb-1">
            Resolution Notes
          </label>
          <textarea
            id="srv-res"
            rows={2}
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            className="w-full p-3 rounded-lg border border-[#788C91]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-10 px-5 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Save Service Update
        </button>
      </form>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
        <h2 className="text-base font-bold text-[#153548]">Status History</h2>
        <ul className="divide-y divide-[#DCE4E2] text-xs">
          {service.activities.map((a) => (
            <li key={a.id} className="py-2 flex items-center justify-between">
              <div>
                <span className="font-semibold text-[#153548]">{a.action}</span>
                {a.actorName && <span className="text-[#52646C]"> by {a.actorName}</span>}
                {a.note && <p className="text-[#172B36] mt-0.5">{a.note}</p>}
              </div>
              <span className="text-[#52646C]">{a.createdAt.slice(0, 10)}</span>
            </li>
          ))}
        </ul>
      </div>

      <FollowUpFormModal
        open={followUpOpen}
        onClose={() => setFollowUpOpen(false)}
        onSaved={() => {
          setMsg("Follow-up scheduled.");
          router.refresh();
        }}
        customers={[
          {
            id: service.customerId,
            name: service.customerName,
            normalizedPhone: service.customerPhone,
          },
        ]}
        staffUsers={staffUsers}
        isOwner={isOwner}
        initialData={{
          customerId: service.customerId,
          enquiryId: service.id,
          title: `Service follow-up: ${service.reference}`,
        }}
      />
    </div>
  );
}
