import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import { CreateOfflineEnquiryButton } from "@/components/admin/CreateOfflineEnquiryButton";
import { AdminPagination } from "@/components/admin/AdminPagination";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const limit = 20;

  const isOwner = actor.role === UserRole.OWNER;
  const where = !isOwner ? { assignedToId: actor.id } : {};
  const [enquiries, totalCount, staffUsers, products, customers] = await Promise.all([
    db.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
      include: {
        product: { select: { nameEn: true } },
        serviceRequest: { select: { issueText: true } },
      },
    }),
    db.enquiry.count({ where }),
    isOwner
      ? db.user.findMany({
          where: { active: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true, role: true },
        })
      : Promise.resolve([]),
    db.product.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { nameEn: "asc" },
      select: { id: true, nameEn: true, sku: true },
    }),
    db.customer.findMany({
      where: isOwner
        ? undefined
        : {
            OR: [
              { assignedToId: actor.id },
              { enquiries: { some: { assignedToId: actor.id } } },
            ],
          },
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: { id: true, name: true, normalizedPhone: true, district: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Enquiries &amp; CRM</h1>
          <p className="text-sm text-[#52646C]">
            Showing latest {enquiries.length} enquiries
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CreateOfflineEnquiryButton
            isOwner={isOwner}
            staffUsers={staffUsers}
            products={products}
            customers={customers}
          />
          {actor.role === UserRole.OWNER && (
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a
              href="/api/v1/admin/enquiries/export"
              download
              className="h-10 px-5 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center"
            >
              Export CSV
            </a>
          )}
        </div>
      </div>

      {enquiries.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No enquiries recorded yet.
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {enquiries.map((e) => (
              <div key={e.id} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <a href={`/admin/enquiries/${e.id}`} className="font-mono text-xs text-[#16745B] font-semibold hover:underline">
                    {e.reference}
                  </a>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F6F7F4] text-[#153548]">{e.status}</span>
                </div>
                <div className="text-sm font-semibold text-[#153548]">{e.customerName}</div>
                <div className="grid grid-cols-2 gap-2 text-xs text-[#52646C]">
                  <div><span className="font-medium text-[#153548]">Type:</span> {e.type}</div>
                  <div><span className="font-medium text-[#153548]">Phone:</span> {e.customerPhone}</div>
                </div>
                {e.product?.nameEn && (
                  <p className="text-xs text-[#52646C]"><span className="font-medium text-[#153548]">Product:</span> {e.product.nameEn}</p>
                )}
                <p className="text-xs text-[#172B36] line-clamp-2">{e.serviceRequest?.issueText || e.requirement || "-"}</p>
              </div>
            ))}
          </div>
          <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Message / Requirement</th>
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
                  <td className="px-4 py-3 text-[#172B36] max-w-xs truncate" title={e.serviceRequest?.issueText || e.requirement || ""}>
                    {e.serviceRequest?.issueText || e.requirement || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}
      <AdminPagination
        page={page}
        totalPages={Math.max(1, Math.ceil(totalCount / limit))}
        basePath="/admin/enquiries"
      />
    </div>
  );
}
