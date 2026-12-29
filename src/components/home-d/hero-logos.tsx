"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export type HeroLogo = { key: string; name: string; logoPath: string };

/**
 * The mark inside the headline (29 Dec 2026): a small tile after "easier to"
 * that changes to another client's logo every three seconds, so the first
 * screen carries proof without another row of logos.
 *
 * Opacity only, 500ms, no motion under reduced motion (the first mark simply
 * stays). It is decorative — the headline sentence must not be read as
 * "easier to [logo] find" — so the tile is hidden from assistive technology and
 * every client is named properly in the strip below.
 */
export function HeroLogoRotator({ logos }: { logos: HeroLogo[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (logos.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % logos.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [logos.length]);

  if (logos.length === 0) return null;

  return (
    <span
      aria-hidden
      className="relative mx-[0.1em] inline-flex h-[0.78em] w-[1.32em] translate-y-[0.06em] items-center justify-center overflow-hidden rounded-[0.14em] bg-white align-baseline"
    >
      {logos.map((logo, position) => (
        /* eslint-disable-next-line @next/next/no-img-element -- supplied client mark, served as-is */
        <img
          key={logo.key}
          src={logo.logoPath}
          alt=""
          height={80}
          decoding="async"
          className={cn(
            "absolute max-h-[62%] max-w-[82%] object-contain transition-opacity duration-500 ease-brand motion-reduce:transition-none",
            position === index ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
    </span>
  );
}
