import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";

export const dynamic = "force-dynamic";

export default async function AdminSalesPage({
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
  const where = isOwner ? undefined : { assignedToId: actor.id };
  const [sales, totalCount] = await Promise.all([
    db.sale.findMany({
      where,
      orderBy: { saleDate: "desc" },
      take: limit,
      skip: (page - 1) * limit,
      include: {
        customer: { select: { id: true, name: true, normalizedPhone: true } },
      },
    }),
    db.sale.count({ where }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Sales Register</h1>
          <p className="text-sm text-[#52646C]">
            Confirmed offline &amp; converted sales ({sales.length} records).
          </p>
        </div>
        <Link
          href="/admin/sales/new"
          className="h-10 px-4 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Record Sale
        </Link>
      </div>

      {sales.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No confirmed sales recorded yet.
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {sales.map((s) => (
              <div key={s.id} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/admin/sales/${s.id}`} className="font-mono text-xs font-semibold text-[#16745B] hover:underline">
                    {s.reference}
                  </Link>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F6F7F4] text-[#153548]">{s.status}</span>
                </div>
                <div className="text-sm font-semibold text-[#153548]">{s.customer.name}</div>
                <div className="grid grid-cols-2 gap-2 text-xs text-[#52646C]">
                  <div><span className="font-medium text-[#153548]">Total:</span> &#8377;{Number(s.grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
                  <div><span className="font-medium text-[#16745B]">Received:</span> &#8377;{Number(s.paidTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
                </div>
                <div className="text-xs text-[#52646C]">Channel: {s.channel}</div>
              </div>
            ))}
          </div>
          <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Channel</th>
                <th className="px-4 py-3 font-semibold text-right">Total</th>
                <th className="px-4 py-3 font-semibold text-right">Received</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4E2]">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#16745B]">
                    <Link href={`/admin/sales/${s.id}`} className="hover:underline">
                      {s.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#153548]">
                    {s.customer.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52646C]">{s.channel}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    &#8377;{Number(s.grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-right text-[#16745B]">
                    &#8377;{Number(s.paidTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{s.status}</td>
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
        basePath="/admin/sales"
      />
    </div>
  );
}
