import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { Prisma, UserRole } from "@prisma/client";
import { normalizePhone } from "@/lib/utils/format";
import { customerSchema } from "@/server/validation/customer";

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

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

  const existing = await db.customer.findFirst({
    where: {
      OR: [
        { normalizedPhone },
        ...(email ? [{ email }] : []),
      ],
    },
    select: { id: true },
  });

  if (existing) {
    return apiError(
      "DUPLICATE_CUSTOMER",
      "A customer with this phone number or email already exists.",
      409
    );
  }

  const assignedToId =
    actor.role === UserRole.STAFF ? actor.id : d.assignedToId || null;

  const created = await db.customer.create({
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
      assignedToId,
      notes: d.notes || null,
      marketingConsent: d.marketingConsent,
      relationshipStatus: d.relationshipStatus,
      relationshipStartYear: d.relationshipStartYear ?? null,
      isStartYearApprox: d.isStartYearApprox,
      productInterests: d.productInterests || null,
      referredByCustomerId: d.referredByCustomerId || null,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "CUSTOMER_CREATED",
      entity: "Customer",
      entityId: created.id,
    },
  });

  return apiSuccess(created, undefined, 201);
}

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  const buyerType = sp.get("buyerType")?.trim();
  const leadSource = sp.get("leadSource")?.trim();
  const district = sp.get("district")?.trim();
  const assignedToId = sp.get("assignedToId")?.trim();
  const lifecycleStatus = sp.get("lifecycleStatus")?.trim();
  const page = Math.max(1, Number(sp.get("page") || "1"));
  const limit = Math.min(100, Math.max(1, Number(sp.get("limit") || "25")));

  const andConditions: Prisma.CustomerWhereInput[] = [];

  if (actor.role === UserRole.STAFF) {
    andConditions.push({
      OR: [
        { assignedToId: actor.id },
        { enquiries: { some: { assignedToId: actor.id } } },
      ],
    });
  }

  if (q) {
    andConditions.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { businessName: { contains: q, mode: "insensitive" } },
        { normalizedPhone: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { district: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  if (buyerType) andConditions.push({ buyerType });
  if (leadSource) andConditions.push({ leadSource });
  if (district) {
    andConditions.push({
      district: { contains: district, mode: "insensitive" },
    });
  }
  if (assignedToId && actor.role === UserRole.OWNER) {
    andConditions.push({ assignedToId });
  }
  if (lifecycleStatus === "ARCHIVED" || lifecycleStatus === "INACTIVE" || lifecycleStatus === "ACTIVE") {
    andConditions.push({ lifecycleStatus });
  } else if (lifecycleStatus !== "ALL") {
    andConditions.push({ lifecycleStatus: { not: "ARCHIVED" } });
  }

  const where: Prisma.CustomerWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const [customers, total] = await Promise.all([
    db.customer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        assignedTo: { select: { id: true, name: true } },
        _count: { select: { enquiries: true } },
      },
    }),
    db.customer.count({ where }),
  ]);

  return apiSuccess(customers, { total, page, limit });
}
