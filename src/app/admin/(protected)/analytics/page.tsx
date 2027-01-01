import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import {
  getAnalyticsReport,
  parseIstDateRange,
} from "@/server/services/analytics.service";

export const dynamic = "force-dynamic";

const PRESETS = [
  { key: "today", label: "Today" },
  { key: "last_7", label: "Last 7 Days" },
  { key: "last_30", label: "Last 30 Days" },
  { key: "this_month", label: "This Month" },
  { key: "prev_month", label: "Prev Month" },
  { key: "cal_q", label: "Calendar Qtr" },
  { key: "fin_q", label: "Financial Qtr" },
  { key: "this_fy", label: "This FY" },
  { key: "prev_fy", label: "Prev FY" },
];

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const sp = await searchParams;
  const range = sp.range || "this_month";
  const { start, endExclusive, label } = parseIstDateRange(range);
  const data = await getAnalyticsReport(actor.id, actor.role, start, endExclusive);
  const isOwner = actor.role === UserRole.OWNER;

  const cards = [
    {
      label: "Confirmed Sales Value",
      value: `₹${data.kpis.confirmedSalesValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
    },
    {
      label: "Payments Received (Period)",
      value: `₹${data.kpis.paymentsReceived.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
    },
    {
      label: "Outstanding Balance",
      value: `₹${data.kpis.currentOutstanding.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
    },
    { label: "Confirmed Sales", value: String(data.kpis.salesCount) },
    { label: "Enquiries", value: String(data.kpis.enquiryCount) },
    { label: "Quotations", value: String(data.kpis.quotationCount) },
    { label: "Pending Follow-ups", value: String(data.kpis.pendingFollowUps) },
    { label: "Open Service Requests", value: String(data.kpis.openServiceCount) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Business Analytics</h1>
          <p className="text-sm text-[#52646C]">
            Period: <span className="font-semibold text-[#153548]">{label}</span> (Asia/Kolkata)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/v1/admin/analytics/export?report=sales&range=${range}`}
            download
            className="h-10 px-3 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center"
          >
            Export Sales CSV
          </a>
          <Link
            href="/admin/sales"
            className="h-10 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold inline-flex items-center"
          >
            Sales Register
          </Link>
        </div>
      </div>

      {/* Date Range Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Link
            key={p.key}
            href={`/admin/analytics?range=${p.key}`}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              range === p.key
                ? "bg-[#153548] text-white border-[#153548]"
                : "bg-white text-[#153548] border-[#DCE4E2] hover:bg-[#F6F7F4]"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-[#DCE4E2] rounded-xl p-5">
            <p className="text-xs font-medium text-[#52646C]">{c.label}</p>
            <p className="text-2xl font-bold text-[#153548] mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-[#153548]">Retail vs Wholesale Sales</h2>
          {data.salesByChannel.length === 0 ? (
            <p className="text-xs text-[#52646C]">No sales in this period.</p>
          ) : (
            <ul className="divide-y divide-[#DCE4E2] text-xs">
              {data.salesByChannel.map((c) => (
                <li key={c.channel} className="py-2 flex justify-between">
                  <span className="font-medium">{c.channel} ({c.count})</span>
                  <span className="font-semibold">
                    ₹{c.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-[#153548]">Marketing Sources</h2>
          {data.enquiriesBySource.length === 0 ? (
            <p className="text-xs text-[#52646C]">No enquiries in this period.</p>
          ) : (
            <ul className="divide-y divide-[#DCE4E2] text-xs">
              {data.enquiriesBySource.map((s) => (
                <li key={s.source} className="py-2 flex justify-between">
                  <span className="capitalize">{s.source.replace("_", " ")}</span>
                  <span className="font-semibold">{s.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-[#153548]">District-wise Enquiries</h2>
          {data.enquiriesByDistrict.length === 0 ? (
            <p className="text-xs text-[#52646C]">No enquiries in this period.</p>
          ) : (
            <ul className="divide-y divide-[#DCE4E2] text-xs max-h-56 overflow-y-auto">
              {data.enquiriesByDistrict.map((d) => (
                <li key={d.district} className="py-2 flex justify-between">
                  <span>{d.district}</span>
                  <span className="font-semibold">{d.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* OWNER-only Profitability */}
      {isOwner && data.profitability && (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-[#153548]">
            Gross Margin &amp; Profitability (OWNER Only — Known-Cost Items)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs pt-1">
            <div>
              <p className="text-[#52646C]">Known-Cost Sales</p>
              <p className="font-bold text-[#153548] mt-0.5">
                ₹{data.profitability.knownCostSales.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div>
              <p className="text-[#52646C]">COGS</p>
              <p className="font-bold text-[#153548] mt-0.5">
                ₹{data.profitability.totalCogs.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div>
              <p className="text-[#52646C]">Gross Profit</p>
              <p className="font-bold text-[#16745B] mt-0.5">
                ₹{data.profitability.grossProfit.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div>
              <p className="text-[#52646C]">Gross Margin</p>
              <p className="font-bold text-[#153548] mt-0.5">
                {data.profitability.grossMarginPct.toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-[#52646C]">Cost Coverage</p>
              <p className="font-bold text-[#153548] mt-0.5">
                {data.profitability.costCoveragePct.toFixed(0)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
