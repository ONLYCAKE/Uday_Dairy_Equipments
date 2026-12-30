import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { EnquiryStatus, EnquiryType, UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const sp = req.nextUrl.searchParams;
    const fromParam = sp.get("from");
    const toParam = sp.get("to");

    const where: Record<string, unknown> = {};
    if (actor.role === UserRole.STAFF) {
      where.assignedToId = actor.id;
    }
    if (fromParam || toParam) {
      where.createdAt = {
        ...(fromParam ? { gte: new Date(fromParam) } : {}),
        ...(toParam ? { lte: new Date(toParam) } : {}),
      };
    }

    const now = new Date();
    const openStatuses: EnquiryStatus[] = [
      "NEW",
      "CONTACTED",
      "QUOTED",
      "FOLLOW_UP",
      "RECEIVED",
      "ASSESSED",
      "IN_PROGRESS",
    ];

    const [
      total,
      newCount,
      quotedCount,
      wonCount,
      lostCount,
      serviceOpenCount,
      followUpDueCount,
      bySource,
    ] = await Promise.all([
      db.enquiry.count({ where }),
      db.enquiry.count({
        where: { ...where, status: { in: ["NEW", "RECEIVED"] } },
      }),
      db.enquiry.count({ where: { ...where, status: "QUOTED" } }),
      db.enquiry.count({ where: { ...where, status: "WON" } }),
      db.enquiry.count({ where: { ...where, status: "LOST" } }),
      db.enquiry.count({
        where: {
          ...where,
          type: EnquiryType.SERVICE,
          status: { in: ["RECEIVED", "ASSESSED", "IN_PROGRESS"] },
        },
      }),
      db.enquiry.count({
        where: {
          ...where,
          status: { in: openStatuses },
          nextFollowUpAt: { lte: now },
        },
      }),
      db.enquiry.groupBy({
        by: ["source"],
        where,
        _count: { _all: true },
      }),
    ]);

    return apiSuccess({
      total,
      newCount,
      quotedCount,
      wonCount,
      lostCount,
      serviceOpenCount,
      followUpDueCount,
      bySource: bySource.map((s) => ({ source: s.source, count: s._count._all })),
    });
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to load dashboard metrics", 500);
  }
}
