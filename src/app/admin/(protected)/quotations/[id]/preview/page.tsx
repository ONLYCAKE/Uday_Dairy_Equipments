import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminQuotationPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const quotation = await db.quotation.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  if (!quotation) notFound();
  if (actor.role === UserRole.STAFF && quotation.assignedToId !== actor.id) {
    redirect("/admin/quotations");
  }

  const cust = quotation.customerSnapshot as {
    name?: string;
    phone?: string;
    businessName?: string;
    district?: string;
    gstin?: string;
  };
  const biz = quotation.businessSnapshot as {
    businessName?: string;
    address?: string;
    phonePrimary?: string;
    phoneSecondary?: string;
    gstin?: string;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="print:hidden flex items-center justify-between">
        <Link href={`/admin/quotations/${quotation.id}`} className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Quotation
        </Link>
        <span className="text-xs text-[#52646C]">
          Use browser Print (Ctrl+P) &rarr; Save as PDF
        </span>
      </div>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 space-y-6 relative print:border-0 print:p-0">
        {quotation.status === "DRAFT" && (
          <div className="text-center py-1 bg-[#C5A063]/20 text-[#153548] text-xs font-bold uppercase tracking-widest rounded">
            DRAFT — NOT FOR FINAL ISSUANCE
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-4 border-b border-[#DCE4E2] pb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#153548]">
              {biz.businessName || "Uday Dairy Equipments"}
            </h1>
            <p className="text-xs text-[#52646C] mt-1 max-w-md">{biz.address}</p>
            <p className="text-xs text-[#52646C] mt-1">
              Phone: {biz.phonePrimary} / {biz.phoneSecondary}
            </p>
            {biz.gstin && (
              <p className="text-xs font-semibold text-[#153548] mt-1">GSTIN: {biz.gstin}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-[#16745B]">QUOTATION</p>
            <p className="text-[11px] font-semibold text-[#52646C] uppercase">
              Quotation — Not a Tax Invoice
            </p>
            <p className="text-xs font-mono mt-2">
              <strong>Ref:</strong> {quotation.reference} (Rev {quotation.revisionNumber})
            </p>
            <p className="text-xs">
              <strong>Date:</strong> {quotation.quotationDate.toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        <div className="text-sm">
          <p className="text-xs font-bold uppercase text-[#52646C]">Quotation To:</p>
          <p className="font-bold text-[#153548] mt-1">{cust.name}</p>
          {cust.businessName && <p>{cust.businessName}</p>}
          {cust.district && <p>{cust.district}</p>}
          {cust.phone && <p>Phone: {cust.phone}</p>}
          {cust.gstin && <p>GSTIN: {cust.gstin}</p>}
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#153548] text-white">
              <th className="p-2.5">#</th>
              <th className="p-2.5">Description</th>
              <th className="p-2.5 text-right">Qty</th>
              <th className="p-2.5 text-right">Rate (&#8377;)</th>
              <th className="p-2.5 text-right">Taxable (&#8377;)</th>
              <th className="p-2.5 text-right">GST %</th>
              <th className="p-2.5 text-right">Total (&#8377;)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {quotation.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="p-2.5">{idx + 1}</td>
                <td className="p-2.5">
                  <p className="font-semibold text-[#153548]">{item.nameEn}</p>
                  {item.model && <p className="text-[#52646C]">Model: {item.model}</p>}
                </td>
                <td className="p-2.5 text-right">
                  {Number(item.quantity)} {item.unit}
                </td>
                <td className="p-2.5 text-right">{Number(item.unitPrice).toFixed(2)}</td>
                <td className="p-2.5 text-right">{Number(item.taxableAmount).toFixed(2)}</td>
                <td className="p-2.5 text-right">{Number(item.gstRate).toFixed(0)}%</td>
                <td className="p-2.5 text-right font-semibold">
                  {Number(item.lineTotal).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>&#8377;{Number(quotation.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount:</span>
              <span>-&#8377;{Number(quotation.discountTotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (GST):</span>
              <span>&#8377;{Number(quotation.taxTotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Freight:</span>
              <span>&#8377;{Number(quotation.freightCharges).toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#153548] text-sm font-bold text-[#153548]">
              <span>Grand Total:</span>
              <span>&#8377;{Number(quotation.grandTotal).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
