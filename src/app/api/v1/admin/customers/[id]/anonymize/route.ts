import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const customer = await db.customer.findUnique({ where: { id } });
  if (!customer) {
    return apiError("NOT_FOUND", "Customer not found", 404);
  }

  await db.$transaction(async (tx) => {
    await tx.customer.update({
      where: { id },
      data: {
        name: "[REDACTED]",
        normalizedPhone: `REDACTED-${id.slice(-6)}`,
        district: null,
        businessName: null,
        notes: null,
        marketingConsent: false,
      },
    });

    await tx.enquiry.updateMany({
      where: { customerId: id },
      data: {
        customerName: "[REDACTED]",
        customerPhone: `REDACTED-${id.slice(-6)}`,
        customerDistrict: null,
        businessName: null,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "CUSTOMER_PII_ANONYMIZED",
        entity: "Customer",
        entityId: id,
      },
    });
  });

  return apiSuccess({ anonymized: true, customerId: id });
}
