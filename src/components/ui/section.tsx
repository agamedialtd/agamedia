import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  paper: "bg-paper text-ink",
  alt: "bg-paper-2 text-ink",
  ink: "bg-ink text-paper",
} as const;

const paddings = {
  hero: "pt-24 pb-16 lg:pt-36 lg:pb-28",
  default: "py-20 lg:py-32",
  compact: "py-14 lg:py-20",
} as const;

export function Section({
  id,
  tone = "paper",
  size = "default",
  className,
  children,
}: {
  id?: string;
  tone?: keyof typeof tones;
  size?: keyof typeof paddings;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-reveal=""
      className={cn("w-full", tones[tone], paddings[size], className)}
    >
      {children}
    </section>
  );
}

/**
 * The brand's signature divider: a mono label followed by a hairline that
 * runs to the edge of its container.
 */
export function SectionLabel({
  index,
  children,
  tone = "paper",
  className,
}: {
  index?: string;
  children: ReactNode;
  tone?: "paper" | "ink";
  className?: string;
}) {
  const isInk = tone === "ink";

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <p
        className={cn(
          "min-w-0 font-mono text-label uppercase",
          isInk ? "text-paper/60" : "text-muted",
        )}
      >
        {index ? <span className="mr-3">{index}</span> : null}
        {children}
      </p>
      <span
        aria-hidden
        data-rule=""
        className={cn("h-px min-w-6 flex-1", isInk ? "bg-paper/20" : "bg-line")}
      />
    </div>
  );
}
