import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError, apiSuccess } from "@/server/http";
import { FollowUpStatus, Prisma, UserRole } from "@prisma/client";
import { z } from "zod";

function getIstDayBounds() {
  const now = new Date();
  const istStr = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const startOfToday = new Date(`${istStr}T00:00:00+05:30`);
  const endOfToday = new Date(`${istStr}T23:59:59.999+05:30`);
  return { now, startOfToday, endOfToday };
}

const createFollowUpSchema = z.object({
  customerId: z.string().trim().min(1),
  enquiryId: z.string().trim().optional().nullable(),
  quotationId: z.string().trim().optional().nullable(),
  title: z.string().trim().min(2, "Title is required").max(160),
  description: z.string().trim().max(1000).optional().nullable(),
  dueAt: z.string().datetime(),
  reminderAt: z.string().datetime().optional().nullable(),
  assignedToId: z.string().trim().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  contactMethod: z.enum(["phone", "whatsapp", "email", "visit"]).default("phone"),
});

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const tab = sp.get("tab") || "all";
  const q = sp.get("q")?.trim();
  const priority = sp.get("priority")?.trim();
  const assignedToId = sp.get("assignedToId")?.trim();
  const from = sp.get("from")?.trim();
  const to = sp.get("to")?.trim();
  const page = Math.max(1, Number(sp.get("page") || "1"));
  const limit = Math.min(100, Math.max(1, Number(sp.get("limit") || "25")));

  const { now, startOfToday, endOfToday } = getIstDayBounds();
  const baseScope: Prisma.FollowUpTaskWhereInput =
    actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {};

  const andConditions: Prisma.FollowUpTaskWhereInput[] = [baseScope];

  if (tab === "today") {
    andConditions.push({
      status: FollowUpStatus.PENDING,
      dueAt: { gte: startOfToday, lte: endOfToday },
    });
  } else if (tab === "overdue") {
    andConditions.push({
      status: FollowUpStatus.PENDING,
      dueAt: { lt: startOfToday },
    });
  } else if (tab === "upcoming") {
    andConditions.push({
      status: FollowUpStatus.PENDING,
      dueAt: { gt: endOfToday },
    });
  } else if (tab === "completed") {
    andConditions.push({ status: FollowUpStatus.COMPLETED });
  } else if (tab === "cancelled") {
    andConditions.push({ status: FollowUpStatus.CANCELLED });
  }

  if (q) {
    andConditions.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { customer: { name: { contains: q, mode: "insensitive" } } },
        { customer: { normalizedPhone: { contains: q, mode: "insensitive" } } },
      ],
    });
  }

  if (priority) andConditions.push({ priority });
  if (assignedToId && actor.role === UserRole.OWNER) {
    andConditions.push({ assignedToId });
  }
  if (from) {
    andConditions.push({ dueAt: { gte: new Date(`${from}T00:00:00+05:30`) } });
  }
  if (to) {
    andConditions.push({ dueAt: { lte: new Date(`${to}T23:59:59.999+05:30`) } });
  }

  const where: Prisma.FollowUpTaskWhereInput = { AND: andConditions };

  const [tasks, total, todayCount, overdueCount, upcomingCount, completedCount, cancelledCount] =
    await Promise.all([
      db.followUpTask.findMany({
        where,
        orderBy: { dueAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          customer: { select: { id: true, name: true, normalizedPhone: true, email: true } },
          assignedTo: { select: { id: true, name: true } },
        },
      }),
      db.followUpTask.count({ where }),
      db.followUpTask.count({
        where: {
          ...baseScope,
          status: FollowUpStatus.PENDING,
          dueAt: { gte: startOfToday, lte: endOfToday },
        },
      }),
      db.followUpTask.count({
        where: {
          ...baseScope,
          status: FollowUpStatus.PENDING,
          dueAt: { lt: startOfToday },
        },
      }),
      db.followUpTask.count({
        where: {
          ...baseScope,
          status: FollowUpStatus.PENDING,
          dueAt: { gt: endOfToday },
        },
      }),
      db.followUpTask.count({
        where: { ...baseScope, status: FollowUpStatus.COMPLETED },
      }),
      db.followUpTask.count({
        where: { ...baseScope, status: FollowUpStatus.CANCELLED },
      }),
    ]);

  return apiSuccess(tasks, {
    total,
    page,
    limit,
    now: now.toISOString(),
    counts: {
      today: todayCount,
      overdue: overdueCount,
      upcoming: upcomingCount,
      completed: completedCount,
      cancelled: cancelledCount,
    },
  });
}

export async function POST(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = createFollowUpSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid follow-up task",
      400
    );
  }

  const d = parsed.data;
  const customer = await db.customer.findUnique({
    where: { id: d.customerId },
    include: { enquiries: { select: { id: true, assignedToId: true } } },
  });
  if (!customer) return apiError("NOT_FOUND", "Customer not found", 404);

  if (
    actor.role === UserRole.STAFF &&
    customer.assignedToId !== actor.id &&
    !customer.enquiries.some((e) => e.assignedToId === actor.id)
  ) {
    return apiError("FORBIDDEN", "Access denied to this customer", 403);
  }

  if (d.enquiryId) {
    const enq = await db.enquiry.findUnique({
      where: { id: d.enquiryId },
      select: { customerId: true },
    });
    if (!enq || enq.customerId !== d.customerId) {
      return apiError("VALIDATION_ERROR", "Enquiry does not belong to customer", 400);
    }
  }

  if (d.quotationId) {
    const qt = await db.quotation.findUnique({
      where: { id: d.quotationId },
      select: { customerId: true },
    });
    if (!qt || qt.customerId !== d.customerId) {
      return apiError("VALIDATION_ERROR", "Quotation does not belong to customer", 400);
    }
  }

  const assignedToId =
    actor.role === UserRole.STAFF ? actor.id : d.assignedToId || actor.id;

  const task = await db.followUpTask.create({
    data: {
      customerId: d.customerId,
      enquiryId: d.enquiryId || null,
      quotationId: d.quotationId || null,
      title: d.title,
      description: d.description || null,
      dueAt: new Date(d.dueAt),
      reminderAt: d.reminderAt ? new Date(d.reminderAt) : null,
      assignedToId,
      createdById: actor.id,
      priority: d.priority,
      contactMethod: d.contactMethod,
      status: FollowUpStatus.PENDING,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "FOLLOWUP_CREATED",
      entity: "FollowUpTask",
      entityId: task.id,
    },
  });

  return apiSuccess(task, undefined, 201);
}

const patchFollowUpSchema = z.object({
  id: z.string().trim().min(1),
  action: z.enum(["EDIT", "COMPLETE", "RESCHEDULE", "CANCEL"]).default("EDIT"),
  title: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(1000).optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  contactMethod: z.enum(["phone", "whatsapp", "email", "visit"]).optional(),
  dueAt: z.string().datetime().optional(),
  assignedToId: z.string().trim().optional().nullable(),
  outcome: z.string().trim().max(100).optional().nullable(),
  completionNotes: z.string().trim().max(1000).optional().nullable(),
  cancellationReason: z.string().trim().max(500).optional().nullable(),
  rescheduleReason: z.string().trim().max(500).optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const body = await req.json().catch(() => null);
  const parsed = patchFollowUpSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid follow-up update",
      400
    );
  }

  const d = parsed.data;
  const existing = await db.followUpTask.findUnique({ where: { id: d.id } });
  if (!existing) return apiError("NOT_FOUND", "Follow-up task not found", 404);

  if (actor.role === UserRole.STAFF && existing.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  if (existing.status !== FollowUpStatus.PENDING && d.action !== "RESCHEDULE") {
    return apiError("INVALID_STATE", "Only pending tasks can be modified.", 409);
  }

  const updateData: Prisma.FollowUpTaskUpdateInput = {};

  if (d.action === "COMPLETE") {
    if (!d.outcome) {
      return apiError("VALIDATION_ERROR", "Completion outcome is required", 400);
    }
    updateData.status = FollowUpStatus.COMPLETED;
    updateData.outcome = d.outcome;
    updateData.completionNotes = d.completionNotes || null;
    updateData.completedAt = new Date();
  } else if (d.action === "CANCEL") {
    if (!d.cancellationReason || d.cancellationReason.length < 2) {
      return apiError("VALIDATION_ERROR", "Cancellation reason is required", 400);
    }
    updateData.status = FollowUpStatus.CANCELLED;
    updateData.cancellationReason = d.cancellationReason;
  } else if (d.action === "RESCHEDULE") {
    if (!d.dueAt) {
      return apiError("VALIDATION_ERROR", "New due date/time is required", 400);
    }
    const prevHistory = Array.isArray(existing.rescheduleHistory)
      ? (existing.rescheduleHistory as Prisma.JsonArray)
      : [];
    updateData.dueAt = new Date(d.dueAt);
    updateData.status = FollowUpStatus.PENDING;
    updateData.rescheduleHistory = [
      ...prevHistory,
      {
        fromDueAt: existing.dueAt.toISOString(),
        toDueAt: d.dueAt,
        actorId: actor.id,
        reason: d.rescheduleReason || null,
        at: new Date().toISOString(),
      },
    ];
  } else {
    if (d.title) updateData.title = d.title;
    if (d.description !== undefined) updateData.description = d.description;
    if (d.priority) updateData.priority = d.priority;
    if (d.contactMethod) updateData.contactMethod = d.contactMethod;
    if (d.dueAt) updateData.dueAt = new Date(d.dueAt);
    if (actor.role === UserRole.OWNER && d.assignedToId !== undefined) {
      updateData.assignedTo = d.assignedToId
        ? { connect: { id: d.assignedToId } }
        : { disconnect: true };
    }
  }

  const updated = await db.followUpTask.update({
    where: { id: d.id },
    data: updateData,
  });

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: `FOLLOWUP_${d.action}`,
      entity: "FollowUpTask",
      entityId: d.id,
    },
  });

  return apiSuccess(updated);
}
