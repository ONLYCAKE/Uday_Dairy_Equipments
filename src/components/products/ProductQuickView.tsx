"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { CatalogProductItem } from "./InteractiveProductCard";

export function ProductQuickView({
  product,
  locale,
  onClose,
}: {
  product: CatalogProductItem | null;
  locale: "en" | "gu";
  onClose: () => void;
}) {
  const isGu = locale === "gu";

  useEffect(() => {
    if (!product) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  if (!product) return null;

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
    <div
      role="dialog"
      aria-modal="true"
      aria-label={name}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#16745C]">{catName}</p>
            <h2 className="text-lg font-bold text-[#143449] mt-0.5">{name}</h2>
            {product.sku && (
              <p className="text-xs font-mono text-[#647477]">SKU: {product.sku}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isGu ? "બંધ કરો" : "Close"}
            className="p-1.5 rounded-lg border border-[#DBE2E5] text-[#143449] hover:bg-[#F5F7F5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="aspect-[4/3] bg-[#F5F7F5] rounded-xl p-4 flex items-center justify-center">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={name}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-xs text-[#647477]">Uday Dairy Equipments</span>
          )}
        </div>

        {desc && (
          <p className="text-sm text-[#647477] leading-relaxed">{desc}</p>
        )}

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Link
            href={detailHref}
            prefetch={false}
            className="flex-1 h-10 px-4 rounded-lg border border-[#143449] text-[#143449] text-sm font-semibold inline-flex items-center justify-center hover:bg-[#143449] hover:text-white transition-colors"
          >
            {isGu ? "સંપૂર્ણ વિગતો જુઓ" : "View Full Details"}
          </Link>
          <Link
            href={quoteHref}
            prefetch={false}
            className="flex-1 h-10 px-4 rounded-lg bg-[#16745C] text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-[#115E49] transition-colors"
          >
            {isGu ? "ક્વોટેશન માંગો" : "Request Quote"}
          </Link>
        </div>
      </div>
    </div>
  );
}
