import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { Prisma, SaleStatus, UserRole } from "@prisma/client";
import { z } from "zod";

class DomainError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function runSerializableWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "P2034" && attempt < maxRetries - 1) continue;
      throw err;
    }
  }
  throw new Error("Transaction retry exhausted");
}

const patchSaleSchema = z.object({
  action: z.enum(["ADD_PAYMENT", "REVERSE_PAYMENT", "CANCEL"]),
  paymentId: z.string().trim().optional(),
  idempotencyKey: z.string().trim().max(120).optional(),
  amount: z.coerce.number().positive().max(100000000).optional(),
  method: z.string().trim().max(40).optional(),
  reference: z.string().trim().max(100).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  cancellationReason: z.string().trim().min(2).max(500).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const sale = await db.sale.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, normalizedPhone: true } },
      items: {
        select: {
          id: true,
          saleId: true,
          productId: true,
          nameEn: true,
          quantity: true,
          unitPrice: true,
          discountAmount: true,
          gstRate: true,
          lineTotal: true,
          ...(actor.role === UserRole.OWNER ? { purchaseCost: true } : {}),
        },
      },
      payments: { orderBy: { paidAt: "desc" } },
      activities: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!sale) return apiError("NOT_FOUND", "Sale not found", 404);
  if (actor.role === UserRole.STAFF && sale.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  return apiSuccess(sale);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const existing = await db.sale.findUnique({ where: { id } });
  if (!existing) return apiError("NOT_FOUND", "Sale not found", 404);
  if (actor.role === UserRole.STAFF && existing.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }
  if (existing.status === SaleStatus.CANCELLED) {
    return apiError("INVALID_STATE", "Cancelled sales cannot be modified.", 409);
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSaleSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid sale update",
      400
    );
  }

  const d = parsed.data;

  try {
    if (d.action === "CANCEL") {
      if (!d.cancellationReason) {
        return apiError("VALIDATION_ERROR", "Cancellation reason is required", 400);
      }
      const updated = await runSerializableWithRetry(() =>
        db.$transaction(
          async (tx) => {
            const saleNow = await tx.sale.findUnique({ where: { id } });
            if (!saleNow) throw new DomainError("NOT_FOUND", "Sale not found", 404);
            if (actor.role === UserRole.STAFF && saleNow.assignedToId !== actor.id) {
              throw new DomainError("FORBIDDEN", "Access denied", 403);
            }
            if (saleNow.status === SaleStatus.CANCELLED) {
              throw new DomainError("INVALID_STATE", "Sale is already cancelled.", 409);
            }
            if (saleNow.paidTotal.gt(0)) {
              throw new DomainError(
                "INVALID_STATE",
                "Cannot cancel a sale with received payments. Reverse payments first.",
                409
              );
            }
            const s = await tx.sale.update({
              where: { id },
              data: {
                status: SaleStatus.CANCELLED,
                cancellationReason: d.cancellationReason,
              },
            });
            await tx.saleActivity.create({
              data: {
                saleId: id,
                actorId: actor.id,
                action: "CANCELLED",
                note: d.cancellationReason,
              },
            });
            return s;
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
        )
      );
      return apiSuccess(updated);
    }

    if (d.action === "REVERSE_PAYMENT") {
      if (!d.paymentId || !d.cancellationReason) {
        return apiError("VALIDATION_ERROR", "paymentId and reason are required for reversal", 400);
      }
      const updated = await runSerializableWithRetry(() =>
        db.$transaction(
          async (tx) => {
            const saleNow = await tx.sale.findUnique({ where: { id } });
            if (!saleNow) throw new DomainError("NOT_FOUND", "Sale not found", 404);
            if (actor.role === UserRole.STAFF && saleNow.assignedToId !== actor.id) {
              throw new DomainError("FORBIDDEN", "Access denied", 403);
            }
            if (saleNow.status === SaleStatus.CANCELLED) {
              throw new DomainError("INVALID_STATE", "Sale cannot be modified", 409);
            }
            const orig = await tx.salePayment.findUnique({ where: { id: d.paymentId } });
            if (!orig || orig.saleId !== id || orig.amount.lte(0)) {
              throw new DomainError("NOT_FOUND", "Eligible payment not found", 404);
            }
            const alreadyReversed = await tx.salePayment.findUnique({
              where: { reversedPaymentId: orig.id },
              select: { id: true },
            });
            if (alreadyReversed) {
              throw new DomainError("DUPLICATE_REVERSAL", "Payment has already been reversed", 409);
            }
            const nextPaid = Prisma.Decimal.max(
              new Prisma.Decimal(0),
              saleNow.paidTotal.sub(orig.amount)
            );
            const nextStatus =
              nextPaid.lte(0)
                ? SaleStatus.CONFIRMED
                : nextPaid.gte(saleNow.grandTotal)
                  ? SaleStatus.PAID
                  : SaleStatus.PARTIALLY_PAID;

            await tx.salePayment.create({
              data: {
                saleId: id,
                amount: orig.amount.neg(),
                method: orig.method,
                reference: `REV-${orig.id.slice(-6)}`,
                reversedPaymentId: orig.id,
                notes: `REVERSAL of ${orig.id}: ${d.cancellationReason}`,
                actorId: actor.id,
              },
            });
            const s = await tx.sale.update({
              where: { id },
              data: { paidTotal: nextPaid, status: nextStatus },
            });
            await tx.saleActivity.create({
              data: {
                saleId: id,
                actorId: actor.id,
                action: "PAYMENT_REVERSED",
                note: `Reversed Rs. ${orig.amount.toFixed(2)}: ${d.cancellationReason}`,
              },
            });
            return s;
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
        )
      );
      return apiSuccess(updated);
    }

    if (!d.amount) {
      return apiError("VALIDATION_ERROR", "Payment amount is required", 400);
    }

    const payAmt = new Prisma.Decimal(d.amount);
    if (payAmt.decimalPlaces() > 2) {
      return apiError("VALIDATION_ERROR", "Payment amount cannot have more than 2 decimal places", 400);
    }

    const updated = await runSerializableWithRetry(() =>
      db.$transaction(
        async (tx) => {
          const saleNow = await tx.sale.findUnique({ where: { id } });
          if (!saleNow) throw new DomainError("NOT_FOUND", "Sale not found", 404);
          if (actor.role === UserRole.STAFF && saleNow.assignedToId !== actor.id) {
            throw new DomainError("FORBIDDEN", "Access denied", 403);
          }
          if (saleNow.status === SaleStatus.CANCELLED) {
            throw new DomainError("INVALID_STATE", "Cancelled sales cannot be modified", 409);
          }
          if (d.idempotencyKey) {
            const existingKey = await tx.salePayment.findUnique({
              where: { idempotencyKey: d.idempotencyKey },
            });
            if (existingKey) {
              if (existingKey.saleId === id && existingKey.amount.eq(payAmt)) {
                return saleNow;
              }
              throw new DomainError("IDEMPOTENCY_CONFLICT", "Idempotency key reused with different payload", 409);
            }
          }
          const outstanding = saleNow.grandTotal.sub(saleNow.paidTotal);
          if (payAmt.gt(outstanding)) {
            throw new DomainError("OVERPAYMENT_REJECTED", "Payment exceeds outstanding balance", 400);
          }
          const nextPaid = saleNow.paidTotal.add(payAmt);
          const nextStatus = nextPaid.gte(saleNow.grandTotal)
            ? SaleStatus.PAID
            : SaleStatus.PARTIALLY_PAID;

          await tx.salePayment.create({
            data: {
              saleId: id,
              amount: payAmt,
              method: d.method || "CASH",
              reference: d.reference || null,
              idempotencyKey: d.idempotencyKey || null,
              notes: d.notes || null,
              actorId: actor.id,
            },
          });
          const s = await tx.sale.update({
            where: { id },
            data: {
              paidTotal: nextPaid,
              status: nextStatus,
            },
          });
          await tx.saleActivity.create({
            data: {
              saleId: id,
              actorId: actor.id,
              action: "PAYMENT_RECORDED",
              note: `Received Rs. ${payAmt.toFixed(2)} via ${d.method || "CASH"}`,
            },
          });
          return s;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    );

    return apiSuccess(updated);
  } catch (err) {
    if (err instanceof DomainError) {
      return apiError(err.code, err.message, err.status);
    }
    return apiError("INTERNAL_ERROR", "Failed to process sale update", 500);
  }
}
