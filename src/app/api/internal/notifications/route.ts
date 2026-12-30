import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/server/http";
import { processNotificationOutbox } from "@/server/notifications";

export async function POST(req: NextRequest) {
  const secret = process.env.INTERNAL_SCHEDULER_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return apiError("UNAUTHORIZED", "Invalid scheduler credentials", 401);
  }

  try {
    const result = await processNotificationOutbox(20);
    return apiSuccess(result);
  } catch {
    return apiError("INTERNAL_ERROR", "Failed to process notification outbox", 500);
  }
}
