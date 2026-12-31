"use client";

import { useEffect, useState } from "react";

export function CountUp({
  from = 0,
  to,
  decimals = 0,
  durationMs = 900,
  suffix = "",
  className = "",
}: {
  from?: number;
  to: number;
  decimals?: number;
  durationMs?: number;
  suffix?: string;
  className?: string;
}) {
  const [value, setValue] = useState(to);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || durationMs <= 0) {
      setValue(to);
      return;
    }

    let frame = 0;
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(from + (to - from) * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setValue(to);
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to, durationMs]);

  return (
    <span className={className}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
