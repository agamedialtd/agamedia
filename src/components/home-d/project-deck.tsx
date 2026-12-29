"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AutoVideo } from "@/components/media/auto-video";
import type { PublishedProjectMedia } from "@/content/visibility";
import { cn } from "@/lib/cn";

/**
 * The project showcase (29 Dec 2026).
 *
 * It is a fan deck, not a slider: one project sits upright in the centre and
 * the rest fan away behind it in mirrored pairs, each pair lower, smaller and
 * more rotated than the one in front. The geometry is measured from the
 * reference at osmo.supply (a 604px card inside a 1227px stage; depth steps of
 * 25% / 45% / 55% translation, 5° / 10° / 15° rotation and 0.9 / 0.75 / 0.6
 * scale), so movement is deliberate and identical on every transition rather
 * than invented per project.
 *
 * Advancing shifts every card exactly one step. Only transform and opacity
 * animate, at 760ms with the site easing, so the deck cannot cause layout work.
 * Reduced motion keeps the composition and drops the movement: the global
 * stylesheet removes transform transitions and autoplay never starts. The
 * projects remain readable without any of it — the caption, the counter and the
 * links are text and real anchors, and all five are listed in full on /work.
 */

export type DeckSlide = {
  slug: string;
  name: string;
  category: string | null;
  year: number | null;
  cover: PublishedProjectMedia | null;
};

type Placement = {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  z: number;
  opacity: number;
};

/** Mirrored fan positions, index 0 being the card in front. */
const placements: Placement[] = [
  { x: 0, y: 0, rotate: 0, scale: 1, z: 50, opacity: 1 },
  { x: 25, y: 5, rotate: 5, scale: 0.9, z: 40, opacity: 1 },
  { x: 45, y: 7, rotate: 10, scale: 0.75, z: 30, opacity: 1 },
  { x: 55, y: 5, rotate: 15, scale: 0.6, z: 20, opacity: 0 },
];

export function placementFor(delta: number): Placement {
  const depth = Math.min(Math.abs(delta), placements.length - 1);
  const placement = placements[depth];
  const side = delta === 0 ? 0 : Math.sign(delta);
  return { ...placement, x: placement.x * side, rotate: placement.rotate * side };
}

/** Shortest signed distance around the ring, so five cards never jump backwards. */
export function circularDelta(index: number, active: number, total: number): number {
  let delta = index - active;
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  return delta;
}

const autoplayIntervalMs = 5000;
const swipeThresholdPx = 56;

export function ProjectDeck({ slides }: { slides: DeckSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ id: number; startX: number; startY: number } | null>(null);
  const total = slides.length;

  const select = useCallback(
    (index: number) => {
      setActive(((index % total) + total) % total);
    },
    [total],
  );

  const step = useCallback(
    (direction: 1 | -1) => {
      setActive((current) => (current + direction + total) % total);
    },
    [total],
  );

  /* The deck advances itself every five seconds and pauses while the pointer is
     over it (or while it holds keyboard focus), resuming when it is left — the
     pacing a visitor reading down the page expects, without taking the control
     away from the one who has stopped to look. It never runs off screen, in a
     background tab, or under reduced motion. */
  useEffect(() => {
    if (total < 2) return;
    const stage = stageRef.current;
    if (!stage) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.45,
    });
    observer.observe(stage);

    let timer = 0;
    if (inView && !paused && !reduce.matches && drag === null) {
      timer = window.setInterval(() => {
        setActive((current) => (current + 1) % total);
      }, autoplayIntervalMs);
    }

    return () => {
      observer.disconnect();
      if (timer) window.clearInterval(timer);
    };
  }, [drag, inView, paused, total]);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerRef.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY };
    setDrag(0);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.startX;
    const dy = event.clientY - pointer.startY;
    /* A vertical gesture belongs to the page, not the deck. */
    if (drag === 0 && Math.abs(dy) > Math.abs(dx)) {
      pointerRef.current = null;
      setDrag(null);
      return;
    }
    setDrag(dx);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const pointer = pointerRef.current;
    const dx = pointer ? event.clientX - pointer.startX : 0;
    pointerRef.current = null;
    setDrag(null);
    if (!pointer || Math.abs(dx) < swipeThresholdPx) return;
    step(dx < 0 ? 1 : -1);
  }

  if (total === 0) return null;

  const current = slides[active];
  const counter = `${String(active + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  const caption = [current.category, current.year === null ? null : String(current.year)]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <div
        ref={stageRef}
        className="relative mx-auto h-[260px] w-full max-w-[1200px] touch-pan-y overflow-hidden select-none sm:h-[340px] md:h-[420px] lg:h-[480px]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {slides.map((slide, index) => {
          const delta = circularDelta(index, active, total);
          const placement = placementFor(delta);
          const isActive = delta === 0;
          const dragging = isActive && drag !== null;

          const transform = [
            "translate(-50%, -50%)",
            `translate(${placement.x}%, ${placement.y}%)`,
            `rotate(${placement.rotate}deg)`,
            `scale(${placement.scale})`,
            dragging ? `translateX(${drag}px)` : "",
          ]
            .filter(Boolean)
            .join(" ");

          const face = (
            <span className="relative block aspect-[10/7] w-full overflow-hidden rounded-[18px] bg-[#17181c] ring-1 ring-white/10">
              {slide.cover ? (
                slide.cover.mediaType === "video" ? (
                  <AutoVideo
                    media={slide.cover}
                    sizes="(max-width: 640px) 86vw, 600px"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={slide.cover.filePath}
                    alt={slide.cover.altText}
                    width={slide.cover.width}
                    height={slide.cover.height}
                    sizes="(max-width: 640px) 86vw, 600px"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )
              ) : (
                <span className="absolute inset-0 flex items-end p-5">
                  <span className="text-[15px] font-medium text-white/80">{slide.name}</span>
                </span>
              )}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.5)_0%,rgba(0,0,0,0)_36%)]"
              />
            </span>
          );

          return (
            <div
              key={slide.slug}
              className={cn(
                "deck-face absolute top-1/2 left-1/2 w-[62vw] origin-center sm:w-[min(44vw,588px)]",
                !isActive && "cursor-pointer",
                Math.abs(delta) > 1 && "hidden sm:block",
              )}
              style={{
                transform,
                zIndex: placement.z,
                opacity: placement.opacity,
                pointerEvents: placement.opacity === 0 ? "none" : undefined,
                transition: dragging ? "none" : undefined,
              }}
            >
              {isActive ? (
                <Link
                  href={`/work/${slide.slug}`}
                  className="block rounded-[18px] focus-visible:outline-offset-4"
                  draggable={false}
                  aria-label={`Open the ${slide.name} case study`}
                >
                  {face}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => select(index)}
                  tabIndex={placement.opacity === 0 ? -1 : undefined}
                  aria-label={`Show ${slide.name}`}
                  className="block w-full cursor-pointer rounded-[18px] focus-visible:outline-offset-4"
                  draggable={false}
                >
                  {face}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-8 flex w-full max-w-[1200px] flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous project"
            className="flex size-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white/10"
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-4">
              <path
                d="M13 8H3M7 4L3 8l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next project"
            className="flex size-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white/10"
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-4">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <p className="ml-2 font-mono text-[10px] tracking-[0.18em] text-white/65 uppercase">
            {counter}
          </p>
        </div>

        <div aria-live="polite" className="min-w-0 sm:text-right">
          <p className="font-mono text-[10px] tracking-[0.18em] text-white/65 uppercase">
            {caption || "Selected work"}
          </p>
          <p className="mt-1 truncate text-[19px] font-medium tracking-[-0.01em] text-white">
            {current.name}
          </p>
        </div>
      </div>
    </div>
  );
}
