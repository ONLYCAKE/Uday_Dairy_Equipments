import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";

export const dynamic = "force-dynamic";

export default async function AdminQuotationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const limit = 20;

  const where = actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {};
  const [quotations, totalCount] = await Promise.all([
    db.quotation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    }),
    db.quotation.count({ where }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Quotations</h1>
          <p className="text-sm text-[#52646C]">
            Private commercial quotations ({quotations.length} total).
          </p>
        </div>
        <Link
          href="/admin/quotations/new"
          className="h-10 px-4 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Quotation
        </Link>
      </div>

      {quotations.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No quotations created yet. Click &ldquo;New Quotation&rdquo; to prepare a draft.
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {quotations.map((q) => {
              const cust = q.customerSnapshot as { name?: string };
              return (
                <div key={q.id} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/admin/quotations/${q.id}`} className="font-mono text-xs text-[#16745B] font-semibold hover:underline">
                      {q.reference} (Rev {q.revisionNumber})
                    </Link>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F6F7F4] text-[#153548]">{q.status}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#153548]">{cust?.name || "-"}</div>
                  <div className="flex items-center justify-between text-xs text-[#52646C]">
                    <span className="font-mono font-semibold text-[#153548]">
                      &#8377;{Number(q.grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                    <span>{q.quotationDate.toLocaleDateString()}</span>
                  </div>
                  <div className="pt-1">
                    <Link href={`/admin/quotations/${q.id}/preview`} className="text-xs text-[#153548] font-semibold hover:underline">
                      Print / PDF
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Grand Total (INR)</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4E2]">
              {quotations.map((q) => {
                const cust = q.customerSnapshot as { name?: string };
                return (
                  <tr key={q.id}>
                    <td className="px-4 py-3 font-mono text-xs text-[#16745B] font-semibold">
                      <Link href={`/admin/quotations/${q.id}`} className="hover:underline">
                        {q.reference} (Rev {q.revisionNumber})
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#172B36]">
                      {cust?.name || "-"}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{q.status}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      &#8377;{Number(q.grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#52646C]">
                      {q.quotationDate.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <Link
                        href={`/admin/quotations/${q.id}/preview`}
                        className="text-[#153548] font-semibold hover:underline"
                      >
                        Print / PDF
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </>
      )}
      <AdminPagination
        page={page}
        totalPages={Math.max(1, Math.ceil(totalCount / limit))}
        basePath="/admin/quotations"
      />
    </div>
  );
}
