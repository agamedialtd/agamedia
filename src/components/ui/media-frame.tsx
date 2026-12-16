import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type MediaTone = "paper" | "ink" | "signal";
export type MediaRatio = "16/9" | "4/3" | "1/1" | "3/4";

const tones: Record<MediaTone, string> = {
  paper: "border-line bg-paper-2 text-muted",
  ink: "border-paper/15 bg-ink-soft text-paper/60",
  signal: "border-signal/25 bg-signal-wash text-signal-ink",
};

const ratios: Record<MediaRatio, string> = {
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "3/4": "aspect-[3/4]",
};

/**
 * Soft frame that holds project imagery. Until real images exist it renders a
 * deliberate typographic placeholder, never a stock photo or fake mockup.
 */
export function MediaFrame({
  tone = "paper",
  ratio = "16/9",
  label = "Image placeholder",
  className,
  children,
}: {
  tone?: MediaTone;
  ratio?: MediaRatio;
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-lg border",
        tones[tone],
        ratios[ratio],
        className,
      )}
    >
      {children ?? (
        <div aria-hidden className="absolute inset-0">
          <span className="absolute top-1/2 left-0 h-px w-full bg-current opacity-15" />
          <span className="absolute top-0 left-1/2 h-full w-px bg-current opacity-15" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-xs border border-line bg-paper px-3 py-1.5 font-mono text-label uppercase text-muted">
              {label}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
