import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { UserRole } from "@prisma/client";
import { z } from "zod";

const equipmentSchema = z.object({
  equipmentName: z.string().trim().min(2, "Equipment name is required").max(160),
  category: z.string().trim().min(2, "Category is required").max(80),
  brandModel: z.string().trim().max(120).optional().nullable(),
  serialNumber: z.string().trim().max(80).optional().nullable(),
  capacitySpec: z.string().trim().max(160).optional().nullable(),
  purchasedFromUday: z.boolean().default(true),
  warrantyNotes: z.string().trim().max(500).optional().nullable(),
  condition: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

async function checkCustomerAccess(customerId: string, actorId: string, role: UserRole) {
  const customer = await db.customer.findUnique({
    where: { id: customerId },
    include: { enquiries: { select: { assignedToId: true } } },
  });
  if (!customer) return "NOT_FOUND" as const;
  if (
    role === UserRole.STAFF &&
    customer.assignedToId !== actorId &&
    !customer.enquiries.some((e) => e.assignedToId === actorId)
  ) {
    return "FORBIDDEN" as const;
  }
  return "OK" as const;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const access = await checkCustomerAccess(id, actor.id, actor.role);
  if (access === "NOT_FOUND") return apiError("NOT_FOUND", "Customer not found", 404);
  if (access === "FORBIDDEN") return apiError("FORBIDDEN", "Access denied", 403);

  const items = await db.customerEquipment.findMany({
    where: { customerId: id },
    orderBy: { createdAt: "desc" },
  });
  return apiSuccess(items);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const access = await checkCustomerAccess(id, actor.id, actor.role);
  if (access === "NOT_FOUND") return apiError("NOT_FOUND", "Customer not found", 404);
  if (access === "FORBIDDEN") return apiError("FORBIDDEN", "Access denied", 403);

  const body = await req.json().catch(() => null);
  const parsed = equipmentSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid equipment data",
      400
    );
  }

  const d = parsed.data;
  const created = await db.customerEquipment.create({
    data: {
      customerId: id,
      equipmentName: d.equipmentName,
      category: d.category,
      brandModel: d.brandModel || null,
      serialNumber: d.serialNumber || null,
      capacitySpec: d.capacitySpec || null,
      purchasedFromUday: d.purchasedFromUday,
      warrantyNotes: d.warrantyNotes || null,
      condition: d.condition || null,
      notes: d.notes || null,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "EQUIPMENT_ADDED",
      entity: "CustomerEquipment",
      entityId: created.id,
    },
  });

  return apiSuccess(created, undefined, 201);
}

const patchEquipmentSchema = equipmentSchema.extend({
  equipmentId: z.string().trim().min(1),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const access = await checkCustomerAccess(id, actor.id, actor.role);
  if (access === "NOT_FOUND") return apiError("NOT_FOUND", "Customer not found", 404);
  if (access === "FORBIDDEN") return apiError("FORBIDDEN", "Access denied", 403);

  const body = await req.json().catch(() => null);
  const parsed = patchEquipmentSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid equipment update",
      400
    );
  }

  const d = parsed.data;
  const existing = await db.customerEquipment.findUnique({
    where: { id: d.equipmentId },
    select: { customerId: true },
  });
  if (!existing || existing.customerId !== id) {
    return apiError("NOT_FOUND", "Equipment not found for this customer", 404);
  }

  const updated = await db.customerEquipment.update({
    where: { id: d.equipmentId },
    data: {
      equipmentName: d.equipmentName,
      category: d.category,
      brandModel: d.brandModel || null,
      serialNumber: d.serialNumber || null,
      capacitySpec: d.capacitySpec || null,
      purchasedFromUday: d.purchasedFromUday,
      warrantyNotes: d.warrantyNotes || null,
      condition: d.condition || null,
      notes: d.notes || null,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "EQUIPMENT_UPDATED",
      entity: "CustomerEquipment",
      entityId: updated.id,
    },
  });

  return apiSuccess(updated);
}
