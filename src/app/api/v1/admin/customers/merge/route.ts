import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { CustomerLifecycle } from "@prisma/client";
import { z } from "zod";

const mergeSchema = z.object({
  sourceId: z.string().trim().min(1),
  targetId: z.string().trim().min(1),
  reason: z.string().trim().min(2, "Merge reason is required").max(500),
});

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = mergeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid merge request",
      400
    );
  }

  const { sourceId, targetId, reason } = parsed.data;
  if (sourceId === targetId) {
    return apiError("VALIDATION_ERROR", "Cannot merge a customer into itself", 400);
  }

  const [source, target] = await Promise.all([
    db.customer.findUnique({ where: { id: sourceId } }),
    db.customer.findUnique({ where: { id: targetId } }),
  ]);

  if (!source || !target) {
    return apiError("NOT_FOUND", "Source or target customer not found", 404);
  }
  if (source.mergedIntoId) {
    return apiError("INVALID_STATE", "Source customer is already merged", 409);
  }
  if (target.mergedIntoId) {
    return apiError("INVALID_STATE", "Target customer is already merged", 409);
  }

  await db.$transaction(async (tx) => {
    await tx.enquiry.updateMany({ where: { customerId: sourceId }, data: { customerId: targetId } });
    await tx.quotation.updateMany({ where: { customerId: sourceId }, data: { customerId: targetId } });
    await tx.followUpTask.updateMany({ where: { customerId: sourceId }, data: { customerId: targetId } });
    await tx.communicationRecord.updateMany({ where: { customerId: sourceId }, data: { customerId: targetId } });
    await tx.customerEquipment.updateMany({ where: { customerId: sourceId }, data: { customerId: targetId } });
    await tx.sale.updateMany({ where: { customerId: sourceId }, data: { customerId: targetId } });

    await tx.customer.update({
      where: { id: sourceId },
      data: {
        lifecycleStatus: CustomerLifecycle.ARCHIVED,
        archivedAt: new Date(),
        archivedReason: `Merged into ${targetId}: ${reason}`,
        mergedIntoId: targetId,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "CUSTOMER_MERGED",
        entity: "Customer",
        entityId: targetId,
        redactedMetadata: `Merged ${sourceId} into ${targetId}: ${reason}`,
      },
    });
  });

  return apiSuccess({ mergedSourceId: sourceId, targetId });
}
