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

  const istStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const startOfToday = new Date(`${istStr}T00:00:00+05:30`);
  const endOfToday = new Date(`${istStr}T23:59:59.999+05:30`);

  const [total, newCount, quotedCount, wonCount, serviceOpenCount, followUpTodayCount, followUpOverdueCount] =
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
      db.followUpTask.count({
        where: {
          ...where,
          status: "PENDING",
          dueAt: { gte: startOfToday, lte: endOfToday },
        },
      }),
      db.followUpTask.count({
        where: {
          ...where,
          status: "PENDING",
          dueAt: { lt: startOfToday },
        },
      }),
    ]);

  const cards = [
    { label: "Total Enquiries", value: total },
    { label: "New / Received", value: newCount },
    { label: "Quoted", value: quotedCount },
    { label: "Won", value: wonCount },
    { label: "Service Open", value: serviceOpenCount },
    { label: "Follow-ups Today", value: followUpTodayCount },
    { label: "Overdue Follow-ups", value: followUpOverdueCount },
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
          className="h-10 px-5 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center"
        >
          Manage Enquiries
        </Link>
      </div>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#153548]">
          Quick Actions / ઝડપી ક્રિયાઓ
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          <Link
            href="/admin/customers"
            className="p-3 rounded-lg border border-[#DCE4E2] hover:border-[#16745B] hover:bg-[#F6F7F4] font-semibold text-[#153548]"
          >
            Add Customer
            <span className="block text-[11px] font-normal text-[#52646C]">ગ્રાહક ઉમેરો</span>
          </Link>
          <Link
            href="/admin/enquiries"
            className="p-3 rounded-lg border border-[#DCE4E2] hover:border-[#16745B] hover:bg-[#F6F7F4] font-semibold text-[#153548]"
          >
            Create Enquiry
            <span className="block text-[11px] font-normal text-[#52646C]">પૂછપરછ</span>
          </Link>
          <Link
            href="/admin/quotations/new"
            className="p-3 rounded-lg border border-[#DCE4E2] hover:border-[#16745B] hover:bg-[#F6F7F4] font-semibold text-[#153548]"
          >
            Create Quotation
            <span className="block text-[11px] font-normal text-[#52646C]">ક્વોટેશન</span>
          </Link>
          <Link
            href="/admin/follow-ups"
            className="p-3 rounded-lg border border-[#DCE4E2] hover:border-[#16745B] hover:bg-[#F6F7F4] font-semibold text-[#153548]"
          >
            Schedule Follow-up
            <span className="block text-[11px] font-normal text-[#52646C]">ફોલો-અપ</span>
          </Link>
          <Link
            href="/admin/communications"
            className="p-3 rounded-lg border border-[#DCE4E2] hover:border-[#16745B] hover:bg-[#F6F7F4] font-semibold text-[#153548]"
          >
            Log Communication
            <span className="block text-[11px] font-normal text-[#52646C]">સંદેશાવ્યવહાર</span>
          </Link>
          <Link
            href="/admin/service-requests"
            className="p-3 rounded-lg border border-[#DCE4E2] hover:border-[#16745B] hover:bg-[#F6F7F4] font-semibold text-[#153548]"
          >
            Service Requests
            <span className="block text-[11px] font-normal text-[#52646C]">સર્વિસ</span>
          </Link>
        </div>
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
