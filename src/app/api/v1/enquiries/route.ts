import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/server/http";
import { publicEnquirySchema } from "@/server/validation/enquiry";
import {
  createPublicEnquiry,
  IdempotencyConflictError,
  InvalidProductError,
} from "@/server/services/enquiry.service";
import { checkRateLimit } from "@/server/rate-limit";
import { processNotificationOutbox } from "@/server/notifications";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    const rl = await checkRateLimit(`enquiry:${ip}`, 10, 60);
    if (!rl.allowed) {
      return apiError(
        "RATE_LIMITED",
        "Too many requests. Please wait a moment or call us directly.",
        429
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return apiError("INVALID_JSON", "Invalid request body", 400);
    }

    const parsed = publicEnquirySchema.safeParse(body);
    if (!parsed.success) {
      const fields: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        fields[key] = fields[key] || [];
        fields[key].push(issue.message);
      }
      return apiError("VALIDATION_ERROR", "Please check the highlighted fields", 400, fields);
    }

    const result = await createPublicEnquiry(parsed.data);

    // Best-effort immediate outbox processing; failure never rolls back saved enquiry
    processNotificationOutbox(5).catch(() => {});

    return apiSuccess({ reference: result.reference }, undefined, 201);
  } catch (err) {
    if (err instanceof IdempotencyConflictError) {
      return apiError("CONFLICT", err.message, 409);
    }
    if (err instanceof InvalidProductError) {
      return apiError("INVALID_PRODUCT", err.message, 400);
    }
    return apiError("INTERNAL_ERROR", "Unable to save enquiry. Please try again or call us.", 500);
  }
}
