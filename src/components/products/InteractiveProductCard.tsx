"use client";

import Link from "next/link";
import { Eye, GitCompare } from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

export interface CatalogProductItem {
  id: string;
  slug: string;
  sku?: string | null;
  nameEn: string;
  nameGu?: string | null;
  model?: string | null;
  shortDescEn?: string | null;
  shortDescGu?: string | null;
  category: {
    slug: string;
    nameEn: string;
    nameGu?: string | null;
  };
  imageUrl?: string | null;
}

export function InteractiveProductCard({
  product,
  locale,
  view = "grid",
  isCompared,
  onToggleCompare,
  onQuickView,
}: {
  product: CatalogProductItem;
  locale: "en" | "gu";
  view?: "grid" | "list";
  isCompared?: boolean;
  onToggleCompare?: (product: CatalogProductItem) => void;
  onQuickView?: (product: CatalogProductItem) => void;
}) {
  const isGu = locale === "gu";
  const name = isGu && product.nameGu ? product.nameGu : product.nameEn;
  const catName =
    isGu && product.category.nameGu
      ? product.category.nameGu
      : product.category.nameEn;
  const desc =
    isGu && product.shortDescGu ? product.shortDescGu : product.shortDescEn;
  const detailHref = isGu
    ? `/gu/products/${product.category.slug}/${product.slug}`
    : `/products/${product.category.slug}/${product.slug}`;
  const quoteHref = isGu
    ? `/gu/request-quote?product=${encodeURIComponent(product.slug)}`
    : `/request-quote?product=${encodeURIComponent(product.slug)}`;

  return (
    <SpotlightCard
      className={`flex ${
        view === "list"
          ? "flex-col sm:flex-row sm:items-center justify-between gap-4 p-3"
          : "flex-col justify-between"
      } group hover:-translate-y-1 transition-all duration-300`}
    >
      <div className={view === "list" ? "flex flex-col sm:flex-row sm:items-center gap-4 flex-1 min-w-0" : ""}>
        <div
          className={`relative bg-[#F5F7F5] p-3 overflow-hidden flex items-center justify-center ${
            view === "list"
              ? "aspect-[4/3] sm:w-44 sm:h-32 sm:aspect-auto rounded-xl shrink-0"
              : "aspect-[4/3]"
          }`}
        >
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={name}
              loading="lazy"
              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="text-xs text-[#647477]">Uday Dairy Equipments</span>
          )}
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="absolute bottom-2 right-2 h-8 px-2.5 rounded-lg bg-white/95 border border-[#DBE2E5] text-[#143449] text-xs font-semibold inline-flex items-center gap-1 shadow-sm hover:bg-[#143449] hover:text-white transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              {isGu ? "ઝડપી જુઓ" : "Quick View"}
            </button>
          )}
        </div>

        <div className="p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#16745C]">
            <span className="truncate">{catName}</span>
            {product.sku && (
              <span className="font-mono text-[#647477] shrink-0">
                {product.sku}
              </span>
            )}
          </div>
          <h3 className="font-semibold text-[#143449] text-sm line-clamp-2">
            {name}
          </h3>
          {product.model && (
            <p className="text-xs text-[#647477]">{product.model}</p>
          )}
          {desc && (
            <p className="text-xs text-[#647477] line-clamp-2">{desc}</p>
          )}
        </div>
      </div>

      <div className={view === "list" ? "sm:w-64 shrink-0 space-y-2" : "px-4 pb-4 space-y-2"}>
        {onToggleCompare && (
          <button
            type="button"
            onClick={() => onToggleCompare(product)}
            className={`w-full h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
              isCompared
                ? "border-[#16745C] bg-[#16745C]/10 text-[#16745C]"
                : "border-[#DBE2E5] text-[#647477] hover:text-[#143449]"
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            {isCompared
              ? isGu
                ? "સરખામણીમાં ઉમેરેલ"
                : "Added to Compare"
              : isGu
              ? "સરખામણી કરો"
              : "Compare"}
          </button>
        )}

        <div className="flex items-center gap-2">
          <Link
            href={detailHref}
            prefetch={false}
            className="flex-1 h-9 px-3 rounded-lg border border-[#143449] text-[#143449] text-xs font-semibold inline-flex items-center justify-center hover:bg-[#143449] hover:text-white transition-colors"
          >
            {isGu ? "વિગતો જુઓ" : "View Details"}
          </Link>
          <Link
            href={quoteHref}
            prefetch={false}
            className="flex-1 h-9 px-3 rounded-lg bg-[#16745C] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#115E49] transition-colors"
          >
            {isGu ? "ક્વોટેશન" : "Request Quote"}
          </Link>
        </div>
      </div>
    </SpotlightCard>
  );
}
