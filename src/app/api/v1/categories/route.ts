import { apiError, apiSuccess } from "@/server/http";
import { getPublishedCategories } from "@/server/services/catalogue.service";

export async function GET() {
  try {
    const categories = await getPublishedCategories();
    return apiSuccess(categories);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to load categories", 500);
  }
}
