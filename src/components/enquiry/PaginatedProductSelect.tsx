"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface ProductOption {
  id: string;
  nameEn: string;
  sku?: string | null;
}

export function PaginatedProductSelect({
  id,
  value,
  products,
  placeholder,
  onChange,
}: {
  id: string;
  value: string;
  products: ProductOption[];
  placeholder: string;
  onChange: (productId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = products.find((p) => p.id === value);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function handleScroll(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 16) {
      setVisibleCount((prev) => Math.min(products.length, prev + 5));
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setVisibleCount(5);
        }}
        className="w-full h-10 px-2.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-sm flex items-center justify-between gap-2 text-left"
      >
        <span className="truncate">
          {selected
            ? `${selected.nameEn}${selected.sku ? ` (${selected.sku})` : ""}`
            : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 shrink-0 text-[#52646C]" />
      </button>

      {open && (
        <div
          onScroll={handleScroll}
          className="absolute z-30 mt-1 w-full max-h-44 overflow-y-auto rounded-lg border border-[#CBD5E1] bg-white shadow-lg py-1 text-sm"
        >
          <button
            type="button"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            className={`w-full text-left px-3 py-1.5 hover:bg-[#F1F5F9] ${
              value === "" ? "bg-[#E2E8F0] font-medium" : ""
            }`}
          >
            {placeholder}
          </button>
          {products.slice(0, visibleCount).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onChange(p.id);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-1.5 hover:bg-[#F1F5F9] truncate ${
                value === p.id ? "bg-[#E2E8F0] font-medium" : ""
              }`}
            >
              {p.nameEn} {p.sku ? `(${p.sku})` : ""}
            </button>
          ))}
          {visibleCount < products.length && (
            <div className="px-3 py-1 text-xs text-[#64748B] text-center border-t border-[#F1F5F9]">
              Scroll for more ({visibleCount}/{products.length})
            </div>
          )}
        </div>
      )}
    </div>
  );
}
