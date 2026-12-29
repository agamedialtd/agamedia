"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * The eyebrow above the headline (29 Dec 2026): one word at a time, from three,
 * each in its own shade of blue, with a fast curved swipe between them.
 *
 * The three labels share one grid cell, so the line's width never jumps. A word
 * leaves upward with a slight tilt and its replacement rises from below: two
 * opposite curves passing each other, transform and opacity only, 380 ms. Words
 * ahead of the current one wait below the line, words behind it park above, so a
 * single index drives every state and wrapping behaves the same way.
 *
 * It stops under reduced motion, leaving the first word in place. The rotating
 * text is hidden from assistive technology — a value changing every 2.4 seconds
 * under the reading position is noise — and a static sentence with the same
 * meaning is offered instead.
 */
const items = [
  { label: "Business growth", tone: "text-signal" },
  { label: "Design", tone: "text-signal-mid" },
  { label: "Technology", tone: "text-signal-ink" },
];

const intervalMs = 2400;

export function HeroEyebrow() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="font-mono text-[10px] tracking-[0.22em] uppercase">
      <span className="sr-only">Business growth, design and technology</span>
      <span
        aria-hidden
        className="relative grid h-[1.15em] w-fit overflow-hidden pr-[0.18em] whitespace-nowrap"
      >
        {items.map((item, position) => {
          const state =
            position === index
              ? "translate-y-0 rotate-0 opacity-100"
              : position < index
                ? "-translate-y-[105%] -rotate-[6deg] opacity-0"
                : "translate-y-[105%] rotate-[6deg] opacity-0";

          return (
            <span
              key={item.label}
              className={cn(
                "col-start-1 row-start-1 leading-[1.15] transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform motion-reduce:transition-none",
                item.tone,
                state,
              )}
            >
              {item.label}
            </span>
          );
        })}
      </span>
    </p>
  );
}
