import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { QuotationStatus, UserRole } from "@prisma/client";
import { computeQuotationTotals } from "@/server/services/quotation.service";
import { z } from "zod";

const lineItemSchema = z.object({
  productId: z.string().trim().optional().nullable(),
  sku: z.string().trim().max(64).optional().nullable(),
  nameEn: z.string().trim().min(2).max(160),
  model: z.string().trim().max(120).optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
  quantity: z.coerce.number().positive().max(100000),
  unit: z.string().trim().max(30).default("nos"),
  unitPrice: z.coerce.number().min(0).max(100000000),
  discountAmount: z.coerce.number().min(0).max(100000000).default(0),
  hsnCode: z.string().trim().max(20).optional().nullable(),
  gstRate: z.coerce.number().min(0).max(28).default(0),
});

const updateQuotationSchema = z.object({
  customerId: z.string().trim().min(1).optional(),
  enquiryId: z.string().trim().optional().nullable(),
  taxMode: z.enum(["CGST_SGST", "IGST", "UNCONFIRMED"]).default("UNCONFIRMED"),
  freightCharges: z.coerce.number().min(0).max(10000000).default(0),
  paymentTerms: z.string().trim().max(1000).optional().nullable(),
  deliveryTerms: z.string().trim().max(1000).optional().nullable(),
  warrantyTerms: z.string().trim().max(1000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  items: z.array(lineItemSchema).min(1).max(50),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const quotation = await db.quotation.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  if (!quotation) return apiError("NOT_FOUND", "Quotation not found", 404);
  if (actor.role === UserRole.STAFF && quotation.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  return apiSuccess(quotation);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await db.quotation.findUnique({
    where: { id },
    select: { id: true, status: true, assignedToId: true, reference: true },
  });

  if (!existing) return apiError("NOT_FOUND", "Quotation not found", 404);
  if (actor.role === UserRole.STAFF && existing.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }
  if (existing.status !== QuotationStatus.DRAFT) {
    return apiError(
      "INVALID_STATE",
      "Only DRAFT quotations can be edited.",
      409
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = updateQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid quotation payload",
      400
    );
  }

  const d = parsed.data;
  let totals;
  try {
    totals = computeQuotationTotals(d.items, d.freightCharges);
  } catch (err) {
    return apiError(
      "VALIDATION_ERROR",
      err instanceof Error ? err.message : "Invalid monetary values",
      400
    );
  }

  const updated = await db.$transaction(async (tx) => {
    await tx.quotationItem.deleteMany({ where: { quotationId: id } });

    const q = await tx.quotation.update({
      where: { id },
      data: {
        taxMode: d.taxMode,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        taxTotal: totals.taxTotal,
        freightCharges: totals.freightCharges,
        grandTotal: totals.grandTotal,
        paymentTerms: d.paymentTerms || null,
        deliveryTerms: d.deliveryTerms || null,
        warrantyTerms: d.warrantyTerms || null,
        notes: d.notes || null,
        items: {
          create: totals.items.map((item, idx) => ({
            productId: item.productId || null,
            sku: item.sku || null,
            nameEn: item.nameEn,
            model: item.model || null,
            description: item.description || null,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
            discountAmount: item.discountAmount,
            hsnCode: item.hsnCode || null,
            gstRate: item.gstRate,
            taxableAmount: item.taxableAmount,
            taxAmount: item.taxAmount,
            lineTotal: item.lineTotal,
            sortOrder: idx,
          })),
        },
        activities: {
          create: {
            actorId: actor.id,
            action: "UPDATED",
            toStatus: QuotationStatus.DRAFT,
            note: `Draft ${existing.reference} updated`,
          },
        },
      },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "QUOTATION_UPDATED",
        entity: "Quotation",
        entityId: id,
      },
    });

    return q;
  });

  return apiSuccess(updated);
}
