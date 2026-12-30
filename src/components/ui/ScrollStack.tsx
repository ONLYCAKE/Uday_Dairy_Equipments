"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Star, ExternalLink } from "lucide-react";
import type { PublicReviewItem } from "./ReviewCarousel";
import "./ScrollStack.css";

const resolveOffset = (value: string | number, size: number) => {
  if (typeof value === "number") return value;
  const text = String(value).trim();
  if (text.endsWith("%")) return (parseFloat(text) / 100) * size;
  return parseFloat(text) || 0;
};

const toLength = (value: string | number) =>
  typeof value === "number" ? `${value}px` : value;

export function ScrollStackItem({
  children,
  itemClassName = "",
  style,
}: {
  children: ReactNode;
  itemClassName?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`scroll-stack-card ${itemClassName}`.trim()} style={style}>
      {children}
      <span className="scroll-stack-card__shade" aria-hidden="true" />
    </div>
  );
}

interface ScrollStackBaseProps {
  children: ReactNode;
  className?: string;
  itemDistance?: number;
  itemStackDistance?: number;
  stackPosition?: string | number;
  itemScale?: number;
  baseScale?: number;
  dimAmount?: number;
  holdDistance?: number;
}

export function ScrollStackContainer({
  children,
  className = "",
  itemDistance = 60,
  itemStackDistance = 18,
  stackPosition = "8%",
  itemScale = 0.04,
  baseScale = 0.85,
  dimAmount = 0.12,
  holdDistance = 120,
}: ScrollStackBaseProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    const end = endRef.current;
    if (!root || !inner || !end) return undefined;

    let frame = 0;
    const update = () => {
      frame = 0;
      const slots = Array.from(inner.children).filter((c) =>
        c.hasAttribute("data-stack-slot")
      ) as HTMLElement[];
      if (!slots.length) return;

      const viewHeight = root.clientHeight;
      const viewTop = root.getBoundingClientRect().top + root.clientTop;
      const stackTop = resolveOffset(stackPosition, viewHeight);
      const heights = slots.map((s) => s.offsetHeight);
      const tops = slots.map((s) => s.getBoundingClientRect().top);
      const lastPin = stackTop + (slots.length - 1) * itemStackDistance;
      const endHeight =
        holdDistance + Math.max(0, viewHeight - lastPin - heights[heights.length - 1]);

      inner.style.paddingTop = `${stackTop}px`;
      end.style.height = `${endHeight}px`;

      const depths = slots.map(() => 0);
      for (let j = 1; j < slots.length; j++) {
        const pinBefore = viewTop + stackTop + (j - 1) * itemStackDistance;
        const start = pinBefore + heights[j - 1];
        const span = Math.max(1, start - pinBefore - itemStackDistance);
        const cover = Math.min(1, Math.max(0, (start - tops[j]) / span));
        for (let i = 0; i < j; i++) depths[i] += cover;
      }

      const dimStep = Math.min(Math.max(dimAmount, 0), 1);
      slots.forEach((slot, i) => {
        const card = slot.firstElementChild as HTMLElement | null;
        if (!card) return;
        const depth = depths[i];
        const scale = Math.max(Math.min(baseScale, 1), 1 - depth * itemScale);
        const dim = 1 - Math.pow(1 - dimStep, depth);
        card.style.transform =
          depth < 0.0005 ? "" : `perspective(1200px) scale(${scale.toFixed(4)})`;
        card.style.setProperty("--scroll-stack-dim", dim.toFixed(3));
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    observer.observe(inner);
    root.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [itemDistance, itemStackDistance, stackPosition, itemScale, baseScale, dimAmount, holdDistance]);

  return (
    <div ref={rootRef} className={`scroll-stack scroll-stack--contained ${className}`.trim()}>
      <div ref={innerRef} className="scroll-stack__inner">
        {items.map((child, index) => {
          const gap = itemDistance - (items.length - index) * itemStackDistance;
          return (
            <Fragment key={isValidElement(child) ? (child.key ?? index) : index}>
              {index > 0 && (
                <div
                  aria-hidden="true"
                  style={{ height: Math.max(0, gap), marginTop: Math.min(0, gap) }}
                />
              )}
              <div
                data-stack-slot=""
                className="scroll-stack__slot"
                style={{
                  top: `calc(${toLength(stackPosition)} + ${index * itemStackDistance}px)`,
                  marginBottom: (items.length - 1 - index) * itemStackDistance,
                  zIndex: index + 1,
                }}
              >
                {child}
              </div>
            </Fragment>
          );
        })}
        <div ref={endRef} className="scroll-stack__end" aria-hidden="true" />
      </div>
    </div>
  );
}

export function ScrollStack({
  reviews,
  locale = "en",
}: {
  reviews: PublicReviewItem[];
  locale?: "en" | "gu";
}) {
  const items = reviews.slice(0, 5);
  if (items.length === 0) return null;

  return (
    <div className="max-w-2xl mx-auto h-[380px]">
      <ScrollStackContainer>
        {items.map((item) => {
          const rating = Math.min(5, Math.max(1, item.rating));
          const text =
            locale === "gu" ? item.reviewTextGu || item.reviewTextEn : item.reviewTextEn;
          return (
            <ScrollStackItem key={item.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1" aria-label={`Rated ${rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rating ? "fill-[#C5A063] text-[#C5A063]" : "text-[#DCE4E2]"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-[#153548]">
                    {rating} / 5
                  </span>
                </div>
                <span className="text-xs text-[#52646C] font-medium">
                  Source: {item.source}
                </span>
              </div>

              <p className="text-base text-[#172B36] leading-relaxed">
                {text ||
                  (locale === "gu"
                    ? "ગ્રાહક દ્વારા રેટિંગ આપવામાં આવ્યું છે."
                    : "Customer rating recorded without written review text.")}
              </p>

              <div className="mt-4 pt-4 border-t border-[#DCE4E2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#52646C]">
                <div>
                  <strong className="text-[#153548]">{item.customerName}</strong>
                  {item.location ? ` • ${item.location}` : ""}
                  {item.productName ? ` • ${item.productName}` : ""}
                </div>
                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#16745B] font-semibold hover:underline"
                  >
                    Verify on {item.source}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </ScrollStackItem>
          );
        })}
      </ScrollStackContainer>
    </div>
  );
}
