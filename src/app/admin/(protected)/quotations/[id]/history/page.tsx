import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function QuotationHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const current = await db.quotation.findUnique({
    where: { id },
    select: { id: true, reference: true, parentQuotationId: true, assignedToId: true },
  });

  if (!current) notFound();
  if (actor.role === UserRole.STAFF && current.assignedToId !== actor.id) {
    redirect("/admin/quotations");
  }

  const rootId = current.parentQuotationId || current.id;
  const revisions = await db.quotation.findMany({
    where: {
      OR: [{ id: rootId }, { parentQuotationId: rootId }],
    },
    orderBy: { revisionNumber: "desc" },
    select: {
      id: true,
      reference: true,
      revisionNumber: true,
      status: true,
      grandTotal: true,
      createdAt: true,
    },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link
          href={`/admin/quotations/${current.id}`}
          className="text-xs text-[#16745B] hover:underline"
        >
          &larr; Back to {current.reference}
        </Link>
        <h1 className="text-2xl font-bold text-[#153548] mt-1">
          Revision History — {current.reference}
        </h1>
      </div>

      <div className="bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
            <tr>
              <th className="px-4 py-3 font-semibold">Revision</th>
              <th className="px-4 py-3 font-semibold">Reference</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Grand Total</th>
              <th className="px-4 py-3 font-semibold">Created</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {revisions.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-semibold">
                  R{String(r.revisionNumber).padStart(2, "0")}
                  {r.id === current.id && (
                    <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-[#16745B]/10 text-[#16745B]">
                      Viewing
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{r.reference}</td>
                <td className="px-4 py-3 text-xs font-semibold">{r.status}</td>
                <td className="px-4 py-3 text-right font-semibold">
                  &#8377;{Number(r.grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
                <td className="px-4 py-3 text-xs text-[#52646C]">
                  {r.createdAt.toISOString().slice(0, 10)}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link
                    href={`/admin/quotations/${r.id}`}
                    className="text-xs font-semibold text-[#153548] hover:underline"
                  >
                    View
                  </Link>
                  <a
                    href={`/api/v1/admin/quotations/${r.id}/pdf`}
                    className="text-xs font-semibold text-[#16745B] hover:underline"
                  >
                    PDF
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
