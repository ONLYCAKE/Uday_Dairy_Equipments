import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { PublicationStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const attestation = Boolean(body?.attestation);
  const allowNoMedia = Boolean(body?.allowNoMedia);

  if (!attestation) {
    return apiError(
      "ATTESTATION_REQUIRED",
      "Owner must explicitly attest that product details are verified before publishing.",
      400
    );
  }

  const product = await db.product.findUnique({
    where: { id },
    include: {
      category: true,
      media: { where: { isApproved: true } },
    },
  });

  if (!product) {
    return apiError("NOT_FOUND", "Product not found", 404);
  }

  if (product.sourceReview && /\bHOLD\b/i.test(product.sourceReview)) {
    return apiError(
      "COMPLIANCE_HOLD",
      "This product is on compliance hold and cannot be published publicly.",
      403
    );
  }

  if (product.category.status !== PublicationStatus.PUBLISHED) {
    return apiError(
      "UNPUBLISHED_CATEGORY",
      "Cannot publish product while its category is not published",
      400
    );
  }

  if (product.media.length === 0 && !allowNoMedia) {
    return apiError(
      "APPROVED_MEDIA_REQUIRED",
      "Approve at least one product image or explicitly confirm publishing without media.",
      400
    );
  }

  const published = await db.product.update({
    where: { id },
    data: {
      publicationStatus: PublicationStatus.PUBLISHED,
      publishedAt: new Date(),
      reviewedAt: new Date(),
      reviewedBy: actor.id,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "PRODUCT_PUBLISHED",
      entity: "Product",
      entityId: id,
    },
  });

  revalidatePath("/products");
  revalidatePath(`/products/${product.category.slug}`);
  revalidatePath(`/products/${product.category.slug}/${product.slug}`);
  revalidatePath("/sitemap.xml");

  return apiSuccess(published);
}
