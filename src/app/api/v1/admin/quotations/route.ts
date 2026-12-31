import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { QuotationStatus, UserRole } from "@prisma/client";
import {
  computeQuotationTotals,
  generateQuotationReference,
} from "@/server/services/quotation.service";
import { getPublicSettings } from "@/server/services/catalogue.service";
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

const createQuotationSchema = z.object({
  customerId: z.string().trim().min(1),
  enquiryId: z.string().trim().optional().nullable(),
  expiryDate: z.string().datetime().optional().nullable(),
  taxMode: z.enum(["CGST_SGST", "IGST", "UNCONFIRMED"]).default("UNCONFIRMED"),
  freightCharges: z.coerce.number().min(0).max(10000000).default(0),
  paymentTerms: z.string().trim().max(1000).optional().nullable(),
  deliveryTerms: z.string().trim().max(1000).optional().nullable(),
  warrantyTerms: z.string().trim().max(1000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  items: z.array(lineItemSchema).min(1).max(50),
});

export async function GET() {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const where = actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {};
  const quotations = await db.quotation.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return apiSuccess(quotations);
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = createQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid quotation payload", 400);
  }

  const customer = await db.customer.findUnique({
    where: { id: parsed.data.customerId },
  });
  if (!customer) {
    return apiError("NOT_FOUND", "Customer not found", 404);
  }

  if (actor.role === UserRole.STAFF) {
    const hasCustomerAccess = await db.enquiry.findFirst({
      where: { customerId: customer.id, assignedToId: actor.id },
      select: { id: true },
    });
    if (!hasCustomerAccess) {
      return apiError("FORBIDDEN", "Access denied to this customer", 403);
    }
  }

  if (parsed.data.enquiryId) {
    const enq = await db.enquiry.findUnique({
      where: { id: parsed.data.enquiryId },
      select: { id: true, customerId: true, assignedToId: true },
    });
    if (!enq || enq.customerId !== customer.id) {
      return apiError("VALIDATION_ERROR", "Enquiry does not belong to selected customer", 400);
    }
    if (actor.role === UserRole.STAFF && enq.assignedToId !== actor.id) {
      return apiError("FORBIDDEN", "Access denied to this enquiry", 403);
    }
  }

  let totals;
  try {
    totals = computeQuotationTotals(parsed.data.items, parsed.data.freightCharges);
  } catch (err) {
    return apiError(
      "CALCULATION_ERROR",
      err instanceof Error ? err.message : "Invalid monetary values",
      400
    );
  }

  const settings = await getPublicSettings();
  const customerSnapshot = {
    name: customer.name,
    phone: customer.normalizedPhone,
    email: customer.email,
    businessName: customer.businessName,
    district: customer.district,
    gstin: customer.gstin,
  };
  const businessSnapshot = {
    businessName: settings.businessName,
    address: settings.address,
    phonePrimary: settings.phonePrimary,
    phoneSecondary: settings.phoneSecondary,
    gstin: settings.gstin,
    establishedYear: settings.establishedYear,
  };

  const created = await db.$transaction(async (tx) => {
    const reference = await generateQuotationReference(tx);
    const q = await tx.quotation.create({
      data: {
        reference,
        revisionNumber: 1,
        customerId: customer.id,
        enquiryId: parsed.data.enquiryId || null,
        assignedToId: actor.id,
        createdById: actor.id,
        status: QuotationStatus.DRAFT,
        expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : null,
        taxMode: parsed.data.taxMode,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        taxTotal: totals.taxTotal,
        freightCharges: totals.freightCharges,
        grandTotal: totals.grandTotal,
        customerSnapshot,
        businessSnapshot,
        paymentTerms: parsed.data.paymentTerms || null,
        deliveryTerms: parsed.data.deliveryTerms || null,
        warrantyTerms: parsed.data.warrantyTerms || null,
        notes: parsed.data.notes || null,
        items: { create: totals.items },
        activities: {
          create: {
            actorId: actor.id,
            action: "CREATED",
            toStatus: QuotationStatus.DRAFT,
            note: "Draft quotation created",
          },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "QUOTATION_CREATED",
        entity: "Quotation",
        entityId: q.id,
      },
    });
    return q;
  });

  return apiSuccess(created, undefined, 201);
}
