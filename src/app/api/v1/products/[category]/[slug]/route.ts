import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/server/http";
import { getPublishedProductDetail } from "@/server/services/catalogue.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ category: string; slug: string }> }
) {
  try {
    const { category, slug } = await context.params;
    const product = await getPublishedProductDetail(category, slug);
    if (!product) {
      return apiError("NOT_FOUND", "Product not found", 404);
    }
    return apiSuccess(product);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to load product details", 500);
  }
}
