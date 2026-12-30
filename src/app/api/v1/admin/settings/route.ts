import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { z } from "zod";

const ALLOWED_KEYS = new Set([
  "business_name",
  "phone_primary",
  "phone_secondary",
  "address",
  "gstin",
  "whatsapp_number",
  "business_hours",
  "email_public",
  "established_year",
]);

const updateSchema = z.object({
  key: z.string().refine((k) => ALLOWED_KEYS.has(k), "Setting key not allowed"),
  value: z.string().trim().max(500),
  verified: z.boolean(),
});

export async function GET() {
  const { errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const settings = await db.siteSettings.findMany({ orderBy: { key: "asc" } });
  return apiSuccess(settings);
}

export async function PATCH(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid setting update", 400);
  }

  const updated = await db.siteSettings.upsert({
    where: { key: parsed.data.key },
    update: {
      value: parsed.data.value,
      verified: parsed.data.verified,
      updatedBy: actor.id,
    },
    create: {
      key: parsed.data.key,
      value: parsed.data.value,
      verified: parsed.data.verified,
      updatedBy: actor.id,
    },
  });

  return apiSuccess(updated);
}
