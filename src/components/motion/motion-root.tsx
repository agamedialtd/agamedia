"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { readBrowserCapability } from "@/lib/motion/capability";

/**
 * Renders nothing. Runs the capability gate once per route and, only when the
 * gate is open, imports the motion system. A gated device downloads neither
 * GSAP nor Lenis; a device that has never run this code sees the CSS in its
 * unstyled state, so content is never hidden by a failed script.
 *
 * `data-motion="on"` is what pre-hides `[data-reveal]` and `[data-rule]`
 * elements. It stays on the document while the layout is alive, and the
 * `prefers-reduced-motion` media query in globals.css restores everything if the
 * visitor changes the setting mid-session.
 */
export function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    const capability = readBrowserCapability();
    if (!capability.motion) return;

    const root = document.documentElement;
    root.dataset.motion = "on";

    let dispose: (() => void) | undefined;
    let cancelled = false;

    // If the chunk never arrives, nothing may stay hidden.
    const safety = window.setTimeout(() => {
      if (!dispose) root.removeAttribute("data-motion");
    }, 4000);

    // Turning reduced motion on mid-session stops the system and hands every
    // element back to the CSS guard, which restores its final state.
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopForReducedMotion = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      dispose?.();
      dispose = undefined;
      root.removeAttribute("data-motion");
    };
    reduceQuery.addEventListener("change", stopForReducedMotion);

    import("@/components/motion/scroll-system")
      .then(({ startScrollSystem }) => {
        if (cancelled) return;
        window.clearTimeout(safety);
        return startScrollSystem({ smoothScroll: capability.smoothScroll }).then((stop) => {
          if (cancelled) {
            stop();
            return;
          }
          dispose = stop;
        });
      })
      .catch(() => {
        window.clearTimeout(safety);
        root.removeAttribute("data-motion");
      });

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      reduceQuery.removeEventListener("change", stopForReducedMotion);
      dispose?.();
    };
  }, [pathname]);

  return null;
}
