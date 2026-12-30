import { db } from "@/server/db";
import { NotificationState } from "@prisma/client";

export interface NotificationPayload {
  enquiryId: string;
  reference: string;
  type: string;
  customerDistrict?: string | null;
}

/**
 * Sends a notification using the configured provider.
 * Never logs PII (phone numbers, names, or raw messages).
 */
async function sendNotification(payload: NotificationPayload): Promise<string | null> {
  const provider = process.env.NOTIFICATION_PROVIDER || "console";

  if (provider === "console") {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Console notification provider is disabled in production.");
    }
    console.info(
      `[NOTIFICATION:DEV] Enquiry ${payload.reference} (${payload.type}) queued/processed.`
    );
    return `dev-${payload.reference}`;
  }

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.NOTIFICATION_FROM_EMAIL;
    const to = process.env.NOTIFICATION_TO_EMAIL;
    if (!apiKey || !from || !to) {
      throw new Error("Resend notification credentials are not configured");
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const crmUrl = `${siteUrl}/admin/enquiries/${payload.enquiryId}`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New ${payload.type} Enquiry: ${payload.reference}`,
        text: `A new ${payload.type} enquiry (${payload.reference}) has been recorded.\n\nView in Admin CRM: ${crmUrl}`,
      }),
    });

    if (!res.ok) {
      throw new Error(`Resend API error: HTTP ${res.status}`);
    }
    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return data.id || null;
  }

  throw new Error(`Unsupported notification provider: ${provider}`);
}

/**
 * Processes pending/failed notifications in bounded batches with atomic claim & backoff.
 */
export async function processNotificationOutbox(batchSize = 20): Promise<{
  processed: number;
  sent: number;
  failed: number;
}> {
  const now = new Date();
  const staleLease = new Date(now.getTime() - 5 * 60 * 1000);

  const candidates = await db.notificationOutbox.findMany({
    where: {
      state: { in: [NotificationState.PENDING, NotificationState.FAILED] },
      attempts: { lt: 5 },
      nextAttemptAt: { lte: now },
      OR: [{ claimedAt: null }, { claimedAt: { lte: staleLease } }],
    },
    include: {
      enquiry: {
        select: { id: true, reference: true, type: true, customerDistrict: true },
      },
    },
    take: batchSize,
    orderBy: { nextAttemptAt: "asc" },
  });

  let sent = 0;
  let failed = 0;
  let processed = 0;

  for (const job of candidates) {
    // Atomic claim: only one worker can claim this job
    const claimed = await db.notificationOutbox.updateMany({
      where: {
        id: job.id,
        state: { in: [NotificationState.PENDING, NotificationState.FAILED] },
        OR: [{ claimedAt: null }, { claimedAt: { lte: staleLease } }],
      },
      data: { claimedAt: now },
    });

    if (claimed.count === 0) continue;
    processed++;

    try {
      const providerMessageId = await sendNotification({
        enquiryId: job.enquiryId,
        reference: job.enquiry.reference,
        type: job.enquiry.type,
        customerDistrict: job.enquiry.customerDistrict,
      });

      await db.notificationOutbox.update({
        where: { id: job.id },
        data: {
          state: NotificationState.SENT,
          sentAt: new Date(),
          claimedAt: null,
          providerMessageId,
          attempts: { increment: 1 },
          lastErrorSanitized: null,
        },
      });
      sent++;
    } catch (err) {
      const nextAttempts = job.attempts + 1;
      const backoffMinutes = Math.pow(2, nextAttempts);
      const nextAttemptAt = new Date(Date.now() + backoffMinutes * 60 * 1000);
      const message = err instanceof Error ? err.message.slice(0, 200) : "Unknown error";

      await db.notificationOutbox.update({
        where: { id: job.id },
        data: {
          state: NotificationState.FAILED,
          claimedAt: null,
          attempts: nextAttempts,
          nextAttemptAt,
          lastErrorSanitized: message,
        },
      });
      failed++;
    }
  }

  return { processed, sent, failed };
}
