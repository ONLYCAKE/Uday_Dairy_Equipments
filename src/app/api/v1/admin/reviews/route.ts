import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { z } from "zod";

const createReviewSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  location: z.string().trim().max(120).optional().nullable(),
  productName: z.string().trim().max(160).optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5),
  reviewTextEn: z.string().trim().max(1000).optional().nullable(),
  reviewTextGu: z.string().trim().max(1000).optional().nullable(),
  source: z.string().trim().max(60).default("IndiaMART"),
  sourceUrl: z.string().trim().url().optional().nullable(),
  isApproved: z.boolean().default(false),
});

export async function GET() {
  const { errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const reviews = await db.customerReview.findMany({
    orderBy: { createdAt: "desc" },
  });
  return apiSuccess(reviews);
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid review data", 400);
  }

  const created = await db.customerReview.create({ data: parsed.data });
  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "REVIEW_CREATED",
      entity: "CustomerReview",
      entityId: created.id,
    },
  });
  return apiSuccess(created, undefined, 201);
}

export async function PATCH(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const id = String(body?.id || "");
  if (!id) return apiError("VALIDATION_ERROR", "Review ID required", 400);

  const updated = await db.customerReview.update({
    where: { id },
    data: { isApproved: Boolean(body?.isApproved) },
  });
  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "REVIEW_UPDATED",
      entity: "CustomerReview",
      entityId: id,
    },
  });
  return apiSuccess(updated);
}
