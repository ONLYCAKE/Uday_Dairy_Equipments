"use client";

import { useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import {
  InteractiveProductCard,
  type CatalogProductItem,
} from "./InteractiveProductCard";
import { ProductQuickView } from "./ProductQuickView";
import { ProductComparisonBar } from "./ProductComparisonBar";

export function ProductGridClient({
  products,
  totalCount,
  locale,
}: {
  products: CatalogProductItem[];
  totalCount?: number;
  locale: "en" | "gu";
}) {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [quickView, setQuickView] = useState<CatalogProductItem | null>(null);
  const [compared, setCompared] = useState<CatalogProductItem[]>([]);
  const isGu = locale === "gu";

  function toggleCompare(p: CatalogProductItem) {
    setCompared((prev) => {
      if (prev.some((x) => x.id === p.id)) {
        return prev.filter((x) => x.id !== p.id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, p];
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-[#647477]">
          {totalCount ?? products.length} {isGu ? "ઉત્પાદનો" : "products"}
        </p>
        <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setView("grid")}
          aria-label={isGu ? "ગ્રીડ" : "Grid view"}
          title={isGu ? "ગ્રીડ" : "Grid view"}
          className={`h-9 w-9 rounded-lg border inline-flex items-center justify-center ${
            view === "grid"
              ? "border-[#16745C] bg-[#16745C]/10 text-[#16745C]"
              : "border-[#DBE2E5] bg-white text-[#647477]"
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setView("list")}
          aria-label={isGu ? "યાદી" : "List view"}
          title={isGu ? "યાદી" : "List view"}
          className={`h-9 w-9 rounded-lg border inline-flex items-center justify-center ${
            view === "list"
              ? "border-[#16745C] bg-[#16745C]/10 text-[#16745C]"
              : "border-[#DBE2E5] bg-white text-[#647477]"
          }`}
        >
          <List className="w-4 h-4" />
        </button>
        </div>
      </div>

      <div
        className={
          view === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            : "grid grid-cols-1 gap-3"
        }
      >
        {products.map((p) => (
          <InteractiveProductCard
            key={p.id}
            product={p}
            locale={locale}
            view={view}
            isCompared={compared.some((c) => c.id === p.id)}
            onToggleCompare={toggleCompare}
            onQuickView={setQuickView}
          />
        ))}
      </div>

      <ProductQuickView
        product={quickView}
        locale={locale}
        onClose={() => setQuickView(null)}
      />

      <ProductComparisonBar
        selected={compared}
        locale={locale}
        onRemove={(id) => setCompared((prev) => prev.filter((x) => x.id !== id))}
        onClear={() => setCompared([])}
      />
    </div>
  );
}
