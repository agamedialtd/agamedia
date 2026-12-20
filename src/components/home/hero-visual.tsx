"use client";

import dynamic from "next/dynamic";
import { Component, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { HeroPoster } from "@/components/home/hero-poster";
import { readBrowserCapability } from "@/lib/motion/capability";

/**
 * The poster is always the hero visual: server-rendered, static, and the thing
 * that is on screen before any JavaScript. When the capability gate allows
 * WebGL, the 3D layer is imported after hydration and fades in over the poster.
 * It is never the other way round (D37), and a gated device downloads none of it.
 */
const HeroScene = dynamic(() => import("@/components/home/hero-scene").then((mod) => mod.HeroScene), {
  ssr: false,
  loading: () => null,
});

/** A failed WebGL context must cost the layer, not the page. */
class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroVisual() {
  const wrapper = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [webgl, setWebgl] = useState(false);

  const collapse = useCallback(() => setWebgl(false), []);

  // Decide after paint, so the gate never delays the text that is the LCP.
  // Both media queries re-run the whole gate: dragging the window below 1024px
  // removes the layer, and turning reduced motion on mid-session removes it too.
  useEffect(() => {
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const widthQuery = window.matchMedia("(min-width: 1024px)");

    const decide = () => setWebgl(readBrowserCapability().webgl);

    const timer = window.setTimeout(decide, 300);
    reduceQuery.addEventListener("change", decide);
    widthQuery.addEventListener("change", decide);
    return () => {
      window.clearTimeout(timer);
      reduceQuery.removeEventListener("change", decide);
      widthQuery.removeEventListener("change", decide);
    };
  }, []);

  // Scroll position drives the lattice. Passive listeners only: the native
  // scrollbar stays authoritative and nothing is hijacked.
  useEffect(() => {
    if (!webgl) return;
    const element = wrapper.current;
    if (!element) return;

    const update = () => {
      const rect = element.getBoundingClientRect();
      const span = window.innerHeight + rect.height;
      const travelled = window.innerHeight - rect.top;
      progress.current = span > 0 ? Math.min(1, Math.max(0, travelled / span)) : 0;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [webgl]);

  return (
    <div ref={wrapper} className="relative aspect-[560/520] w-full" data-hero-visual>
      <div aria-hidden className="absolute inset-0">
        <HeroPoster />
      </div>

      {webgl ? (
        <div aria-hidden className="hero-canvas absolute inset-0" data-webgl="on">
          <SceneBoundary onError={collapse}>
            <Suspense fallback={null}>
              <HeroScene progress={progress} onCollapse={collapse} />
            </Suspense>
          </SceneBoundary>
        </div>
      ) : null}
    </div>
  );
}
