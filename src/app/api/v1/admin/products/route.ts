import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { productInputSchema } from "@/server/validation/catalogue";
import { PublicationStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  try {
    const status = req.nextUrl.searchParams.get("status") as PublicationStatus | null;
    const products = await db.product.findMany({
      where: status ? { publicationStatus: status } : undefined,
      orderBy: { updatedAt: "desc" },
      include: {
        category: { select: { id: true, nameEn: true, slug: true } },
        _count: { select: { media: true, specs: true } },
      },
    });
    return apiSuccess(products);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to list products", 500);
  }
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => null);
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid product data", 400);
    }

    const { specs, ...data } = parsed.data;
    const created = await db.product.create({
      data: {
        ...data,
        publicationStatus: PublicationStatus.DRAFT,
        reviewedBy: actor.id,
        ...(specs && specs.length > 0
          ? {
              specs: {
                create: specs,
              },
            }
          : {}),
      },
    });

    await db.auditLog.create({
      data: {
        actorId: actor.id,
        action: "PRODUCT_CREATED",
        entity: "Product",
        entityId: created.id,
        redactedMetadata: JSON.stringify({ slug: created.slug }),
      },
    });

    return apiSuccess(created, undefined, 201);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to create product draft", 500);
  }
}
