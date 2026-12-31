import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { redirect } from "next/navigation";
import { PublicationStatus } from "@prisma/client";
import { AdminQuotationBuilder } from "@/components/admin/AdminQuotationBuilder";

export const dynamic = "force-dynamic";

export default async function NewQuotationPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string; enquiryId?: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const sp = await searchParams;

  const [customers, products, enquiry] = await Promise.all([
    db.customer.findMany({
      where:
        actor.role === "STAFF"
          ? { enquiries: { some: { assignedToId: actor.id } } }
          : undefined,
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: { id: true, name: true, normalizedPhone: true, businessName: true },
    }),
    db.product.findMany({
      where: { publicationStatus: PublicationStatus.PUBLISHED },
      orderBy: { nameEn: "asc" },
      select: { id: true, sku: true, nameEn: true, model: true },
    }),
    sp.enquiryId
      ? db.enquiry.findUnique({
          where: { id: sp.enquiryId },
          include: {
            product: { select: { id: true, sku: true, nameEn: true, model: true } },
            items: { include: { product: { select: { id: true, sku: true, nameEn: true, model: true } } } },
          },
        })
      : Promise.resolve(null),
  ]);

  const initialItems =
    enquiry?.items && enquiry.items.length > 0
      ? enquiry.items.map((i) => ({
          productId: i.product?.id || "",
          sku: i.product?.sku || "",
          nameEn: i.product?.nameEn || i.freeText || "Dairy Equipment",
          model: i.product?.model || "",
          quantity: i.quantity || 1,
          unit: i.quantityUnit || "nos",
          unitPrice: 0,
          discountAmount: 0,
          gstRate: 0,
        }))
      : enquiry?.product
      ? [
          {
            productId: enquiry.product.id,
            sku: enquiry.product.sku || "",
            nameEn: enquiry.product.nameEn,
            model: enquiry.product.model || "",
            quantity: 1,
            unit: "nos",
            unitPrice: 0,
            discountAmount: 0,
            gstRate: 0,
          },
        ]
      : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#153548]">New Quotation</h1>
        <p className="text-sm text-[#52646C]">
          Prepare a private commercial quotation (server-calculated INR totals).
        </p>
      </div>
      <AdminQuotationBuilder
        customers={customers}
        products={products}
        initialCustomerId={sp.customerId || enquiry?.customerId || ""}
        initialEnquiryId={sp.enquiryId || ""}
        initialItems={initialItems}
      />
    </div>
  );
}
