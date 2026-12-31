import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { UserRole } from "@prisma/client";
import { z } from "zod";

const activitySchema = z.object({
  action: z.enum(["CALL_LOGGED", "WHATSAPP_LOGGED", "EMAIL_LOGGED", "NOTE_ADDED"]),
  note: z.string().trim().min(1, "Note is required").max(1000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const customer = await db.customer.findUnique({
    where: { id },
    include: { enquiries: { select: { assignedToId: true } } },
  });

  if (!customer) return apiError("NOT_FOUND", "Customer not found", 404);
  if (
    actor.role === UserRole.STAFF &&
    customer.assignedToId !== actor.id &&
    !customer.enquiries.some((e) => e.assignedToId === actor.id)
  ) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  const body = await req.json().catch(() => null);
  const parsed = activitySchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid activity",
      400
    );
  }

  const log = await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: parsed.data.action,
      entity: "Customer",
      entityId: id,
      redactedMetadata: parsed.data.note,
    },
    include: { actor: { select: { name: true } } },
  });

  return apiSuccess(log, undefined, 201);
}
