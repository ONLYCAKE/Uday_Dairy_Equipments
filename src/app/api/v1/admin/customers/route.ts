import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiSuccess } from "@/server/http";
import { UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const where = {
    ...(actor.role === UserRole.STAFF
      ? { enquiries: { some: { assignedToId: actor.id } } }
      : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { normalizedPhone: { contains: q, mode: "insensitive" as const } },
            { district: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const customers = await db.customer.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      _count: { select: { enquiries: true } },
    },
  });

  return apiSuccess(customers);
}
