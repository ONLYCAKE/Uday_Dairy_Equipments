"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star, ExternalLink } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";

export interface PublicReviewItem {
  id: string;
  customerName: string;
  location: string | null;
  productName: string | null;
  rating: number;
  reviewTextEn: string | null;
  reviewTextGu: string | null;
  source: string;
  sourceUrl: string | null;
}

export function ReviewCarousel({
  reviews,
  locale = "en",
}: {
  reviews: PublicReviewItem[];
  locale?: "en" | "gu";
}) {
  const [idx, setIdx] = useState(0);
  if (reviews.length === 0) return null;

  const current = reviews[idx];
  const text = locale === "gu" ? current.reviewTextGu || current.reviewTextEn : current.reviewTextEn;

  return (
    <div className="space-y-4">
      <SpotlightCard className="p-6 sm:p-8" spotlightColor="rgba(197, 160, 99, 0.12)">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1" aria-label={`Rated ${current.rating} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < current.rating
                    ? "fill-[#C5A063] text-[#C5A063]"
                    : "text-[#DCE4E2]"
                }`}
              />
            ))}
            <span className="ml-2 text-xs font-semibold text-[#153548]">
              {current.rating}/5
            </span>
          </div>
          <span className="text-xs text-[#52646C] font-medium">
            Source: {current.source}
          </span>
        </div>

        <p className="text-base text-[#172B36] leading-relaxed">
          {text ||
            (locale === "gu"
              ? "ગ્રાહક દ્વારા રેટિંગ આપવામાં આવ્યું છે (લેખિત સમીક્ષા ઉપલબ્ધ નથી)."
              : "Customer rating recorded without written review text.")}
        </p>

        <div className="mt-4 pt-4 border-t border-[#DCE4E2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#52646C]">
          <div>
            <strong className="text-[#153548]">{current.customerName}</strong>
            {current.location ? ` • ${current.location}` : ""}
            {current.productName ? ` • ${current.productName}` : ""}
          </div>
          {current.sourceUrl && (
            <a
              href={current.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#16745B] font-semibold hover:underline"
            >
              Verify on {current.source}
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </SpotlightCard>

      {reviews.length > 1 && (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setIdx((p) => (p - 1 + reviews.length) % reviews.length)}
            aria-label="Previous review"
            className="w-10 h-10 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center justify-center text-[#153548] hover:border-[#16745B]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-[#52646C]">
            {idx + 1} / {reviews.length}
          </span>
          <button
            type="button"
            onClick={() => setIdx((p) => (p + 1) % reviews.length)}
            aria-label="Next review"
            className="w-10 h-10 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center justify-center text-[#153548] hover:border-[#16745B]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
