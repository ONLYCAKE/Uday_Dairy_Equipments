"use client";

import { useEffect, useState } from "react";

export function BlurText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <span
      className={`inline-block transition-all duration-700 ease-out motion-reduce:transition-none ${
        visible ? "opacity-100 blur-0 translate-y-0" : "opacity-0 blur-sm translate-y-2"
      } ${className}`}
    >
      {text}
    </span>
  );
}
