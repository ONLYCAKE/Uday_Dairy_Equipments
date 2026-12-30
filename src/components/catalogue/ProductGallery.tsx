"use client";

import { useState } from "react";
import Image from "next/image";

interface MediaItem {
  id: string;
  url: string;
  altEn: string;
}

export function ProductGallery({ media }: { media: MediaItem[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = media[selectedIdx] || media[0];

  if (!active) {
    return (
      <div className="relative aspect-[4/3] bg-white border border-[#DCE4E2] rounded-2xl overflow-hidden flex items-center justify-center text-sm text-[#52646C]">
        Verified product photo pending
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] bg-white border border-[#DCE4E2] rounded-2xl overflow-hidden">
        <Image
          src={active.url}
          alt={active.altEn}
          fill
          className="object-contain p-4"
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>
      {media.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {media.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-label={`View image ${idx + 1}: ${m.altEn}`}
              className={`relative aspect-[4/3] bg-white rounded-lg overflow-hidden border-2 transition-colors ${
                idx === selectedIdx ? "border-[#16745B]" : "border-[#DCE4E2]"
              }`}
            >
              <Image
                src={m.url}
                alt={m.altEn}
                fill
                className="object-contain p-1"
                sizes="120px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
