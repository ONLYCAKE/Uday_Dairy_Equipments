import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { QuotationStatus, UserRole } from "@prisma/client";
import Link from "next/link";
import { AdminQuotationBuilder } from "@/components/admin/AdminQuotationBuilder";

export const dynamic = "force-dynamic";

export default async function EditQuotationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const isOwner = actor.role === UserRole.OWNER;

  const [quotation, customers, products] = await Promise.all([
    db.quotation.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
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
      orderBy: { name: "asc" },
      select: { id: true, name: true, normalizedPhone: true, businessName: true },
    }),
    db.product.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { nameEn: "asc" },
      select: { id: true, sku: true, nameEn: true, model: true },
    }),
  ]);

  if (!quotation) notFound();
  if (!isOwner && quotation.assignedToId !== actor.id) {
    redirect("/admin/quotations");
  }
  if (quotation.status !== QuotationStatus.DRAFT) {
    redirect(`/admin/quotations/${quotation.id}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/admin/quotations/${quotation.id}`}
          className="text-xs text-[#16745B] hover:underline"
        >
          &larr; Back to {quotation.reference}
        </Link>
        <h1 className="text-2xl font-bold text-[#153548] mt-1">
          Edit Draft Quotation — {quotation.reference} (Rev {quotation.revisionNumber})
        </h1>
      </div>

      <AdminQuotationBuilder
        quotationId={quotation.id}
        customers={customers}
        products={products}
        initialCustomerId={quotation.customerId}
        initialEnquiryId={quotation.enquiryId || ""}
        initialTaxMode={quotation.taxMode as "CGST_SGST" | "IGST" | "UNCONFIRMED"}
        initialFreightCharges={Number(quotation.freightCharges)}
        initialPaymentTerms={quotation.paymentTerms || ""}
        initialDeliveryTerms={quotation.deliveryTerms || ""}
        initialWarrantyTerms={quotation.warrantyTerms || ""}
        initialItems={quotation.items.map((i) => ({
          productId: i.productId || "",
          sku: i.sku || "",
          nameEn: i.nameEn,
          model: i.model || "",
          quantity: Number(i.quantity),
          unit: i.unit,
          unitPrice: Number(i.unitPrice),
          discountAmount: Number(i.discountAmount),
          gstRate: Number(i.gstRate),
        }))}
      />
    </div>
  );
}
