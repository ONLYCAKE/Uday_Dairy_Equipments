import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/server/http";
import { getPublishedProducts } from "@/server/services/catalogue.service";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q") || undefined;
    const categorySlug = sp.get("category") || undefined;
    const driveType = sp.get("type") || undefined;
    const sortParam = sp.get("sort");
    const sort =
      sortParam === "name_asc" || sortParam === "name_desc" || sortParam === "newest"
        ? sortParam
        : "newest";
    const page = Number(sp.get("page") || "1");
    const limit = Number(sp.get("limit") || "24");

    const result = await getPublishedProducts({
      q,
      categorySlug,
      driveType,
      sort,
      page: Number.isFinite(page) ? page : 1,
      limit: Number.isFinite(limit) ? limit : 24,
    });

    return apiSuccess(result.items, result.meta);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to load products", 500);
  }
}
