import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { EnquiryStatus, EnquiryType, UserRole } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const where = actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {};
  const openStatuses: EnquiryStatus[] = [
    "NEW",
    "CONTACTED",
    "QUOTED",
    "FOLLOW_UP",
    "RECEIVED",
    "ASSESSED",
    "IN_PROGRESS",
  ];

  const [total, newCount, quotedCount, wonCount, serviceOpenCount, followUpDueCount] =
    await Promise.all([
      db.enquiry.count({ where }),
      db.enquiry.count({ where: { ...where, status: { in: ["NEW", "RECEIVED"] } } }),
      db.enquiry.count({ where: { ...where, status: "QUOTED" } }),
      db.enquiry.count({ where: { ...where, status: "WON" } }),
      db.enquiry.count({
        where: {
          ...where,
          type: EnquiryType.SERVICE,
          status: { in: ["RECEIVED", "ASSESSED", "IN_PROGRESS"] },
        },
      }),
      db.enquiry.count({
        where: {
          ...where,
          status: { in: openStatuses },
          nextFollowUpAt: { lte: new Date() },
        },
      }),
    ]);

  const cards = [
    { label: "Total Enquiries", value: total },
    { label: "New / Received", value: newCount },
    { label: "Quoted", value: quotedCount },
    { label: "Won", value: wonCount },
    { label: "Service Open", value: serviceOpenCount },
    { label: "Follow-ups Due", value: followUpDueCount },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Dashboard</h1>
          <p className="text-sm text-[#52646C]">
            Live database-driven enquiry &amp; catalogue overview
          </p>
        </div>
        <Link
          href="/admin/enquiries"
          className="h-11 px-5 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center"
        >
          Manage Enquiries
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white border border-[#DCE4E2] rounded-xl p-5"
          >
            <p className="text-xs font-medium text-[#52646C] uppercase tracking-wider">
              {c.label}
            </p>
            <p className="text-3xl font-bold text-[#153548] mt-2">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
