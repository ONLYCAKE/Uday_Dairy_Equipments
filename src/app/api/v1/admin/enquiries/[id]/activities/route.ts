import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { UserRole } from "@prisma/client";
import { z } from "zod";

const noteSchema = z.object({
  note: z.string().trim().min(1, "Note cannot be empty").max(2000),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const enquiry = await db.enquiry.findUnique({ where: { id } });
  if (!enquiry) return apiError("NOT_FOUND", "Enquiry not found", 404);

  if (actor.role === UserRole.STAFF && enquiry.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  const body = await req.json().catch(() => null);
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Note is required", 400);
  }

  const activity = await db.leadActivity.create({
    data: {
      enquiryId: id,
      actorId: actor.id,
      action: "NOTE_ADDED",
      note: parsed.data.note,
    },
  });

  return apiSuccess(activity, undefined, 201);
}
