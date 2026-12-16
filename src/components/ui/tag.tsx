import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  neutral: "border-line text-muted",
  signal: "border-signal/30 bg-signal-wash text-signal-ink",
  ink: "border-paper/20 bg-transparent text-paper/70",
} as const;

export function Tag({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-xs border px-2 py-1 font-mono text-label uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
