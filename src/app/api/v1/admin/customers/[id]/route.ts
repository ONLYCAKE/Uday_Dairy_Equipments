import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { UserRole } from "@prisma/client";
import { normalizePhone } from "@/lib/utils/format";
import { customerSchema } from "@/server/validation/customer";

async function getAuthorizedCustomer(id: string, actorId: string, role: UserRole) {
  const customer = await db.customer.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true } },
      enquiries: {
        select: { id: true, assignedToId: true },
      },
    },
  });
  if (!customer) return null;
  if (
    role === UserRole.STAFF &&
    customer.assignedToId !== actorId &&
    !customer.enquiries.some((e) => e.assignedToId === actorId)
  ) {
    return "FORBIDDEN" as const;
  }
  return customer;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const customer = await getAuthorizedCustomer(id, actor.id, actor.role);
  if (!customer) return apiError("NOT_FOUND", "Customer not found", 404);
  if (customer === "FORBIDDEN") return apiError("FORBIDDEN", "Access denied", 403);

  return apiSuccess(customer);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const existing = await getAuthorizedCustomer(id, actor.id, actor.role);
  if (!existing) return apiError("NOT_FOUND", "Customer not found", 404);
  if (existing === "FORBIDDEN") return apiError("FORBIDDEN", "Access denied", 403);

  const body = await req.json().catch(() => null);
  const parsed = customerSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid customer data",
      400
    );
  }

  const d = parsed.data;
  const normalizedPhone = normalizePhone(d.phone);
  const secondaryPhone = d.secondaryPhone
    ? normalizePhone(d.secondaryPhone)
    : null;
  const email = d.email ? d.email.toLowerCase() : null;

  if (normalizedPhone !== existing.normalizedPhone) {
    const dup = await db.customer.findFirst({
      where: { normalizedPhone, id: { not: id } },
      select: { id: true },
    });
    if (dup) {
      return apiError(
        "DUPLICATE_CUSTOMER",
        "Another customer already exists with this phone number.",
        409
      );
    }
  }

  const updated = await db.customer.update({
    where: { id },
    data: {
      name: d.name,
      normalizedPhone,
      secondaryPhone,
      email,
      district: d.district || null,
      city: d.city || null,
      address: d.address || null,
      gstin: d.gstin || null,
      businessName: d.businessName || null,
      buyerType: d.buyerType || null,
      preferredLanguage: d.preferredLanguage,
      preferredChannel: d.preferredChannel,
      leadSource: d.leadSource,
      ...(actor.role === UserRole.OWNER
        ? { assignedToId: d.assignedToId || null }
        : {}),
      notes: d.notes || null,
      marketingConsent: d.marketingConsent,
      ...(body && "relationshipStatus" in body ? { relationshipStatus: d.relationshipStatus } : {}),
      ...(body && "relationshipStartYear" in body
        ? { relationshipStartYear: d.relationshipStartYear ?? null }
        : {}),
      ...(body && "isStartYearApprox" in body ? { isStartYearApprox: d.isStartYearApprox } : {}),
      ...(body && "productInterests" in body
        ? { productInterests: d.productInterests || null }
        : {}),
      ...(body && "referredByCustomerId" in body && d.referredByCustomerId !== id
        ? { referredByCustomerId: d.referredByCustomerId || null }
        : {}),
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "CUSTOMER_UPDATED",
      entity: "Customer",
      entityId: id,
    },
  });

  return apiSuccess(updated);
}
