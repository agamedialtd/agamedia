"use client";

import { useEffect, useRef } from "react";

/**
 * A soft light that follows the pointer across a media frame (D126).
 *
 * It attaches to the frame it sits inside rather than wrapping it, so no markup
 * or layout changes: the parent's pointer position is written to two CSS
 * variables on one animation frame, and the sheen is a radial gradient. The
 * light is feedback, the travel is motion — under reduced motion it stays
 * centred and still appears on hover.
 */
export function FrameLight() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const frame = node?.parentElement;
    if (!node || !frame) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId = 0;
    let pending: { x: number; y: number } | null = null;

    const paint = () => {
      frameId = 0;
      if (!pending) return;
      node.style.setProperty("--light-x", `${pending.x}%`);
      node.style.setProperty("--light-y", `${pending.y}%`);
    };

    const onMove = (event: PointerEvent) => {
      if (reduce.matches) return;
      const rect = frame.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pending = {
        x: ((event.clientX - rect.left) / rect.width) * 100,
        y: ((event.clientY - rect.top) / rect.height) * 100,
      };
      if (frameId === 0) frameId = window.requestAnimationFrame(paint);
    };

    frame.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      frame.removeEventListener("pointermove", onMove);
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover/frame:opacity-100"
      style={{
        background:
          "radial-gradient(240px circle at var(--light-x, 50%) var(--light-y, 50%), rgba(255,255,255,0.26), transparent 68%)",
      }}
    />
  );
}
