import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { AdminQuotationDetail } from "@/components/admin/AdminQuotationDetail";

export const dynamic = "force-dynamic";

export default async function AdminQuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const quotation = await db.quotation.findUnique({
    where: { id },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      activities: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!quotation) notFound();
  if (actor.role === UserRole.STAFF && quotation.assignedToId !== actor.id) {
    redirect("/admin/quotations");
  }

  const cust = quotation.customerSnapshot as {
    name?: string;
    phone?: string;
    email?: string | null;
    businessName?: string;
    district?: string;
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/admin/quotations" className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Quotations
        </Link>
        <h1 className="text-2xl font-bold text-[#153548] mt-1">
          {quotation.reference} (Rev {quotation.revisionNumber}) — {quotation.status}
        </h1>
        <p className="text-sm text-[#52646C]">
          Customer: {cust.name} ({cust.phone}) • Grand Total: &#8377;
          {Number(quotation.grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </p>
      </div>

      <AdminQuotationDetail
        isOwner={actor.role === UserRole.OWNER}
        quotation={{
          id: quotation.id,
          reference: quotation.reference,
          revisionNumber: quotation.revisionNumber,
          status: quotation.status,
          grandTotal: Number(quotation.grandTotal).toFixed(2),
          customerId: quotation.customerId,
          customerPhone: cust.phone || "",
          customerEmail: cust.email || null,
          customerName: cust.name || "Customer",
        }}
      />

      <div className="bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
            <tr>
              <th className="p-3">Item</th>
              <th className="p-3 text-right">Qty</th>
              <th className="p-3 text-right">Rate</th>
              <th className="p-3 text-right">GST %</th>
              <th className="p-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {quotation.items.map((item) => (
              <tr key={item.id}>
                <td className="p-3 font-medium text-[#153548]">{item.nameEn}</td>
                <td className="p-3 text-right">{Number(item.quantity)} {item.unit}</td>
                <td className="p-3 text-right">&#8377;{Number(item.unitPrice).toFixed(2)}</td>
                <td className="p-3 text-right">{Number(item.gstRate).toFixed(0)}%</td>
                <td className="p-3 text-right font-semibold">&#8377;{Number(item.lineTotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-3">
        <h2 className="text-base font-bold text-[#153548]">Quotation Activity</h2>
        <ul className="divide-y divide-[#DCE4E2] text-xs">
          {quotation.activities.map((a) => (
            <li key={a.id} className="py-2.5 flex justify-between">
              <span>
                <strong>{a.action}</strong> {a.note ? `— ${a.note}` : ""}
              </span>
              <span className="text-[#52646C]">{a.createdAt.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
