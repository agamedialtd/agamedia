"use client";

import { useEffect, useRef, useState } from "react";
import { readBrowserCapability } from "@/lib/motion/capability";

/**
 * The portfolio's pointer affordance (DESIGN_DIRECTION 8): a small pill that
 * follows the pointer over a project card. It is decorative — hidden from
 * assistive technology, never the only place an action exists — and it does not
 * mount at all without a fine pointer, motion permission and 1024px.
 */
export function PortfolioCursor() {
  const pill = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Decided after paint, like the hero gate: the capability check reads
    // layout and media state, and nothing may shift the first render.
    const decide = () => setEnabled(readBrowserCapability().cursor);
    const timer = window.setTimeout(decide, 200);

    const widthQuery = window.matchMedia("(min-width: 1024px)");
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    widthQuery.addEventListener("change", decide);
    reduceQuery.addEventListener("change", decide);

    return () => {
      window.clearTimeout(timer);
      widthQuery.removeEventListener("change", decide);
      reduceQuery.removeEventListener("change", decide);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const node = pill.current;
    if (!node) return;

    let visible = false;
    const setVisible = (next: boolean) => {
      if (next === visible) return;
      visible = next;
      node.dataset.visible = String(next);
    };

    const onMove = (event: PointerEvent) => {
      const over = event.target instanceof Element && event.target.closest("[data-cursor]") !== null;
      setVisible(over);
      if (!over) return;
      node.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    };
    const hide = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("pointerdown", hide);
    window.addEventListener("blur", hide);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("pointerdown", hide);
      window.removeEventListener("blur", hide);
      node.style.transform = "";
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={pill}
      aria-hidden
      data-visible="false"
      className="portfolio-cursor pointer-events-none fixed top-0 left-0 z-40 rounded-full bg-ink px-3.5 py-2 font-mono text-label uppercase text-paper select-none"
    >
      View
    </div>
  );
}
