import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth, requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { QuotationStatus, UserRole } from "@prisma/client";
import { z } from "zod";

const patchQuotationSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SHARE"),
    channel: z.enum(["whatsapp", "email"]),
  }),
  z.object({
    action: z.literal("DECISION"),
    decision: z.enum(["ACCEPTED", "REJECTED"]),
    reason: z.string().trim().max(500).optional(),
  }),
]);

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const quotation = await db.quotation.findUnique({ where: { id } });
  if (!quotation) return apiError("NOT_FOUND", "Quotation not found", 404);

  if (quotation.status !== QuotationStatus.DRAFT) {
    return apiError("INVALID_STATE", "Only DRAFT quotations can be approved", 400);
  }
  if (quotation.taxMode === "UNCONFIRMED") {
    return apiError(
      "UNCONFIRMED_TAX",
      "Confirm tax mode (CGST+SGST or IGST) before approving quotation",
      400
    );
  }

  const approved = await db.$transaction(async (tx) => {
    const updated = await tx.quotation.update({
      where: { id },
      data: {
        status: QuotationStatus.APPROVED,
        approvedById: actor.id,
        approvedAt: new Date(),
      },
    });
    await tx.quotationActivity.create({
      data: {
        quotationId: id,
        actorId: actor.id,
        action: "APPROVED",
        fromStatus: QuotationStatus.DRAFT,
        toStatus: QuotationStatus.APPROVED,
        note: "Approved by owner",
      },
    });
    return updated;
  });

  return apiSuccess(approved);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const rawBody = await req.json().catch(() => null);
  const parsed = patchQuotationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid quotation action payload", 400);
  }
  const body = parsed.data;

  const quotation = await db.quotation.findUnique({ where: { id } });
  if (!quotation) return apiError("NOT_FOUND", "Quotation not found", 404);
  if (actor.role === UserRole.STAFF && quotation.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied to this quotation", 403);
  }

  if (body.action === "SHARE") {
    if (
      quotation.status !== QuotationStatus.APPROVED &&
      quotation.status !== QuotationStatus.SENT &&
      quotation.status !== QuotationStatus.NEGOTIATION
    ) {
      return apiError("INVALID_STATE", "Only approved quotations can be shared", 400);
    }
    const nextStatus =
      quotation.status === QuotationStatus.APPROVED
        ? QuotationStatus.SENT
        : quotation.status;

    const updated = await db.$transaction(async (tx) => {
      const res = await tx.quotation.update({
        where: { id },
        data: { status: nextStatus },
      });
      await tx.quotationActivity.create({
        data: {
          quotationId: id,
          actorId: actor.id,
          action: "SHARED_MANUALLY",
          fromStatus: quotation.status,
          toStatus: nextStatus,
          note: `Confirmed manual share via ${body.channel}`,
        },
      });
      return res;
    });
    return apiSuccess(updated);
  }

  if (body.action === "DECISION") {
    if (
      quotation.status !== QuotationStatus.APPROVED &&
      quotation.status !== QuotationStatus.SENT &&
      quotation.status !== QuotationStatus.NEGOTIATION
    ) {
      return apiError(
        "INVALID_STATE",
        "Customer decision can only be recorded after approval",
        400
      );
    }
    const updated = await db.$transaction(async (tx) => {
      const res = await tx.quotation.update({
        where: { id },
        data: {
          status: body.decision,
          decisionReason: body.reason || null,
          decisionAt: new Date(),
        },
      });
      await tx.quotationActivity.create({
        data: {
          quotationId: id,
          actorId: actor.id,
          action: `CUSTOMER_${body.decision}`,
          fromStatus: quotation.status,
          toStatus: body.decision,
          note: body.reason || null,
        },
      });
      return res;
    });
    return apiSuccess(updated);
  }
}
