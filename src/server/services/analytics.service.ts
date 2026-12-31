import { db } from "@/server/db";
import { EnquiryStatus, SaleStatus, UserRole } from "@prisma/client";

export type DateRangePreset =
  | "today"
  | "last_7"
  | "last_30"
  | "this_month"
  | "prev_month"
  | "this_fy"
  | "prev_fy"
  | "custom";

export function parseIstDateRange(
  preset: string | null | undefined,
  customFrom?: string | null,
  customTo?: string | null
): { start: Date; endExclusive: Date; label: string } {
  const now = new Date();
  const istDate = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const [yStr, mStr] = istDate.split("-");
  const year = Number(yStr);
  const month = Number(mStr); // 1..12

  if (preset === "custom" && customFrom && customTo) {
    const start = new Date(`${customFrom}T00:00:00+05:30`);
    const end = new Date(`${customTo}T00:00:00+05:30`);
    end.setDate(end.getDate() + 1);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start < end) {
      return { start, endExclusive: end, label: `${customFrom} to ${customTo}` };
    }
  }

  if (preset === "today") {
    const start = new Date(`${istDate}T00:00:00+05:30`);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, endExclusive: end, label: "Today" };
  }

  if (preset === "last_7") {
    const end = new Date(`${istDate}T00:00:00+05:30`);
    end.setDate(end.getDate() + 1);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);
    return { start, endExclusive: end, label: "Last 7 Days" };
  }

  if (preset === "last_30") {
    const end = new Date(`${istDate}T00:00:00+05:30`);
    end.setDate(end.getDate() + 1);
    const start = new Date(end);
    start.setDate(start.getDate() - 30);
    return { start, endExclusive: end, label: "Last 30 Days" };
  }

  if (preset === "prev_month") {
    const prevM = month === 1 ? 12 : month - 1;
    const prevY = month === 1 ? year - 1 : year;
    const start = new Date(`${prevY}-${String(prevM).padStart(2, "0")}-01T00:00:00+05:30`);
    const end = new Date(`${year}-${mStr}-01T00:00:00+05:30`);
    return { start, endExclusive: end, label: "Previous Month" };
  }

  if (preset === "cal_q") {
    const qStartMonth = Math.floor((month - 1) / 3) * 3 + 1;
    const start = new Date(`${year}-${String(qStartMonth).padStart(2, "0")}-01T00:00:00+05:30`);
    const qEndMonth = qStartMonth + 3;
    const endYear = qEndMonth > 12 ? year + 1 : year;
    const endMonth = qEndMonth > 12 ? 1 : qEndMonth;
    const end = new Date(`${endYear}-${String(endMonth).padStart(2, "0")}-01T00:00:00+05:30`);
    return { start, endExclusive: end, label: `Calendar Q${Math.floor((month - 1) / 3) + 1} ${year}` };
  }

  if (preset === "fin_q") {
    const fyQ = month >= 4 ? Math.floor((month - 4) / 3) + 1 : 4;
    const qStartMonth = fyQ === 1 ? 4 : fyQ === 2 ? 7 : fyQ === 3 ? 10 : 1;
    const start = new Date(`${year}-${String(qStartMonth).padStart(2, "0")}-01T00:00:00+05:30`);
    const qEndMonth = qStartMonth + 3;
    const endYear = qEndMonth > 12 ? year + 1 : year;
    const endMonth = qEndMonth > 12 ? 1 : qEndMonth;
    const end = new Date(`${endYear}-${String(endMonth).padStart(2, "0")}-01T00:00:00+05:30`);
    return { start, endExclusive: end, label: `Financial Q${fyQ}` };
  }

  if (preset === "this_fy" || preset === "prev_fy") {
    const fyStartYear = month >= 4 ? year : year - 1;
    const targetStartYear = preset === "prev_fy" ? fyStartYear - 1 : fyStartYear;
    const start = new Date(`${targetStartYear}-04-01T00:00:00+05:30`);
    const end = new Date(`${targetStartYear + 1}-04-01T00:00:00+05:30`);
    return {
      start,
      endExclusive: end,
      label: `FY ${targetStartYear}-${String(targetStartYear + 1).slice(-2)}`,
    };
  }

  // Default: this_month
  const start = new Date(`${year}-${mStr}-01T00:00:00+05:30`);
  const nextM = month === 12 ? 1 : month + 1;
  const nextY = month === 12 ? year + 1 : year;
  const end = new Date(`${nextY}-${String(nextM).padStart(2, "0")}-01T00:00:00+05:30`);
  return { start, endExclusive: end, label: "This Month" };
}

export function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  const safe = /^[\s]*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function getAnalyticsReport(
  actorId: string,
  role: UserRole,
  start: Date,
  endExclusive: Date
) {
  const isOwner = role === UserRole.OWNER;
  const scope = isOwner ? {} : { assignedToId: actorId };
  const dateFilter = { gte: start, lt: endExclusive };

  const [
    salesAgg,
    paymentsAgg,
    enquiryCount,
    quotationAgg,
    customerCount,
    pendingFollowUps,
    openServiceCount,
    salesByChannel,
    enquiriesBySource,
    enquiriesByDistrict,
    saleItemsForMargin,
  ] = await Promise.all([
    db.sale.aggregate({
      where: { ...scope, status: { not: SaleStatus.CANCELLED }, saleDate: dateFilter },
      _sum: { grandTotal: true, paidTotal: true },
      _count: { id: true },
    }),
    db.salePayment.aggregate({
      where: {
        paidAt: dateFilter,
        sale: { ...scope, status: { not: SaleStatus.CANCELLED } },
      },
      _sum: { amount: true },
    }),
    db.enquiry.count({ where: { ...scope, createdAt: dateFilter } }),
    db.quotation.aggregate({
      where: { ...scope, createdAt: dateFilter },
      _sum: { grandTotal: true },
      _count: { id: true },
    }),
    db.customer.count({
      where: {
        createdAt: dateFilter,
        ...(isOwner
          ? {}
          : {
              OR: [
                { assignedToId: actorId },
                { enquiries: { some: { assignedToId: actorId } } },
              ],
            }),
      },
    }),
    db.followUpTask.count({ where: { ...scope, status: "PENDING" } }),
    db.enquiry.count({
      where: {
        ...scope,
        type: "SERVICE",
        status: { in: [EnquiryStatus.RECEIVED, EnquiryStatus.ASSESSED, EnquiryStatus.IN_PROGRESS] },
      },
    }),
    db.sale.groupBy({
      by: ["channel"],
      where: { ...scope, status: { not: SaleStatus.CANCELLED }, saleDate: dateFilter },
      _sum: { grandTotal: true },
      _count: { id: true },
    }),
    db.enquiry.groupBy({
      by: ["source"],
      where: { ...scope, createdAt: dateFilter },
      _count: { id: true },
    }),
    db.enquiry.groupBy({
      by: ["customerDistrict"],
      where: { ...scope, createdAt: dateFilter },
      _count: { id: true },
    }),
    isOwner
      ? db.saleItem.findMany({
          where: {
            sale: { status: { not: SaleStatus.CANCELLED }, saleDate: dateFilter },
          },
          select: {
            quantity: true,
            unitPrice: true,
            discountAmount: true,
            purchaseCost: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const confirmedSalesValue = Number(salesAgg._sum.grandTotal ?? 0);
  const paymentsReceived = Number(paymentsAgg._sum.amount ?? 0);
  const currentOutstanding = Math.max(
    0,
    confirmedSalesValue - Number(salesAgg._sum.paidTotal ?? 0)
  );

  let profitability: {
    knownCostSales: number;
    totalCogs: number;
    grossProfit: number;
    grossMarginPct: number;
    costCoveragePct: number;
  } | null = null;

  if (isOwner) {
    let knownCostSales = 0;
    let totalCogs = 0;
    let knownCount = 0;
    for (const it of saleItemsForMargin) {
      if (it.purchaseCost !== null) {
        const net = Math.max(
          0,
          Number(it.quantity) * Number(it.unitPrice) - Number(it.discountAmount)
        );
        knownCostSales += net;
        totalCogs += Number(it.purchaseCost) * Number(it.quantity);
        knownCount += 1;
      }
    }
    const grossProfit = knownCostSales - totalCogs;
    const grossMarginPct = knownCostSales > 0 ? (grossProfit / knownCostSales) * 100 : 0;
    const costCoveragePct =
      saleItemsForMargin.length > 0
        ? (knownCount / saleItemsForMargin.length) * 100
        : 0;
    profitability = {
      knownCostSales,
      totalCogs,
      grossProfit,
      grossMarginPct,
      costCoveragePct,
    };
  }

  return {
    kpis: {
      confirmedSalesValue,
      paymentsReceived,
      currentOutstanding,
      salesCount: salesAgg._count.id,
      enquiryCount,
      quotationCount: quotationAgg._count.id,
      quotationValue: Number(quotationAgg._sum.grandTotal ?? 0),
      customerCount,
      pendingFollowUps,
      openServiceCount,
    },
    salesByChannel: salesByChannel.map((c) => ({
      channel: c.channel,
      count: c._count.id,
      total: Number(c._sum.grandTotal ?? 0),
    })),
    enquiriesBySource: enquiriesBySource.map((s) => ({
      source: s.source || "unknown",
      count: s._count.id,
    })),
    enquiriesByDistrict: enquiriesByDistrict.map((d) => ({
      district: d.customerDistrict || "Unclassified",
      count: d._count.id,
    })),
    profitability,
  };
}
