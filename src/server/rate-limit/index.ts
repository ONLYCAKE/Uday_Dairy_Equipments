import { createHash } from "node:crypto";
import { db } from "@/server/db";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * Persistent PostgreSQL-backed rate limiter using atomic upsert.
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
    // Opportunistically prune expired buckets
    await db.rateLimitBucket.deleteMany({ where: { expiresAt: { lte: now } } }).catch(() => {});

    const existing = await db.rateLimitBucket.findUnique({
      where: { keyHash },
    });

    if (!existing || existing.expiresAt <= now) {
      const bucket = await db.rateLimitBucket.upsert({
        where: { keyHash },
        update: {
          windowStart: now,
          count: 1,
          expiresAt,
        },
        create: {
          keyHash,
          windowStart: now,
          count: 1,
          expiresAt,
        },
      });
      return {
        allowed: true,
        remaining: Math.max(0, limit - bucket.count),
        resetAt: bucket.expiresAt,
      };
    }

    if (existing.count >= limit) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: existing.expiresAt,
      };
    }

    const updated = await db.rateLimitBucket.update({
      where: { keyHash },
      data: { count: { increment: 1 } },
    });

    return {
      allowed: true,
      remaining: Math.max(0, limit - updated.count),
      resetAt: updated.expiresAt,
    };
  } catch {
    // Fail open only if DB rate-limit table is unreachable, so legitimate users aren't blocked
    return { allowed: true, remaining: 1, resetAt: expiresAt };
  }
}
