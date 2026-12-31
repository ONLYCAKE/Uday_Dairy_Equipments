import { createHash } from "node:crypto";
import { db } from "@/server/db";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * Persistent PostgreSQL-backed rate limiter using atomic upsert/increment.
 * Fails closed on database errors to protect authentication endpoints.
 */
export async function checkRateLimit(
  identifier: string,
  limit = 10,
  windowSeconds = 60
): Promise<RateLimitResult> {
  const keyHash = createHash("sha256").update(identifier).digest("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

  try {
    await db.rateLimitBucket
      .deleteMany({ where: { keyHash, expiresAt: { lte: now } } })
      .catch(() => {});

    const bucket = await db.rateLimitBucket.upsert({
      where: { keyHash },
      update: { count: { increment: 1 } },
      create: {
        keyHash,
        windowStart: now,
        count: 1,
        expiresAt,
      },
    });

    const allowed = bucket.count <= limit;
    return {
      allowed,
      remaining: Math.max(0, limit - bucket.count),
      resetAt: bucket.expiresAt,
    };
  } catch {
    return { allowed: false, remaining: 0, resetAt: expiresAt };
  }
}
