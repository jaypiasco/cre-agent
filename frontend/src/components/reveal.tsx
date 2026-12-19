"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type RevealVariant = "up" | "left" | "right" | "scale" | "line";

interface RevealProps {
  children?: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: RevealVariant;
}

/**
 * Editorial scroll-triggered reveal using IntersectionObserver (trigger once).
 * Animates compositor-only properties (opacity & transform) and respects
 * prefers-reduced-motion: reduce via CSS media query in globals.css.
 */
export function Reveal({
  children,
  className,
  delayMs = 0,
  variant = "up",
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={
        delayMs > 0
          ? ({ "--reveal-delay": `${delayMs}ms` } as React.CSSProperties)
          : undefined
      }
      className={cn(
        visible
          ? `reveal-visible-${variant}`
          : `reveal-hidden reveal-hidden-${variant}`,
        className
      )}
    >
      {children}
    </div>
  );
}
