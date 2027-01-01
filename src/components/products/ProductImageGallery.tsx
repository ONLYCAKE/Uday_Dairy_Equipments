"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

export function ProductImageGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (images.length === 0) {
    return (
      <div className="aspect-[4/3] rounded-2xl border border-[#DBE2E5] bg-[#F5F7F5] flex items-center justify-center text-sm text-[#647477]">
        Uday Dairy Equipments
      </div>
    );
  }

  const current = images[active] ?? images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] rounded-2xl border border-[#DBE2E5] bg-[#F5F7F5] p-4 flex items-center justify-center overflow-hidden">
        <img
          src={current}
          alt={alt}
          className="w-full h-full object-contain"
        />
        <button
          type="button"
          onClick={() => setLightbox(true)}
          aria-label="Zoom image"
          className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 border border-[#DBE2E5] text-[#143449] hover:bg-white shadow-sm"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActive((i) => Math.max(0, i - 1))}
              disabled={active === 0}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#DBE2E5] text-[#143449] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActive((i) => Math.min(images.length - 1, i + 1))}
              disabled={active === images.length - 1}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#DBE2E5] text-[#143449] disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((src, idx) => (
            <button
              key={src + idx}
              type="button"
              onClick={() => setActive(idx)}
              className={`w-16 h-16 shrink-0 rounded-lg border p-1 bg-[#F5F7F5] ${
                idx === active ? "border-[#16745C] ring-2 ring-[#16745C]/30" : "border-[#DBE2E5]"
              }`}
            >
              <img src={src} alt={`${alt} ${idx + 1}`} className="w-full h-full object-contain" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="Close zoom"
            className="absolute top-4 right-4 p-2 rounded-full bg-white text-[#143449]"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={current}
            alt={alt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-xl bg-white p-2"
          />
        </div>
      )}
    </div>
  );
}
