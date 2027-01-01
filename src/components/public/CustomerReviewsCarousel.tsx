"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Star, User } from "lucide-react";
import { CountUp } from "@/components/ui/CountUp";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

export interface PublicReviewItem {
  id: string;
  rating: number;
  comment?: string | null;
  authorName?: string | null;
  location?: string | null;
  source?: string | null;
  sourceUrl?: string | null;
  createdAt?: string | Date | null;
}

export function CustomerReviewsCarousel({
  reviews,
  locale = "en",
  indiamartUrl = "https://www.indiamart.com/udaydairyequipments/",
}: {
  reviews: PublicReviewItem[];
  locale?: "en" | "gu";
  indiamartUrl?: string;
}) {
  const isGu = locale === "gu";
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Filter to genuine individual reviews that have actual written comment text
  const writtenReviews = reviews.filter(
    (r) => typeof r.comment === "string" && r.comment.trim().length > 0
  );

  function scrollToIndex(idx: number) {
    if (!trackRef.current) return;
    const clamped = Math.max(0, Math.min(writtenReviews.length - 1, idx));
    setActiveIndex(clamped);
    const child = trackRef.current.children[clamped] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    }
  }

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <div className="mb-6">
        <h2 className="text-[28px] lg:text-[34px] font-bold text-[#143449]">
          {isGu ? "ગ્રાહક રેટિંગ અને સમીક્ષાઓ" : "Customer Ratings & Reviews"}
        </h2>
        <p className="text-sm text-[#52646C] mt-1">
          {isGu
            ? "અમારા ડેરી સાધનોના ખરીદદારો તરફથી પ્રતિસાદ."
            : "Feedback from our dairy equipment buyers."}
        </p>
      </div>

      {/* Aggregate Rating Summary */}
      <SpotlightCard className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-[#143449]">
                <CountUp to={4.2} decimals={1} />
              </span>
              <span className="text-base font-medium text-[#52646C]">/ 5</span>
            </div>
            <div className="flex items-center gap-1" aria-label="4.2 out of 5 stars">
              {[1, 2, 3, 4].map((n) => (
                <Star key={n} className="w-5 h-5 fill-[#D4AA5E] text-[#D4AA5E]" />
              ))}
              <span className="relative inline-block w-5 h-5">
                <Star className="w-5 h-5 text-[#DBE2E5]" />
                <span className="absolute inset-0 overflow-hidden w-[25%]">
                  <Star className="w-5 h-5 fill-[#D4AA5E] text-[#D4AA5E]" />
                </span>
              </span>
            </div>
            <p className="text-sm text-[#52646C]">
              {isGu
                ? "IndiaMART પર 5 ખરીદદારોના રેટિંગ પર આધારિત."
                : "Based on 5 buyer ratings on IndiaMART."}
            </p>
          </div>

          <a
            href={indiamartUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#143449] text-white text-xs font-semibold hover:bg-[#1c4662] transition-colors shrink-0"
          >
            {isGu ? "IndiaMART પ્રોફાઇલ જુઓ" : "View IndiaMART Profile"}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </SpotlightCard>

      {/* Individual Reviews Carousel (only when >= 2 genuine written reviews exist) */}
      {writtenReviews.length >= 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex <= 0}
              aria-label={isGu ? "પાછલી સમીક્ષા" : "Previous review"}
              className="inline-flex items-center justify-center w-9 h-10 rounded-full border border-[#DBE2E5] bg-white text-[#143449] hover:bg-[#F5F7F5] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex >= writtenReviews.length - 1}
              aria-label={isGu ? "આગળની સમીક્ષા" : "Next review"}
              className="inline-flex items-center justify-center w-9 h-10 rounded-full border border-[#DBE2E5] bg-white text-[#143449] hover:bg-[#F5F7F5] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            ref={trackRef}
            tabIndex={0}
            aria-label={isGu ? "ગ્રાહક સમીક્ષાઓ" : "Customer reviews"}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") scrollToIndex(activeIndex + 1);
              if (e.key === "ArrowLeft") scrollToIndex(activeIndex - 1);
            }}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16745C] rounded-2xl"
          >
            {writtenReviews.map((r) => (
              <div
                key={r.id}
                className="snap-start shrink-0 w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)] rounded-2xl border border-[#DBE2E5] bg-white p-5 shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: Math.round(r.rating) }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-[#D4AA5E] text-[#D4AA5E]"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#143449] leading-relaxed">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F5F7F5] flex items-center justify-between gap-2 text-xs text-[#52646C]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#F5F7F5] text-[#143449] shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <div className="truncate">
                      {r.authorName && (
                        <p className="font-semibold text-[#143449] truncate">
                          {r.authorName}
                        </p>
                      )}
                      {r.location && <p className="truncate">{r.location}</p>}
                    </div>
                  </div>
                  {r.source && <span className="shrink-0">{r.source}</span>}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2">
            {writtenReviews.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => scrollToIndex(i)}
                aria-label={`${isGu ? "સમીક્ષા" : "Review"} ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === activeIndex ? "w-6 bg-[#16745C]" : "w-2 bg-[#DBE2E5]"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
