import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { EnquiryStatus, EnquiryType, Prisma, UserRole } from "@prisma/client";
import { generateEnquiryReference } from "@/lib/utils/format";
import { z } from "zod";

const createServiceSchema = z.object({
  customerId: z.string().trim().min(1),
  machineType: z.string().trim().min(2).max(120),
  brandModel: z.string().trim().max(120).optional().nullable(),
  issueText: z.string().trim().min(3, "Issue description is required").max(2000),
});

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  const status = sp.get("status") as EnquiryStatus | null;

  const where: Prisma.EnquiryWhereInput = {
    type: EnquiryType.SERVICE,
    ...(actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {}),
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" } },
            { customerName: { contains: q, mode: "insensitive" } },
            { customerPhone: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const items = await db.enquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      serviceRequest: true,
      assignedTo: { select: { id: true, name: true } },
    },
  });

  return apiSuccess(items);
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = createServiceSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid service request",
      400
    );
  }

  const d = parsed.data;
  const customer = await db.customer.findUnique({
    where: { id: d.customerId },
    select: {
      id: true,
      name: true,
      normalizedPhone: true,
      district: true,
      assignedToId: true,
      enquiries: { select: { assignedToId: true } },
    },
  });
  if (!customer) return apiError("NOT_FOUND", "Customer not found", 404);
  if (
    actor.role === UserRole.STAFF &&
    customer.assignedToId !== actor.id &&
    !customer.enquiries.some((e) => e.assignedToId === actor.id)
  ) {
    return apiError("FORBIDDEN", "Access denied to this customer", 403);
  }

  const reference = generateEnquiryReference();
  const created = await db.$transaction(async (tx) => {
    const enq = await tx.enquiry.create({
      data: {
        reference,
        customerId: customer.id,
        type: EnquiryType.SERVICE,
        customerName: customer.name,
        customerPhone: customer.normalizedPhone,
        customerDistrict: customer.district,
        requirement: d.issueText,
        source: "service_manual",
        status: EnquiryStatus.RECEIVED,
        assignedToId: actor.id,
        receiptNoticeVersion: "service_v1",
      },
    });

    await tx.serviceRequest.create({
      data: {
        enquiryId: enq.id,
        machineType: d.machineType,
        brandModel: d.brandModel || null,
        issueText: d.issueText,
      },
    });

    await tx.leadActivity.create({
      data: {
        enquiryId: enq.id,
        actorId: actor.id,
        action: "CREATED",
        toStatus: EnquiryStatus.RECEIVED,
        note: "Manual service request created",
      },
    });

    return enq;
  });

  return apiSuccess(created, undefined, 201);
}
