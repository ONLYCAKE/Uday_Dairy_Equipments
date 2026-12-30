import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { uploadProductImage } from "@/server/storage";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const product = await db.product.findUnique({ where: { id }, select: { id: true } });
  if (!product) return apiError("NOT_FOUND", "Product not found", 404);

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const altEn = String(formData.get("altEn") || "Product image").trim();
    const isApproved = formData.get("isApproved") === "true";

    if (!(file instanceof File)) {
      return apiError("VALIDATION_ERROR", "Image file is required", 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const stored = await uploadProductImage(buffer, id);

    const media = await db.productMedia.create({
      data: {
        productId: id,
        providerKey: stored.providerKey,
        url: stored.url,
        altEn,
        isApproved,
        source: "admin_upload",
      },
    });

    return apiSuccess(media, undefined, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return apiError("UPLOAD_ERROR", message, 400);
  }
}
