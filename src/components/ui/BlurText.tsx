"use client";

import { useEffect, useState } from "react";

interface BlurTextProps {
  text: string;
  className?: string;
}

export function BlurText({ text, className = "" }: BlurTextProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <span
      className={`inline-block transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:blur-0 ${
        visible ? "opacity-100 blur-0 translate-y-0" : "opacity-90 blur-[2px] translate-y-1"
      } ${className}`}
    >
      {text}
    </span>
  );
}
