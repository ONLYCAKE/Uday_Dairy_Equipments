import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { EnquiryStatus, UserRole } from "@prisma/client";
import { isValidStatusForType } from "@/server/validation/enquiry";
import { z } from "zod";

const patchEnquirySchema = z.object({
  status: z.nativeEnum(EnquiryStatus).optional(),
  assignedToId: z.string().trim().max(64).nullable().optional(),
  nextFollowUpAt: z.string().datetime().nullable().optional(),
  offlineQuoteReference: z.string().trim().max(120).nullable().optional(),
  outcomeReason: z.string().trim().max(500).nullable().optional(),
  note: z.string().trim().max(2000).nullable().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const enquiry = await db.enquiry.findUnique({
    where: { id },
    include: {
      customer: true,
      product: { select: { id: true, nameEn: true, slug: true } },
      items: { include: { product: { select: { nameEn: true } } } },
      serviceRequest: true,
      assignedTo: { select: { id: true, name: true, email: true } },
      activities: {
        orderBy: { createdAt: "desc" },
        include: { actor: { select: { name: true } } },
      },
      notifications: true,
    },
  });

  if (!enquiry) return apiError("NOT_FOUND", "Enquiry not found", 404);
  if (actor.role === UserRole.STAFF && enquiry.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied to this enquiry", 403);
  }

  return apiSuccess(enquiry);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const enquiry = await db.enquiry.findUnique({ where: { id } });
  if (!enquiry) return apiError("NOT_FOUND", "Enquiry not found", 404);

  if (actor.role === UserRole.STAFF && enquiry.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied to this enquiry", 403);
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = patchEnquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid enquiry update payload", 400);
  }
  const body = parsed.data;

  // Only OWNER can reassign leads
  if (body.assignedToId !== undefined && actor.role !== UserRole.OWNER) {
    return apiError("FORBIDDEN", "Only owner can assign enquiries", 403);
  }

  const nextStatus = body.status as EnquiryStatus | undefined;
  if (nextStatus && !isValidStatusForType(enquiry.type, nextStatus)) {
    return apiError(
      "INVALID_STATUS",
      `Status ${nextStatus} is not valid for ${enquiry.type} enquiry`,
      400
    );
  }

  const updated = await db.$transaction(async (tx) => {
    const res = await tx.enquiry.update({
      where: { id },
      data: {
        ...(nextStatus ? { status: nextStatus } : {}),
        ...(body.assignedToId !== undefined ? { assignedToId: body.assignedToId || null } : {}),
        ...(body.nextFollowUpAt !== undefined
          ? { nextFollowUpAt: body.nextFollowUpAt ? new Date(body.nextFollowUpAt) : null }
          : {}),
        ...(body.offlineQuoteReference !== undefined
          ? { offlineQuoteReference: body.offlineQuoteReference }
          : {}),
        ...(body.outcomeReason !== undefined ? { outcomeReason: body.outcomeReason } : {}),
      },
    });

    if (nextStatus && nextStatus !== enquiry.status) {
      await tx.leadActivity.create({
        data: {
          enquiryId: id,
          actorId: actor.id,
          action: "STATUS_CHANGED",
          fromStatus: enquiry.status,
          toStatus: nextStatus,
          note: body.note || null,
        },
      });
    }

    return res;
  });

  return apiSuccess(updated);
}
