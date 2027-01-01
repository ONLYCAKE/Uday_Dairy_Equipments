"use client";

import { useState } from "react";
import Link from "next/link";
import { X, GitCompare } from "lucide-react";
import type { CatalogProductItem } from "./InteractiveProductCard";

export function ProductComparisonBar({
  selected,
  locale,
  onRemove,
  onClear,
}: {
  selected: CatalogProductItem[];
  locale: "en" | "gu";
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const isGu = locale === "gu";

  if (selected.length === 0) return null;

  const categories = new Set(selected.map((p) => p.category.slug));
  const mixedCategories = categories.size > 1;

  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl rounded-2xl border border-[#DBE2E5] bg-white shadow-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[#143449]">
            {isGu ? "સરખામણી" : "Compare"} ({selected.length}/3):
          </span>
          {selected.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F7F5] border border-[#DBE2E5] text-xs text-[#143449]"
            >
              <span className="truncate max-w-[140px]">
                {isGu && p.nameGu ? p.nameGu : p.nameEn}
              </span>
              <button
                type="button"
                onClick={() => onRemove(p.id)}
                aria-label="Remove from comparison"
                className="text-[#647477] hover:text-[#A82D35]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            className="h-8 px-3 rounded-lg border border-[#DBE2E5] text-xs font-medium text-[#647477] hover:text-[#143449]"
          >
            {isGu ? "સાફ કરો" : "Clear"}
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-8 px-3 rounded-lg bg-[#16745C] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#115E49]"
          >
            <GitCompare className="w-3.5 h-3.5" />
            {isGu ? "સરખામણી જુઓ" : "Compare Now"}
          </button>
        </div>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#143449]">
                {isGu ? "ઉત્પાદન સરખામણી" : "Product Comparison"}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg border border-[#DBE2E5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mixedCategories && (
              <div className="p-3 rounded-lg bg-[#D4AA5E]/15 border border-[#D4AA5E] text-xs text-[#143449]">
                {isGu
                  ? "પસંદ કરેલ ઉત્પાદનો અલગ-અલગ કેટેગરીના છે. સમાન કેટેગરીના ઉત્પાદનોની સરખામણી વધુ યોગ્ય રહેશે."
                  : "Selected products belong to different categories. Comparing products within the same category provides more meaningful specification comparison."}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DBE2E5]">
                    <th className="p-3 font-semibold text-[#647477]">Field</th>
                    {selected.map((p) => (
                      <th key={p.id} className="p-3 font-bold text-[#143449] min-w-[180px]">
                        {isGu && p.nameGu ? p.nameGu : p.nameEn}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DBE2E5]">
                  <tr>
                    <td className="p-3 font-medium text-[#647477]">Category</td>
                    {selected.map((p) => (
                      <td key={p.id} className="p-3 text-[#143449]">
                        {isGu && p.category.nameGu ? p.category.nameGu : p.category.nameEn}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-[#647477]">SKU</td>
                    {selected.map((p) => (
                      <td key={p.id} className="p-3 font-mono text-[#143449]">
                        {p.sku || "Confirm with supplier"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-[#647477]">Model</td>
                    {selected.map((p) => (
                      <td key={p.id} className="p-3 text-[#143449]">
                        {p.model || "Confirm with supplier"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-[#647477]">Action</td>
                    {selected.map((p) => (
                      <td key={p.id} className="p-3">
                        <Link
                          href={
                            isGu
                              ? `/gu/request-quote?product=${encodeURIComponent(p.slug)}`
                              : `/request-quote?product=${encodeURIComponent(p.slug)}`
                          }
                          className="inline-flex h-8 px-3 rounded-lg bg-[#16745C] text-white font-semibold items-center"
                        >
                          {isGu ? "ક્વોટેશન" : "Request Quote"}
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
