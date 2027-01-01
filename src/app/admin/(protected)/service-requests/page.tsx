import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { EnquiryType, UserRole } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminServiceRequestsPage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const isOwner = actor.role === UserRole.OWNER;
  const requests = await db.enquiry.findMany({
    where: {
      type: EnquiryType.SERVICE,
      ...(!isOwner ? { assignedToId: actor.id } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      serviceRequest: true,
      assignedTo: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#153548]">Service Requests</h1>
        <p className="text-sm text-[#52646C]">
          After-sales service, repair, and spare parts requests ({requests.length}).
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No service requests recorded yet.
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {requests.map((r) => (
              <div key={r.id} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/admin/service-requests/${r.id}`} className="font-mono text-xs font-semibold text-[#16745B] hover:underline">
                    {r.reference}
                  </Link>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F6F7F4] text-[#153548]">{r.status}</span>
                </div>
                <div>
                  <Link href={`/admin/customers/${r.customerId}`} className="text-sm font-semibold text-[#153548] hover:underline">
                    {r.customerName}
                  </Link>
                  <p className="text-xs font-mono text-[#52646C]">{r.customerPhone}</p>
                </div>
                <p className="text-xs text-[#52646C]">
                  <span className="font-medium text-[#153548]">Equipment:</span> {r.serviceRequest?.machineType || "-"}
                  {r.serviceRequest?.brandModel ? ` (${r.serviceRequest.brandModel})` : ""}
                </p>
                <p className="text-xs text-[#172B36] line-clamp-2">{r.serviceRequest?.issueText || r.requirement || "-"}</p>
                <p className="text-xs text-[#52646C]">
                  <span className="font-medium text-[#153548]">Assigned:</span> {r.assignedTo?.name || "Unassigned"}
                </p>
              </div>
            ))}
          </div>
          <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Equipment</th>
                <th className="px-4 py-3 font-semibold">Issue</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Assigned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4E2]">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#16745B]">
                    <Link href={`/admin/service-requests/${r.id}`} className="hover:underline">
                      {r.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/customers/${r.customerId}`}
                      className="font-medium text-[#153548] hover:underline"
                    >
                      {r.customerName}
                    </Link>
                    <p className="text-xs font-mono text-[#52646C]">{r.customerPhone}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52646C]">
                    {r.serviceRequest?.machineType || "-"}
                    {r.serviceRequest?.brandModel ? ` (${r.serviceRequest.brandModel})` : ""}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#172B36] max-w-xs truncate">
                    {r.serviceRequest?.issueText || r.requirement || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#153548]">
                    {r.status}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52646C]">
                    {r.assignedTo?.name || "Unassigned"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}
    </div>
  );
}
