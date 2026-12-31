import { db } from "@/server/db";
import { EnquiryStatus, EnquiryType, PublicationStatus } from "@prisma/client";
import { PublicEnquiryInput } from "@/server/validation/enquiry";
import {
  generateEnquiryReference,
  hashPayload,
  normalizePhone,
} from "@/lib/utils/format";

export class IdempotencyConflictError extends Error {
  constructor() {
    super("Idempotency key reused with different payload");
  }
}

export class InvalidProductError extends Error {
  constructor() {
    super("Selected product is no longer available. Please refresh or submit a general enquiry.");
  }
}

export async function createPublicEnquiry(input: PublicEnquiryInput) {
  const requestHash = hashPayload({
    type: input.type,
    name: input.name,
    phone: input.phone,
    district: input.district,
    customerType: input.customerType || "",
    businessName: input.businessName || "",
    requirement: input.requirement || "",
    productId: input.productId || "",
    items: input.type === "WHOLESALE" ? input.items || [] : [],
    machineType: input.type === "SERVICE" ? input.machineType || "" : "",
    brandModel: input.type === "SERVICE" ? input.brandModel || "" : "",
    issueText: input.type === "SERVICE" ? input.issueText : "",
    marketingConsent: Boolean(input.marketingConsent),
  });

  if (input.idempotencyKey) {
    const existing = await db.enquiry.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      select: { reference: true, requestHash: true },
    });

    if (existing) {
      if (existing.requestHash !== requestHash) {
        throw new IdempotencyConflictError();
      }
      return { reference: existing.reference, deduplicated: true };
    }
  }

  // Trust product selection only if published (and category published, not HOLD)
  let verifiedProductId: string | null = null;
  if (input.productId) {
    const prod = await db.product.findFirst({
      where: {
        id: input.productId,
        publicationStatus: PublicationStatus.PUBLISHED,
        category: { status: PublicationStatus.PUBLISHED },
        NOT: { sku: "UDE-P37" },
      },
      select: { id: true },
    });
    if (!prod) {
      throw new InvalidProductError();
    }
    verifiedProductId = prod.id;
  }

  // Validate all wholesale item productIds against published products
  if (input.type === "WHOLESALE" && input.items && input.items.length > 0) {
    const itemProductIds = input.items
      .map((i) => i.productId)
      .filter((id): id is string => Boolean(id && id.trim().length > 0));
    if (itemProductIds.length > 0) {
      const validProducts = await db.product.findMany({
        where: {
          id: { in: itemProductIds },
          publicationStatus: PublicationStatus.PUBLISHED,
          category: { status: PublicationStatus.PUBLISHED },
          NOT: { sku: "UDE-P37" },
        },
        select: { id: true },
      });
      const validSet = new Set(validProducts.map((p) => p.id));
      for (const pid of itemProductIds) {
        if (!validSet.has(pid)) {
          throw new InvalidProductError();
        }
      }
    }
  }

  const normalizedPhone = normalizePhone(input.phone);
  const initialStatus: EnquiryStatus =
    input.type === EnquiryType.SERVICE ? EnquiryStatus.RECEIVED : EnquiryStatus.NEW;
  const reference = generateEnquiryReference();

  try {
    const result = await db.$transaction(async (tx) => {
    // Match customer by normalizedPhone (no unsafe auto-merge by name)
    let customer = await tx.customer.findFirst({
      where: { normalizedPhone },
      orderBy: { createdAt: "asc" },
    });

    const locationLabel =
      [input.district, input.stateName, input.country].filter(Boolean).join(", ") || null;

    if (!customer) {
      customer = await tx.customer.create({
        data: {
          name: input.name,
          normalizedPhone,
          email: input.email || null,
          preferredChannel: input.preferredChannel || null,
          city: input.district || null,
          district: locationLabel,
          buyerType: input.customerType || null,
          businessName: input.businessName || null,
          marketingConsent: Boolean(input.marketingConsent),
        },
      });
    } else if (input.email || input.preferredChannel || locationLabel) {
      customer = await tx.customer.update({
        where: { id: customer.id },
        data: {
          ...(input.email && !customer.email ? { email: input.email } : {}),
          ...(input.preferredChannel ? { preferredChannel: input.preferredChannel } : {}),
          ...(input.district && !customer.city ? { city: input.district } : {}),
          ...(locationLabel && !customer.district ? { district: locationLabel } : {}),
        },
      });
    }

    const enquiry = await tx.enquiry.create({
      data: {
        reference,
        customerId: customer.id,
        type: input.type,
        productId: verifiedProductId,
        customerName: input.name,
        customerPhone: normalizedPhone,
        customerDistrict: locationLabel,
        customerType: input.customerType || null,
        businessName: input.businessName || null,
        requirement: input.requirement || null,
        source: input.source || "website",
        campaign: input.campaign || null,
        idempotencyKey: input.idempotencyKey || null,
        requestHash,
        status: initialStatus,
        receiptNoticeVersion: "v1",
      },
    });

    if (input.type === "WHOLESALE" && input.items && input.items.length > 0) {
      await tx.enquiryItem.createMany({
        data: input.items.map((item) => ({
          enquiryId: enquiry.id,
          productId: item.productId || null,
          freeText: item.freeText || null,
          quantity: item.quantity ?? null,
          quantityUnit: item.quantityUnit || null,
        })),
      });
    }

    if (input.type === "SERVICE") {
      await tx.serviceRequest.create({
        data: {
          enquiryId: enquiry.id,
          machineType: input.machineType || null,
          brandModel: input.brandModel || null,
          issueText: input.issueText,
        },
      });
    }

    await tx.leadActivity.create({
      data: {
        enquiryId: enquiry.id,
        action: "CREATED",
        toStatus: initialStatus,
        note: `Enquiry submitted via ${input.source || "website"}`,
      },
    });

    await tx.notificationOutbox.create({
      data: {
        enquiryId: enquiry.id,
        channel: "email",
        event: "ENQUIRY_CREATED",
      },
    });

    return { reference: enquiry.reference, deduplicated: false };
    });

    return result;
  } catch (err: unknown) {
    if (
      input.idempotencyKey &&
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "P2002"
    ) {
      const existing = await db.enquiry.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
        select: { reference: true, requestHash: true },
      });
      if (existing) {
        if (existing.requestHash !== requestHash) {
          throw new IdempotencyConflictError();
        }
        return { reference: existing.reference, deduplicated: true };
      }
    }
    throw err;
  }
}
