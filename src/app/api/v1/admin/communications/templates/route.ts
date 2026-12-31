import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth, requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { CommunicationChannel } from "@prisma/client";
import { DEFAULT_TEMPLATES } from "@/lib/communication/templates";
import { z } from "zod";

const templateSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  channel: z.nativeEnum(CommunicationChannel),
  subjectEn: z.string().trim().max(200).optional().nullable(),
  bodyEn: z.string().trim().min(2).max(2000),
  subjectGu: z.string().trim().max(200).optional().nullable(),
  bodyGu: z.string().trim().min(2).max(2000),
  active: z.boolean().default(true),
});

export async function GET() {
  const { errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const count = await db.communicationTemplate.count();
  if (count === 0) {
    await db.communicationTemplate.createMany({
      data: DEFAULT_TEMPLATES,
    });
  }

  const templates = await db.communicationTemplate.findMany({
    orderBy: { name: "asc" },
  });
  return apiSuccess(templates);
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = templateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid template",
      400
    );
  }

  const created = await db.communicationTemplate.create({
    data: {
      name: parsed.data.name,
      category: parsed.data.category,
      channel: parsed.data.channel,
      subjectEn: parsed.data.subjectEn || null,
      bodyEn: parsed.data.bodyEn,
      subjectGu: parsed.data.subjectGu || null,
      bodyGu: parsed.data.bodyGu,
      active: parsed.data.active,
      createdById: actor.id,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "TEMPLATE_CREATED",
      entity: "CommunicationTemplate",
      entityId: created.id,
    },
  });

  return apiSuccess(created, undefined, 201);
}

export async function PATCH(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = templateSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return apiError("VALIDATION_ERROR", "Valid template id and fields required", 400);
  }

  const updated = await db.communicationTemplate.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      category: parsed.data.category,
      channel: parsed.data.channel,
      subjectEn: parsed.data.subjectEn || null,
      bodyEn: parsed.data.bodyEn,
      subjectGu: parsed.data.subjectGu || null,
      bodyGu: parsed.data.bodyGu,
      active: parsed.data.active,
    },
  });

  return apiSuccess(updated);
}
