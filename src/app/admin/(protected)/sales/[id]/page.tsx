import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { AdminSaleDetailClient } from "@/components/admin/AdminSaleDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminSaleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const sale = await db.sale.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, normalizedPhone: true } },
      items: true,
      payments: { orderBy: { paidAt: "desc" } },
      activities: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!sale) notFound();
  if (actor.role === UserRole.STAFF && sale.assignedToId !== actor.id) {
    redirect("/admin/sales");
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/admin/sales" className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Sales Register
        </Link>
        <h1 className="text-2xl font-bold text-[#153548] mt-1">
          {sale.reference} — {sale.status}
        </h1>
        <p className="text-sm text-[#52646C]">
          Customer:{" "}
          <Link href={`/admin/customers/${sale.customer.id}`} className="text-[#16745B] hover:underline">
            {sale.customer.name}
          </Link>{" "}
          • Total: &#8377;{Number(sale.grandTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })} • Paid: &#8377;
          {Number(sale.paidTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </p>
      </div>

      <AdminSaleDetailClient
        saleId={sale.id}
        status={sale.status}
        grandTotal={sale.grandTotal.toString()}
        paidTotal={sale.paidTotal.toString()}
        payments={sale.payments.map((p) => ({
          id: p.id,
          amount: p.amount.toString(),
          method: p.method,
          reference: p.reference,
          notes: p.notes,
        }))}
      />

      <div className="bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
            <tr>
              <th className="p-3">Item</th>
              <th className="p-3 text-right">Qty</th>
              <th className="p-3 text-right">Rate</th>
              <th className="p-3 text-right">GST %</th>
              <th className="p-3 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {sale.items.map((it) => (
              <tr key={it.id}>
                <td className="p-3 font-medium text-[#153548]">{it.nameEn}</td>
                <td className="p-3 text-right">{Number(it.quantity)}</td>
                <td className="p-3 text-right">&#8377;{Number(it.unitPrice).toFixed(2)}</td>
                <td className="p-3 text-right">{Number(it.gstRate)}%</td>
                <td className="p-3 text-right font-semibold">&#8377;{Number(it.lineTotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-2">
        <h2 className="text-sm font-bold text-[#153548]">Payments ({sale.payments.length})</h2>
        {sale.payments.length === 0 ? (
          <p className="text-xs text-[#52646C]">No payments recorded yet.</p>
        ) : (
          <ul className="divide-y divide-[#DCE4E2] text-xs">
            {sale.payments.map((p) => (
              <li key={p.id} className="py-2 flex justify-between">
                <span>
                  {p.method} {p.reference ? `(${p.reference})` : ""}
                </span>
                <span className="font-semibold text-[#16745B]">
                  &#8377;{Number(p.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
