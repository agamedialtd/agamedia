"use client";

import { useState } from "react";
import type { FaqItem } from "@/content/faq";

/**
 * The FAQ list (29 Dec 2026): one answer open at a time.
 *
 * `<details>` still does the work — keyboard, find-in-page and rendering without
 * JavaScript all come from the platform — and one piece of state keeps the
 * accordion exclusive: opening a question closes the others, because React
 * writes `open="false"` onto them. Closing the open question leaves them all
 * closed, which is what a second click on the same question should do.
 *
 * Under no JavaScript every question opens independently, which is a graceful
 * degradation rather than a broken control.
 */
export function FaqList({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div data-reveal-group="" className="border-t border-d-line">
      {items.map((item) => (
        <details
          key={item.id}
          open={openId === item.id}
          data-reveal=""
          className="group border-b border-d-line"
          onToggle={(event) => {
            const opened = event.currentTarget.open;
            setOpenId((current) => (opened ? item.id : current === item.id ? null : current));
          }}
        >
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[16px] leading-snug font-medium tracking-[-0.01em] marker:hidden md:text-[18px] [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="mt-0.5 size-4 shrink-0 text-d-muted transition-transform duration-200 ease-brand group-open:rotate-45 motion-reduce:transition-none"
            >
              <path
                d="M8 2v12M2 8h12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </summary>
          <p className="max-w-[62ch] pb-6 pr-8 text-[15px] leading-relaxed text-d-muted">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
