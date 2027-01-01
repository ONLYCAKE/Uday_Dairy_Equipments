"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface FeaturedProductItem {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  model?: string | null;
  imageUrl?: string | null;
  shortSpec?: string | null;
}

export function FeaturedProductCarousel({
  products,
  locale,
}: {
  products: FeaturedProductItem[];
  locale: "en" | "gu";
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const isGu = locale === "gu";

  if (products.length === 0) return null;

  function scrollByCard(dir: -1 | 1) {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div className="flex items-center justify-end gap-2 mb-3">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label={isGu ? "પાછલું ઉત્પાદન" : "Previous products"}
          className="hidden sm:inline-flex items-center justify-center w-9 h-10 rounded-full border border-[#DBE2E5] bg-white text-[#143449] hover:bg-[#F5F7F5] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label={isGu ? "આગળનું ઉત્પાદન" : "Next products"}
          className="hidden sm:inline-flex items-center justify-center w-9 h-10 rounded-full border border-[#DBE2E5] bg-white text-[#143449] hover:bg-[#F5F7F5] transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={trackRef}
        tabIndex={0}
        aria-label={isGu ? "મુખ્ય ઉત્પાદનો" : "Featured products"}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16745C] rounded-xl"
      >
        {products.map((p) => {
          const detailHref = isGu
            ? `/gu/products/${p.categorySlug}/${p.slug}`
            : `/products/${p.categorySlug}/${p.slug}`;
          const quoteHref = isGu
            ? `/gu/request-quote?product=${encodeURIComponent(p.slug)}`
            : `/request-quote?product=${encodeURIComponent(p.slug)}`;

          return (
            <div
              key={p.id}
              className="snap-start shrink-0 w-[260px] sm:w-[290px] rounded-2xl border border-[#DBE2E5] bg-white overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#16745C]/50 hover:shadow-md group"
            >
              <div>
                <div className="aspect-[4/3] bg-[#F5F7F5] overflow-hidden">
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#52646C]">
                      Uday Dairy Equipments
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-semibold text-[#143449] text-sm line-clamp-2">
                    {p.name}
                  </h3>
                  {p.model && (
                    <p className="text-xs text-[#52646C]">{p.model}</p>
                  )}
                  {p.shortSpec && (
                    <p className="text-xs text-[#52646C] line-clamp-2">
                      {p.shortSpec}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-4 pb-4 flex items-center gap-2">
                <Link
                  href={detailHref}
                  prefetch={false}
                  className="flex-1 h-10 px-3 rounded-lg border border-[#143449] text-[#143449] text-xs font-semibold inline-flex items-center justify-center hover:bg-[#143449] hover:text-white transition-colors"
                >
                  {isGu ? "વિગતો જુઓ" : "View Details"}
                </Link>
                <Link
                  href={quoteHref}
                  prefetch={false}
                  className="flex-1 h-10 px-3 rounded-lg bg-[#16745C] text-white text-xs font-semibold inline-flex items-center justify-center hover:bg-[#115E49] transition-colors"
                >
                  {isGu ? "પૂછપરછ કરો" : "Enquire"}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
