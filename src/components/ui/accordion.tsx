import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AccordionItem = {
  id: string;
  title: string;
  content: ReactNode;
};

/**
 * Native disclosure list. No JavaScript, no state, no animation dependency —
 * keyboard and screen reader behaviour come from <details>/<summary>.
 */
export function Accordion({
  items,
  className,
}: {
  items: AccordionItem[];
  className?: string;
}) {
  return (
    <div className={cn("border-t border-line", className)}>
      {items.map((item) => (
        <details key={item.id} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-h3 marker:hidden [&::-webkit-details-marker]:hidden">
            <span>{item.title}</span>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-4 shrink-0 text-muted transition-transform duration-150 ease-brand group-open:rotate-180 motion-reduce:transition-none"
            >
              <path
                d="M3 6l5 5 5-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
            </svg>
          </summary>
          <div className="max-w-[62ch] pb-6 text-body text-muted">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
