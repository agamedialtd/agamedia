"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { PublishedProjectMedia } from "@/content/visibility";

/**
 * A project cover that is a video (Stage 18B follow-up, D114).
 *
 * The poster is what renders first — server-rendered, no flash of a black box —
 * and the clip takes over after hydration. It plays only while it is on screen,
 * only when the visitor has not asked for reduced motion and is not on a
 * data-saver connection, and always muted and inline so a phone never opens a
 * fullscreen player unasked. There are no player controls: the cover is a
 * moving still, not something to scrub, so it loops on its own everywhere it
 * appears.
 */
export function AutoVideo({
  media,
  sizes = "100vw",
  className,
}: {
  media: PublishedProjectMedia;
  sizes?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    const decide = () => setPlaying(!reduce.matches && connection?.saveData !== true);

    decide();
    reduce.addEventListener("change", decide);
    return () => reduce.removeEventListener("change", decide);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node || !playing) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) void node.play().catch(() => {});
          else node.pause();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      node.pause();
    };
  }, [playing]);

  if (!playing) {
    return media.posterPath ? (
      <Image
        src={media.posterPath}
        alt={media.altText}
        width={media.width}
        height={media.height}
        sizes={sizes}
        className={className}
      />
    ) : null;
  }

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="metadata"
      poster={media.posterPath ?? undefined}
      width={media.width}
      height={media.height}
      aria-label={media.altText}
      className={cn("object-cover", className)}
    >
      <source src={media.filePath} type="video/mp4" />
    </video>
  );
}
