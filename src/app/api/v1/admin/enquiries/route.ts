import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { EnquiryStatus, EnquiryType, Prisma, UserRole } from "@prisma/client";
import { createPublicEnquiry } from "@/server/services/enquiry.service";
import { publicEnquirySchema } from "@/server/validation/enquiry";

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const sp = req.nextUrl.searchParams;
    const status = sp.get("status") as EnquiryStatus | null;
    const type = sp.get("type") as EnquiryType | null;
    const q = sp.get("q")?.trim();
    const page = Math.max(1, Number(sp.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(sp.get("limit") || "25")));

    const where: Prisma.EnquiryWhereInput = {};
    if (actor.role === UserRole.STAFF) {
      where.assignedToId = actor.id;
    }
    if (status) where.status = status;
    if (type) where.type = type;
    if (q) {
      where.OR = [
        { reference: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { customerPhone: { contains: q, mode: "insensitive" } },
        { customerDistrict: { contains: q, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      db.enquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          product: { select: { nameEn: true, slug: true } },
          assignedTo: { select: { id: true, name: true } },
        },
      }),
      db.enquiry.count({ where }),
    ]);

    return apiSuccess(items, { total, page, limit });
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to load enquiries", 500);
  }
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => null);
    const parsed = publicEnquirySchema.safeParse({
      ...body,
      receiptNoticeAccepted: true,
      source: body?.source || "offline_manual",
    });

    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid lead data", 400);
    }

    const result = await createPublicEnquiry(parsed.data);

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        action: "MANUAL_LEAD_CREATED",
        entity: "Enquiry",
        entityId: result.reference,
      },
    });

    return apiSuccess(result, undefined, 201);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to create manual lead", 500);
  }
}
