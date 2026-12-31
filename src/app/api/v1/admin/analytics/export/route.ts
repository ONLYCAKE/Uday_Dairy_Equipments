import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError } from "@/server/http";
import { SaleStatus, UserRole } from "@prisma/client";
import {
  escapeCsvCell,
  getAnalyticsReport,
  parseIstDateRange,
} from "@/server/services/analytics.service";

export async function GET(req: NextRequest) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const report = sp.get("report") || "sales";
  const range = sp.get("range") || "this_month";
  const from = sp.get("from");
  const to = sp.get("to");

  if (!["sales", "sources", "districts", "profitability"].includes(report)) {
    return apiError("VALIDATION_ERROR", "Invalid report type", 400);
  }

  if (report === "profitability" && actor.role !== UserRole.OWNER) {
    return apiError("FORBIDDEN", "Profitability export is OWNER-only", 403);
  }

  const { start, endExclusive } = parseIstDateRange(range, from, to);
  let csvRows: string[] = [];

  if (report === "sales") {
    const sales = await db.sale.findMany({
      where: {
        ...(actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {}),
        saleDate: { gte: start, lt: endExclusive },
      },
      orderBy: { saleDate: "desc" },
      take: 2000,
      include: { customer: { select: { name: true, normalizedPhone: true } } },
    });
    csvRows.push(
      ["Reference", "Date", "Customer", "Phone", "Channel", "Status", "Grand Total", "Paid Total"]
        .map(escapeCsvCell)
        .join(",")
    );
    for (const s of sales) {
      csvRows.push(
        [
          s.reference,
          s.saleDate.toISOString().slice(0, 10),
          s.customer.name,
          s.customer.normalizedPhone,
          s.channel,
          s.status,
          s.grandTotal.toString(),
          s.paidTotal.toString(),
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    }
  } else {
    const data = await getAnalyticsReport(actor.id, actor.role, start, endExclusive);
    if (report === "sources") {
      csvRows.push(["Source", "Enquiries"].map(escapeCsvCell).join(","));
      for (const s of data.enquiriesBySource) {
        csvRows.push([s.source, s.count].map(escapeCsvCell).join(","));
      }
    } else if (report === "districts") {
      csvRows.push(["District", "Enquiries"].map(escapeCsvCell).join(","));
      for (const d of data.enquiriesByDistrict) {
        csvRows.push([d.district, d.count].map(escapeCsvCell).join(","));
      }
    } else if (report === "profitability" && data.profitability) {
      csvRows.push(
        ["Known Cost Sales", "COGS", "Gross Profit", "Gross Margin %", "Cost Coverage %"]
          .map(escapeCsvCell)
          .join(",")
      );
      csvRows.push(
        [
          data.profitability.knownCostSales.toFixed(2),
          data.profitability.totalCogs.toFixed(2),
          data.profitability.grossProfit.toFixed(2),
          data.profitability.grossMarginPct.toFixed(2),
          data.profitability.costCoveragePct.toFixed(1),
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    }
  }

  const bom = "\uFEFF";
  const body = bom + csvRows.join("\r\n");

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="UDE-${report}-${range}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
