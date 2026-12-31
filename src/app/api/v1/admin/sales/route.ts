import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { Prisma, SaleStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import crypto from "node:crypto";

const saleItemSchema = z.object({
  productId: z.string().trim().optional().nullable(),
  nameEn: z.string().trim().min(2).max(160),
  quantity: z.coerce.number().positive().max(100000),
  unitPrice: z.coerce.number().min(0).max(100000000),
  purchaseCost: z.coerce.number().min(0).max(100000000).optional().nullable(),
  discountAmount: z.coerce.number().min(0).max(100000000).default(0),
  gstRate: z.coerce.number().min(0).max(28).default(0),
});

const createSaleSchema = z.object({
  customerId: z.string().trim().min(1),
  enquiryId: z.string().trim().optional().nullable(),
  quotationId: z.string().trim().optional().nullable(),
  externalInvoice: z.string().trim().max(80).optional().nullable(),
  channel: z.enum(["RETAIL", "WHOLESALE", "SERVICE"]).default("RETAIL"),
  source: z.string().trim().max(60).default("offline"),
  freightCharges: z.coerce.number().min(0).max(10000000).default(0),
  items: z.array(saleItemSchema).min(1).max(50),
});

export async function GET() {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const isOwner = actor.role === UserRole.OWNER;
  const sales = await db.sale.findMany({
    where: isOwner ? undefined : { assignedToId: actor.id },
    orderBy: { saleDate: "desc" },
    take: 100,
    include: {
      customer: { select: { id: true, name: true, normalizedPhone: true } },
    },
  });

  return apiSuccess(sales);
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = createSaleSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid sale payload",
      400
    );
  }

  const d = parsed.data;
  const customer = await db.customer.findUnique({
    where: { id: d.customerId },
    include: { enquiries: { select: { assignedToId: true } } },
  });
  if (!customer) return apiError("NOT_FOUND", "Customer not found", 404);
  if (
    actor.role === UserRole.STAFF &&
    customer.assignedToId !== actor.id &&
    !customer.enquiries.some((e) => e.assignedToId === actor.id)
  ) {
    return apiError("FORBIDDEN", "Access denied to this customer", 403);
  }

  if (d.enquiryId) {
    const enq = await db.enquiry.findUnique({
      where: { id: d.enquiryId },
      select: { id: true, customerId: true },
    });
    if (!enq || enq.customerId !== d.customerId) {
      return apiError("VALIDATION_ERROR", "Enquiry does not belong to this customer", 400);
    }
  }

  if (d.quotationId) {
    const qt = await db.quotation.findUnique({
      where: { id: d.quotationId },
      select: { id: true, customerId: true, status: true },
    });
    if (!qt || qt.customerId !== d.customerId) {
      return apiError("VALIDATION_ERROR", "Quotation does not belong to this customer", 400);
    }
    if (qt.status !== "ACCEPTED") {
      return apiError("INVALID_STATE", "Only ACCEPTED quotations can be converted to a sale", 409);
    }
    const existingSale = await db.sale.findUnique({
      where: { quotationId: d.quotationId },
      select: { id: true },
    });
    if (existingSale) {
      return apiError("DUPLICATE_SALE", "Quotation already converted to a sale.", 409);
    }
  }

  let subtotal = new Prisma.Decimal(0);
  let discountTotal = new Prisma.Decimal(0);
  let taxTotal = new Prisma.Decimal(0);

  for (const item of d.items) {
    const qty = new Prisma.Decimal(item.quantity);
    const price = new Prisma.Decimal(item.unitPrice);
    const disc = new Prisma.Decimal(item.discountAmount);
    if (disc.gt(qty.mul(price))) {
      return apiError("VALIDATION_ERROR", "Line discount cannot exceed gross amount", 400);
    }
  }

  const computedItems = d.items.map((item) => {
    const qty = new Prisma.Decimal(item.quantity);
    const price = new Prisma.Decimal(item.unitPrice);
    const disc = new Prisma.Decimal(item.discountAmount);
    const gross = qty.mul(price);
    const taxable = Prisma.Decimal.max(new Prisma.Decimal(0), gross.sub(disc));
    const tax = taxable.mul(new Prisma.Decimal(item.gstRate)).div(100);
    const lineTotal = taxable.add(tax);

    subtotal = subtotal.add(gross);
    discountTotal = discountTotal.add(disc);
    taxTotal = taxTotal.add(tax);

    return {
      productId: item.productId || null,
      nameEn: item.nameEn,
      quantity: qty,
      unitPrice: price,
      purchaseCost:
        actor.role === UserRole.OWNER && item.purchaseCost != null
          ? new Prisma.Decimal(item.purchaseCost)
          : null,
      discountAmount: disc,
      gstRate: new Prisma.Decimal(item.gstRate),
      lineTotal,
    };
  });

  const freight = new Prisma.Decimal(d.freightCharges);
  const grandTotal = subtotal.sub(discountTotal).add(taxTotal).add(freight);
  if (grandTotal.gt(new Prisma.Decimal("9999999999.99"))) {
    return apiError("VALIDATION_ERROR", "Sale total exceeds maximum supported precision", 400);
  }
  const ref = `UDE-SL-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const created = await db.$transaction(async (tx) => {
    const sale = await tx.sale.create({
      data: {
        reference: ref,
        customerId: d.customerId,
        enquiryId: d.enquiryId || null,
        quotationId: d.quotationId || null,
        externalInvoice: d.externalInvoice || null,
        channel: d.channel,
        source: d.source,
        status: SaleStatus.CONFIRMED,
        subtotal,
        discountTotal,
        taxTotal,
        freightCharges: freight,
        grandTotal,
        assignedToId: actor.id,
        createdById: actor.id,
        items: { create: computedItems },
        activities: {
          create: {
            actorId: actor.id,
            action: "SALE_CONFIRMED",
            note: `Confirmed sale ${ref}`,
          },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "SALE_CREATED",
        entity: "Sale",
        entityId: sale.id,
      },
    });

    return sale;
  });

  return apiSuccess(created, undefined, 201);
}
