import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const where = actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {};
  const enquiries = await db.enquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      product: { select: { nameEn: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Enquiries &amp; CRM</h1>
          <p className="text-sm text-[#52646C]">
            Showing latest {enquiries.length} enquiries
          </p>
        </div>
        {actor.role === UserRole.OWNER && (
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a
            href="/api/v1/admin/enquiries/export"
            download
            className="h-11 px-5 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center"
          >
            Export CSV
          </a>
        )}
      </div>

      {enquiries.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No enquiries recorded yet.
        </div>
      ) : (
        <div className="bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Product</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4E2]">
              {enquiries.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-mono text-xs text-[#153548]">
                    <a href={`/admin/enquiries/${e.id}`} className="text-[#16745B] font-semibold hover:underline">
                      {e.reference}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{e.type}</td>
                  <td className="px-4 py-3 font-medium text-[#172B36]">
                    {e.customerName}
                  </td>
                  <td className="px-4 py-3 text-[#52646C]">{e.customerPhone}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{e.status}</td>
                  <td className="px-4 py-3 text-[#52646C]">
                    {e.product?.nameEn || "-"}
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
