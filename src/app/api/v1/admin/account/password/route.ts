import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import bcrypt from "bcryptjs";
import { z } from "zod";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: z.string().min(10, "New password must be at least 10 characters").max(72),
});

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid password payload", 400);
  }

  const user = await db.user.findUnique({ where: { id: actor.id } });
  if (!user || !user.active) {
    return apiError("UNAUTHORIZED", "Account unavailable", 401);
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return apiError("INVALID_CREDENTIALS", "Current password is incorrect", 401);
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await db.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: actor.id },
      data: { passwordHash },
    });
    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "PASSWORD_CHANGED",
        entity: "User",
        entityId: actor.id,
      },
    });
  });

  return apiSuccess({ changed: true });
}
