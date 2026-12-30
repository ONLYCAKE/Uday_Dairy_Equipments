import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(10).max(128),
  role: z.nativeEnum(UserRole).default(UserRole.STAFF),
});

export async function GET() {
  const { errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      createdAt: true,
    },
  });
  return apiSuccess(users);
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid user details", 400);
  }

  const email = parsed.data.email.toLowerCase();
  const exists = await db.user.findUnique({ where: { email } });
  if (exists) {
    return apiError("CONFLICT", "Email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const created = await db.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      active: true,
    },
    select: { id: true, name: true, email: true, role: true, active: true },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "USER_CREATED",
      entity: "User",
      entityId: created.id,
    },
  });

  return apiSuccess(created, undefined, 201);
}
