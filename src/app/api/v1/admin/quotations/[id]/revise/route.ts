import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { QuotationStatus, UserRole } from "@prisma/client";
import { generateQuotationReference } from "@/server/services/quotation.service";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const source = await db.quotation.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  if (!source) return apiError("NOT_FOUND", "Quotation not found", 404);
  if (actor.role === UserRole.STAFF && source.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  const revised = await db.$transaction(async (tx) => {
    const reference = await generateQuotationReference(tx);
    const created = await tx.quotation.create({
      data: {
        reference,
        revisionNumber: source.revisionNumber + 1,
        parentQuotationId: source.parentQuotationId || source.id,
        customerId: source.customerId,
        enquiryId: source.enquiryId,
        assignedToId: source.assignedToId || actor.id,
        createdById: actor.id,
        status: QuotationStatus.DRAFT,
        taxMode: source.taxMode,
        subtotal: source.subtotal,
        discountTotal: source.discountTotal,
        taxTotal: source.taxTotal,
        freightCharges: source.freightCharges,
        grandTotal: source.grandTotal,
        customerSnapshot: source.customerSnapshot as object,
        businessSnapshot: source.businessSnapshot as object,
        paymentTerms: source.paymentTerms,
        deliveryTerms: source.deliveryTerms,
        warrantyTerms: source.warrantyTerms,
        notes: source.notes,
        items: {
          create: source.items.map((i) => ({
            productId: i.productId,
            sku: i.sku,
            nameEn: i.nameEn,
            model: i.model,
            description: i.description,
            quantity: i.quantity,
            unit: i.unit,
            unitPrice: i.unitPrice,
            discountAmount: i.discountAmount,
            hsnCode: i.hsnCode,
            gstRate: i.gstRate,
            taxableAmount: i.taxableAmount,
            taxAmount: i.taxAmount,
            lineTotal: i.lineTotal,
            sortOrder: i.sortOrder,
          })),
        },
        activities: {
          create: {
            actorId: actor.id,
            action: "REVISION_CREATED",
            toStatus: QuotationStatus.DRAFT,
            note: `Created revision ${source.revisionNumber + 1} from ${source.reference}`,
          },
        },
      },
    });
    return created;
  });

  return apiSuccess(revised, undefined, 201);
}
