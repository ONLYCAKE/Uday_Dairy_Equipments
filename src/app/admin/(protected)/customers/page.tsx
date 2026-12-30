import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const where =
    actor.role === UserRole.STAFF
      ? { enquiries: { some: { assignedToId: actor.id } } }
      : {};

  const customers = await db.customer.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      _count: { select: { enquiries: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#153548]">Customers</h1>
        <p className="text-sm text-[#52646C]">
          Showing {customers.length} customer records.
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No customer records yet.
        </div>
      ) : (
        <div className="bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">District</th>
                <th className="px-4 py-3 font-semibold">Buyer Type</th>
                <th className="px-4 py-3 font-semibold">Enquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4E2]">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium text-[#172B36]">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#52646C]">
                    {c.normalizedPhone}
                  </td>
                  <td className="px-4 py-3 text-[#52646C]">{c.district || "-"}</td>
                  <td className="px-4 py-3 text-[#52646C]">{c.buyerType || "-"}</td>
                  <td className="px-4 py-3 font-semibold text-[#153548]">
                    {c._count.enquiries}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
