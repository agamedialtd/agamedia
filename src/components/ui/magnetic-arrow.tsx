"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * A call-to-action arrow that leans toward the pointer, at most 3px (D127).
 *
 * The label never moves, so the control still reads as a sentence and the
 * movement stays in the corner of the eye. One animation frame per pointer
 * move, transform only. Under reduced motion the arrow never moves at all.
 */
export function MagneticArrow({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const target = node?.parentElement;
    if (!node || !target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let next: { x: number; y: number } | null = null;

    const paint = () => {
      frame = 0;
      if (!node || !next) return;
      node.style.transform = `translate(${next.x}px, ${next.y}px)`;
    };

    const onMove = (event: PointerEvent) => {
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      next = {
        x: Math.max(-3, Math.min(3, dx * 3)),
        y: Math.max(-2, Math.min(2, dy * 2)),
      };
      if (frame === 0) frame = window.requestAnimationFrame(paint);
    };

    const reset = () => {
      node.style.transform = "";
    };

    target.addEventListener("pointermove", onMove, { passive: true });
    target.addEventListener("pointerleave", reset);
    return () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", reset);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className={cn("inline-block transition-transform duration-200 ease-brand", className)}
    >
      →
    </span>
  );
}
