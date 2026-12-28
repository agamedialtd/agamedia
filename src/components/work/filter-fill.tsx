"use client";

import { useEffect, useRef } from "react";

/**
 * The active filter's blue fill (D126).
 *
 * The filters are real links, so a filter change is a route change and the fill
 * is a new element in a new document tree. That is where a travelling fill is
 * usually lost. This one remembers the previous pill's index in sessionStorage,
 * and on mount slides in from that pill's rectangle — 220ms, transform only.
 *
 * With no stored index it simply appears; under reduced motion it appears
 * without travelling. Nothing here changes what a link does.
 */

const KEY = "work-filter-index";
const EASING = "cubic-bezier(0.22, 0.61, 0.36, 1)";

export function FilterFill({ index }: { index: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const raw = window.sessionStorage.getItem(KEY);
    window.sessionStorage.setItem(KEY, String(index));

    const node = ref.current;
    const pills = node?.closest("nav")?.querySelectorAll("a");
    if (raw === null || !node || !pills) return;

    const previous = Number(raw);
    if (!Number.isInteger(previous) || previous === index) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const from = pills[previous];
    if (!from) return;

    const to = node.getBoundingClientRect();
    const start = from.getBoundingClientRect();
    if (to.width === 0) return;

    node.animate(
      [
        {
          transform: `translate(${start.left - to.left}px, ${start.top - to.top}px) scaleX(${start.width / to.width})`,
        },
        { transform: "none" },
      ],
      { duration: 220, easing: EASING, fill: "both" },
    );
  }, [index]);

  return (
    <span
      ref={ref}
      aria-hidden
      className="absolute inset-0 origin-left rounded-full bg-signal"
    />
  );
}
