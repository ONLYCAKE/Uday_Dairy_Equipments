import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { EnquiryStatus, EnquiryType, Prisma, UserRole } from "@prisma/client";
import { normalizePhone, generateEnquiryReference } from "@/lib/utils/format";
import { z } from "zod";

const offlineEnquirySchema = z.object({
  existingCustomerId: z.string().trim().optional().or(z.literal("")),
  customerName: z.string().trim().min(2).max(120).optional(),
  customerPhone: z.string().trim().min(7).max(24).optional(),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  customerDistrict: z.string().trim().max(100).optional().or(z.literal("")),
  businessName: z.string().trim().max(160).optional().or(z.literal("")),
  buyerType: z.string().trim().max(60).optional().or(z.literal("")),
  source: z
    .enum([
      "indiamart",
      "phone",
      "whatsapp",
      "walk_in",
      "referral",
      "existing_customer",
      "other",
    ])
    .default("phone"),
  type: z.enum(["RETAIL", "WHOLESALE", "SERVICE", "GENERAL"]).default("RETAIL"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  assignedToId: z.string().trim().optional().or(z.literal("")),
  nextFollowUpAt: z.string().trim().optional().or(z.literal("")),
  requirement: z.string().trim().min(2, "Requirement is required").max(2000),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).default(1),
        freeText: z.string().trim().max(200).optional().or(z.literal("")),
      })
    )
    .optional(),
});

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const sp = req.nextUrl.searchParams;
    const status = sp.get("status") as EnquiryStatus | null;
    const type = sp.get("type") as EnquiryType | null;
    const q = sp.get("q")?.trim();
    const page = Math.max(1, Number(sp.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(sp.get("limit") || "25")));

    const where: Prisma.EnquiryWhereInput = {};
    if (actor.role === UserRole.STAFF) {
      where.assignedToId = actor.id;
    }
    if (status) where.status = status;
    if (type) where.type = type;
    if (q) {
      where.OR = [
        { reference: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { customerPhone: { contains: q, mode: "insensitive" } },
        { customerDistrict: { contains: q, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      db.enquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          product: { select: { nameEn: true, slug: true } },
          assignedTo: { select: { id: true, name: true } },
        },
      }),
      db.enquiry.count({ where }),
    ]);

    return apiSuccess(items, { total, page, limit });
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to load enquiries", 500);
  }
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => null);
    const parsed = offlineEnquirySchema.safeParse(body);

    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid offline enquiry data",
        400
      );
    }

    const d = parsed.data;
    const assignedToId =
      actor.role === UserRole.STAFF ? actor.id : d.assignedToId || actor.id;

    let customer: {
      id: string;
      name: string;
      normalizedPhone: string;
      district: string | null;
      businessName: string | null;
      buyerType: string | null;
      assignedToId: string | null;
    } | null = null;

    if (d.existingCustomerId) {
      customer = await db.customer.findUnique({
        where: { id: d.existingCustomerId },
        select: {
          id: true,
          name: true,
          normalizedPhone: true,
          district: true,
          businessName: true,
          buyerType: true,
          assignedToId: true,
        },
      });
      if (
        customer &&
        actor.role === UserRole.STAFF &&
        customer.assignedToId !== actor.id
      ) {
        return apiError("FORBIDDEN", "Customer is assigned to another staff member", 403);
      }
      if (!customer) {
        return apiError("NOT_FOUND", "Selected customer not found", 404);
      }
      if (
        actor.role === UserRole.STAFF &&
        customer.assignedToId &&
        customer.assignedToId !== actor.id
      ) {
        return apiError("FORBIDDEN", "Not authorized for this customer", 403);
      }
    } else {
      if (!d.customerName || !d.customerPhone) {
        return apiError(
          "VALIDATION_ERROR",
          "Customer name and phone are required for a new customer",
          400
        );
      }
      const normalizedPhone = normalizePhone(d.customerPhone);
      customer = await db.customer.findFirst({
        where: { normalizedPhone },
        select: {
          id: true,
          name: true,
          normalizedPhone: true,
          district: true,
          businessName: true,
          buyerType: true,
          assignedToId: true,
        },
      });
      if (
        customer &&
        actor.role === UserRole.STAFF &&
        customer.assignedToId !== actor.id
      ) {
        return apiError("FORBIDDEN", "Customer is assigned to another staff member", 403);
      }
      if (!customer) {
        customer = await db.customer.create({
          data: {
            name: d.customerName,
            normalizedPhone,
            email: d.customerEmail ? d.customerEmail.toLowerCase() : null,
            district: d.customerDistrict || null,
            businessName: d.businessName || null,
            buyerType: d.buyerType || null,
            leadSource: d.source,
            assignedToId,
          },
          select: {
            id: true,
            name: true,
            normalizedPhone: true,
            district: true,
            businessName: true,
            buyerType: true,
            assignedToId: true,
          },
        });
      }
    }

    const reference = generateEnquiryReference();
    const initialStatus =
      d.type === "SERVICE" ? EnquiryStatus.RECEIVED : EnquiryStatus.NEW;
    const primaryProductId =
      d.items && d.items.length === 1 ? d.items[0].productId : null;

    const enquiry = await db.$transaction(async (tx) => {
      const created = await tx.enquiry.create({
        data: {
          reference,
          customerId: customer!.id,
          type: d.type as EnquiryType,
          productId: primaryProductId,
          customerName: customer!.name,
          customerPhone: customer!.normalizedPhone,
          customerDistrict: d.customerDistrict || customer!.district,
          customerType: d.buyerType || customer!.buyerType,
          businessName: d.businessName || customer!.businessName,
          requirement: d.requirement,
          source: d.source,
          status: initialStatus,
          assignedToId,
          nextFollowUpAt: d.nextFollowUpAt
            ? new Date(d.nextFollowUpAt)
            : null,
          receiptNoticeVersion: "offline_v1",
        },
      });

      if (d.items && d.items.length > 0) {
        await tx.enquiryItem.createMany({
          data: d.items.map((item) => ({
            enquiryId: created.id,
            productId: item.productId,
            quantity: item.quantity,
            freeText: item.freeText || null,
          })),
        });
      }

      if (d.type === "SERVICE") {
        await tx.serviceRequest.create({
          data: {
            enquiryId: created.id,
            issueText: d.requirement,
          },
        });
      }

      await tx.leadActivity.create({
        data: {
          enquiryId: created.id,
          actorId: actor.id,
          action: "CREATED",
          toStatus: initialStatus,
          note: d.notes
            ? `Offline ${d.source} enquiry: ${d.notes}`
            : `Offline ${d.source} enquiry created`,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: "MANUAL_LEAD_CREATED",
          entity: "Enquiry",
          entityId: created.reference,
        },
      });

      return created;
    });

    return apiSuccess(enquiry, undefined, 201);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to create offline enquiry", 500);
  }
}
