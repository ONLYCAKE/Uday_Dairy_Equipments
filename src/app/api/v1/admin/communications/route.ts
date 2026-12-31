import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import {
  CommunicationChannel,
  CommunicationDirection,
  CommunicationStatus,
  UserRole,
} from "@prisma/client";
import { z } from "zod";

const createCommSchema = z.object({
  customerId: z.string().trim().min(1),
  enquiryId: z.string().trim().optional().nullable(),
  quotationId: z.string().trim().optional().nullable(),
  followUpId: z.string().trim().optional().nullable(),
  templateId: z.string().trim().optional().nullable(),
  channel: z.nativeEnum(CommunicationChannel),
  direction: z.nativeEnum(CommunicationDirection).default(CommunicationDirection.OUTGOING),
  status: z.nativeEnum(CommunicationStatus).default(CommunicationStatus.LOGGED),
  subject: z.string().trim().max(200).optional().nullable(),
  body: z.string().trim().min(1, "Message or note is required").max(4000),
  outcome: z.string().trim().max(120).optional().nullable(),
  durationMinutes: z.coerce.number().int().min(0).max(600).optional().nullable(),
});

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const customerId = req.nextUrl.searchParams.get("customerId")?.trim();
  const channel = req.nextUrl.searchParams.get("channel") as CommunicationChannel | null;

  const where = {
    ...(customerId ? { customerId } : {}),
    ...(channel ? { channel } : {}),
    ...(actor.role === UserRole.STAFF
      ? {
          customer: {
            OR: [
              { assignedToId: actor.id },
              { enquiries: { some: { assignedToId: actor.id } } },
            ],
          },
        }
      : {}),
  };

  const records = await db.communicationRecord.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      actor: { select: { id: true, name: true } },
      customer: { select: { id: true, name: true, normalizedPhone: true } },
    },
  });

  return apiSuccess(records);
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = createCommSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid communication record",
      400
    );
  }

  const d = parsed.data;
  const customer = await db.customer.findUnique({
    where: { id: d.customerId },
    include: { enquiries: { select: { assignedToId: true } } },
  });
  if (!customer) return apiError("NOT_FOUND", "Customer not found", 404);

  if (
    actor.role === UserRole.STAFF &&
    customer.assignedToId !== actor.id &&
    !customer.enquiries.some((e) => e.assignedToId === actor.id)
  ) {
    return apiError("FORBIDDEN", "Access denied to this customer", 403);
  }

  if (d.enquiryId) {
    const enq = await db.enquiry.findUnique({
      where: { id: d.enquiryId },
      select: { customerId: true },
    });
    if (!enq || enq.customerId !== d.customerId) {
      return apiError("VALIDATION_ERROR", "Enquiry does not belong to this customer", 400);
    }
  }
  if (d.quotationId) {
    const qt = await db.quotation.findUnique({
      where: { id: d.quotationId },
      select: { customerId: true },
    });
    if (!qt || qt.customerId !== d.customerId) {
      return apiError("VALIDATION_ERROR", "Quotation does not belong to this customer", 400);
    }
  }

  const record = await db.communicationRecord.create({
    data: {
      customerId: d.customerId,
      enquiryId: d.enquiryId || null,
      quotationId: d.quotationId || null,
      followUpId: d.followUpId || null,
      templateId: d.templateId || null,
      channel: d.channel,
      direction: d.direction,
      status: d.status,
      subject: d.subject || null,
      body: d.body,
      outcome: d.outcome || null,
      durationMinutes: d.durationMinutes ?? null,
      confirmedAt:
        d.status === CommunicationStatus.MANUALLY_SENT ? new Date() : null,
      actorId: actor.id,
    },
    include: {
      actor: { select: { id: true, name: true } },
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: `COMM_${d.channel}_${d.status}`,
      entity: "CommunicationRecord",
      entityId: record.id,
    },
  });

  return apiSuccess(record, undefined, 201);
}
