import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { EnquiryStatus, EnquiryType, Prisma, UserRole } from "@prisma/client";
import { z } from "zod";

const SERVICE_STATUSES = [
  "RECEIVED",
  "ASSESSED",
  "IN_PROGRESS",
  "REFERRED",
  "RESOLVED",
  "CLOSED",
] as const;

const patchServiceSchema = z.object({
  status: z.enum(SERVICE_STATUSES).optional(),
  assignedToId: z.string().trim().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  equipmentId: z.string().trim().optional().nullable(),
  scheduledAt: z.string().datetime().optional().nullable(),
  diagnosis: z.string().trim().max(2000).optional().nullable(),
  workPerformed: z.string().trim().max(2000).optional().nullable(),
  sparePartsNotes: z.string().trim().max(2000).optional().nullable(),
  estimatedCost: z.coerce.number().min(0).max(10000000).optional().nullable(),
  finalCharge: z.coerce.number().min(0).max(10000000).optional().nullable(),
  resolution: z.string().trim().max(2000).optional().nullable(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const enquiry = await db.enquiry.findUnique({
    where: { id },
    include: {
      serviceRequest: true,
      customer: { select: { id: true, name: true, normalizedPhone: true, email: true } },
      assignedTo: { select: { id: true, name: true } },
      activities: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!enquiry || enquiry.type !== EnquiryType.SERVICE) {
    return apiError("NOT_FOUND", "Service request not found", 404);
  }
  if (actor.role === UserRole.STAFF && enquiry.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  return apiSuccess(enquiry);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const existing = await db.enquiry.findUnique({
    where: { id },
    include: { serviceRequest: true },
  });

  if (!existing || existing.type !== EnquiryType.SERVICE || !existing.serviceRequest) {
    return apiError("NOT_FOUND", "Service request not found", 404);
  }
  if (actor.role === UserRole.STAFF && existing.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  const body = await req.json().catch(() => null);
  const parsed = patchServiceSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid service update",
      400
    );
  }

  const d = parsed.data;
  if (d.equipmentId) {
    const eq = await db.customerEquipment.findUnique({
      where: { id: d.equipmentId },
      select: { customerId: true },
    });
    if (!eq || eq.customerId !== existing.customerId) {
      return apiError("VALIDATION_ERROR", "Equipment does not belong to this customer", 400);
    }
  }

  const updated = await db.$transaction(async (tx) => {
    const enq = await tx.enquiry.update({
      where: { id },
      data: {
        ...(d.status ? { status: d.status as EnquiryStatus } : {}),
        ...(actor.role === UserRole.OWNER && d.assignedToId !== undefined
          ? { assignedToId: d.assignedToId || null }
          : {}),
      },
    });

    await tx.serviceRequest.update({
      where: { enquiryId: id },
      data: {
        ...(d.priority ? { priority: d.priority } : {}),
        ...(d.equipmentId !== undefined ? { equipmentId: d.equipmentId || null } : {}),
        ...(d.scheduledAt !== undefined
          ? { scheduledAt: d.scheduledAt ? new Date(d.scheduledAt) : null }
          : {}),
        ...(d.diagnosis !== undefined ? { diagnosis: d.diagnosis || null } : {}),
        ...(d.workPerformed !== undefined ? { workPerformed: d.workPerformed || null } : {}),
        ...(d.sparePartsNotes !== undefined ? { sparePartsNotes: d.sparePartsNotes || null } : {}),
        ...(d.estimatedCost !== undefined
          ? {
              estimatedCost:
                d.estimatedCost !== null ? new Prisma.Decimal(d.estimatedCost) : null,
            }
          : {}),
        ...(d.finalCharge !== undefined
          ? {
              finalCharge:
                d.finalCharge !== null ? new Prisma.Decimal(d.finalCharge) : null,
            }
          : {}),
        ...(d.resolution !== undefined ? { resolution: d.resolution || null } : {}),
      },
    });

    await tx.leadActivity.create({
      data: {
        enquiryId: id,
        actorId: actor.id,
        action: d.status ? "STATUS_CHANGED" : "SERVICE_UPDATED",
        fromStatus: existing.status,
        toStatus: (d.status as EnquiryStatus) || existing.status,
        note: d.resolution || d.diagnosis || "Service details updated",
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "SERVICE_REQUEST_UPDATED",
        entity: "ServiceRequest",
        entityId: existing.serviceRequest!.id,
      },
    });

    return enq;
  });

  return apiSuccess(updated);
}
