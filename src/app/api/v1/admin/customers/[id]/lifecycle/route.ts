import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { CustomerLifecycle } from "@prisma/client";
import { z } from "zod";

const lifecycleSchema = z.object({
  lifecycleStatus: z.nativeEnum(CustomerLifecycle),
  reason: z.string().trim().max(500).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const existing = await db.customer.findUnique({ where: { id } });
  if (!existing) return apiError("NOT_FOUND", "Customer not found", 404);

  const body = await req.json().catch(() => null);
  const parsed = lifecycleSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid lifecycle request", 400);
  }

  const { lifecycleStatus, reason } = parsed.data;
  if (lifecycleStatus === CustomerLifecycle.ARCHIVED && (!reason || reason.length < 2)) {
    return apiError("VALIDATION_ERROR", "Archive reason is required", 400);
  }

  const updated = await db.customer.update({
    where: { id },
    data: {
      lifecycleStatus,
      archivedAt: lifecycleStatus === CustomerLifecycle.ARCHIVED ? new Date() : null,
      archivedReason: lifecycleStatus === CustomerLifecycle.ARCHIVED ? reason : null,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: `CUSTOMER_LIFECYCLE_${lifecycleStatus}`,
      entity: "Customer",
      entityId: id,
      redactedMetadata: reason || null,
    },
  });

  return apiSuccess(updated);
}
