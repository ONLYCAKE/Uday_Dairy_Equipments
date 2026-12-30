import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

const patchUserSchema = z.object({
  active: z.boolean().optional(),
  role: z.nativeEnum(UserRole).optional(),
  password: z.string().min(10).max(128).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid user update", 400);
  }

  const target = await db.user.findUnique({ where: { id } });
  if (!target) {
    return apiError("NOT_FOUND", "User not found", 404);
  }

  // Protect last active owner
  if (
    target.role === UserRole.OWNER &&
    target.active &&
    (parsed.data.active === false || parsed.data.role === UserRole.STAFF)
  ) {
    const activeOwners = await db.user.count({
      where: { role: UserRole.OWNER, active: true },
    });
    if (activeOwners <= 1) {
      return apiError(
        "LAST_OWNER_PROTECTED",
        "Cannot deactivate or demote the last active owner.",
        400
      );
    }
  }

  const updateData: { active?: boolean; role?: UserRole; passwordHash?: string } = {};
  if (parsed.data.active !== undefined) updateData.active = parsed.data.active;
  if (parsed.data.role !== undefined) updateData.role = parsed.data.role;
  if (parsed.data.password) {
    updateData.passwordHash = await bcrypt.hash(parsed.data.password, 12);
  }

  const updated = await db.user.update({
    where: { id },
    data: updateData,
    select: { id: true, name: true, email: true, role: true, active: true },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "USER_UPDATED",
      entity: "User",
      entityId: id,
    },
  });

  return apiSuccess(updated);
}
