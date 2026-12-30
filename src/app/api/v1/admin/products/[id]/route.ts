import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { productInputSchema } from "@/server/validation/catalogue";
import { PublicationStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const product = await db.product.findUnique({
    where: { id },
    include: {
      category: true,
      brand: true,
      specs: { orderBy: { sortOrder: "asc" } },
      media: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) return apiError("NOT_FOUND", "Product not found", 404);
  return apiSuccess(product);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return apiError("INVALID_JSON", "Invalid request body", 400);
  }

  // Handle archive action
  if (body.publicationStatus === PublicationStatus.ARCHIVED) {
    const archived = await db.product.update({
      where: { id },
      data: { publicationStatus: PublicationStatus.ARCHIVED },
    });
    await db.auditLog.create({
      data: {
        actorId: actor.id,
        action: "PRODUCT_ARCHIVED",
        entity: "Product",
        entityId: id,
      },
    });
    revalidatePath("/products");
    revalidatePath("/sitemap.xml");
    return apiSuccess(archived);
  }

  const parsed = productInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid product update", 400);
  }

  const { specs, ...data } = parsed.data;
  const updated = await db.$transaction(async (tx) => {
    if (specs) {
      await tx.productSpec.deleteMany({ where: { productId: id } });
      if (specs.length > 0) {
        await tx.productSpec.createMany({
          data: specs.map((s) => ({ ...s, productId: id })),
        });
      }
    }
    return tx.product.update({
      where: { id },
      data: { ...data, reviewedBy: actor.id, reviewedAt: new Date() },
    });
  });

  revalidatePath("/products");
  return apiSuccess(updated);
}
