/**
 * The site's motion system. Loaded only by `MotionRoot`, only after the
 * capability gate passes, and only in the browser — importing this module pulls
 * GSAP and ScrollTrigger; Lenis is a further chunk inside it.
 *
 * Rules it implements (DESIGN_DIRECTION 8):
 * - one GSAP context per page, reverted before the next one starts;
 * - section reveals are opacity plus a 24px rise, 480ms, once;
 * - every rule, the footer wordmark and the hero pulse are transform-only;
 * - Lenis smooths the wheel on desktop pointer devices and is otherwise absent.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

import { keyboardScrollDestination } from "@/lib/motion/keyboard-scroll";
import { HERO_PULSE_SVG_OFFSETS } from "@/lib/motion/pulse";

const REVEAL_DURATION = 0.48;
const RULE_DURATION = 0.48;
const WORDMARK_PARALLAX_PERCENT = 8;
const WORDMARK_SCRUB = 0.4;
const PULSE_STEP_DURATION = 1.6;

/** Keys typed in here belong to the field, never to the page. */
const EDITABLE_SELECTOR = "input, textarea, select, [contenteditable='true']";

export async function startScrollSystem({
  smoothScroll,
}: {
  smoothScroll: boolean;
}): Promise<() => void> {
  gsap.registerPlugin(ScrollTrigger);

  const context = gsap.context(() => {
    for (const element of gsap.utils.toArray<HTMLElement>("[data-reveal]")) {
      gsap.to(element, {
        opacity: 1,
        y: 0,
        duration: REVEAL_DURATION,
        ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 92%", once: true },
      });
    }

    for (const element of gsap.utils.toArray<HTMLElement>("[data-rule]")) {
      gsap.to(element, {
        scaleX: 1,
        duration: RULE_DURATION,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 95%", once: true },
      });
    }

    const wordmark = document.querySelector<HTMLElement>("[data-wordmark]");
    if (wordmark) {
      gsap.to(wordmark, {
        yPercent: -WORDMARK_PARALLAX_PERCENT,
        ease: "none",
        scrollTrigger: {
          trigger: wordmark,
          start: "top bottom",
          end: "bottom bottom",
          scrub: WORDMARK_SCRUB,
        },
      });
    }

    const pulse = document.querySelector<SVGCircleElement>("[data-hero-pulse]");
    if (pulse) {
      const timeline = gsap.timeline({
        repeat: -1,
        defaults: { duration: PULSE_STEP_DURATION, ease: "power2.inOut" },
      });
      for (const [x, y] of HERO_PULSE_SVG_OFFSETS) {
        timeline.to(pulse, { x, y });
      }
    }
  });

  let lenis: Lenis | null = null;
  let tick: ((time: number) => void) | null = null;
  let onKeyDown: ((event: KeyboardEvent) => void) | null = null;
  let onScrollEnd: (() => void) | null = null;

  // Lenis is a second chunk, requested only by a desktop pointer device that
  // asked for smoothing. A phone never downloads it.
  if (smoothScroll) {
    const { default: SmoothScroll } = await import("lenis");
    lenis = new SmoothScroll({ duration: 1.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // A scrollbar drag or find-in-page jump is native too: adopt wherever the
    // browser landed instead of letting the stored target pull the page back.
    const adoptNativeScroll = () => {
      if (!lenis) return;
      const top = window.scrollY;
      // Lenis's own animation ending is not a native jump.
      if (Math.abs(top - lenis.animatedScroll) < 1) return;
      lenis.scrollTo(top, { immediate: true, force: true, programmatic: false });
    };

    // Smoothing must never make the keyboard a second-class scroller. Lenis's
    // own target would otherwise win over the browser's jump, so the keyboard
    // keys are mapped to the same distances the browser uses and applied
    // through Lenis in one frame; text fields and modified keys are left alone.
    onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(EDITABLE_SELECTOR)) return;

      const root = document.documentElement;
      const destination = keyboardScrollDestination({
        key: event.key,
        current: window.scrollY,
        maximum: root.scrollHeight - window.innerHeight,
        viewport: window.innerHeight,
        shiftKey: event.shiftKey,
      });
      if (destination === null) return;

      event.preventDefault();
      lenis?.scrollTo(destination, { immediate: true, force: true });
    };
    onScrollEnd = adoptNativeScroll;
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });
  }

  ScrollTrigger.refresh();
  void document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    if (tick) {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
    }
    if (onKeyDown) window.removeEventListener("keydown", onKeyDown);
    if (onScrollEnd) window.removeEventListener("scrollend", onScrollEnd);
    lenis?.destroy();
    lenis = null;
    context.revert();
  };
}
