import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { deleteStoredImage } from "@/server/storage";
import { z } from "zod";

const patchMediaSchema = z.object({
  altEn: z.string().trim().min(2).max(200).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  isApproved: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; mediaId: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id, mediaId } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = patchMediaSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid media update", 400);
  }

  const existing = await db.productMedia.findFirst({
    where: { id: mediaId, productId: id },
  });
  if (!existing) {
    return apiError("NOT_FOUND", "Media not found", 404);
  }

  const updated = await db.productMedia.update({
    where: { id: mediaId },
    data: parsed.data,
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "MEDIA_UPDATED",
      entity: "ProductMedia",
      entityId: mediaId,
    },
  });

  return apiSuccess(updated);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; mediaId: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id, mediaId } = await context.params;
  const existing = await db.productMedia.findFirst({
    where: { id: mediaId, productId: id },
  });
  if (!existing) {
    return apiError("NOT_FOUND", "Media not found", 404);
  }

  await db.productMedia.delete({ where: { id: mediaId } });
  await deleteStoredImage(existing.providerKey);

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "MEDIA_DELETED",
      entity: "ProductMedia",
      entityId: mediaId,
    },
  });

  return apiSuccess({ deleted: true });
}
