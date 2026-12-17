"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ButtonLink } from "@/components/ui/button";
import { WordmarkLink } from "@/components/site/wordmark";
import { isActiveHref, primaryCta, primaryNav } from "@/lib/nav";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Mobile navigation as a native modal dialog. The platform supplies the inert
 * background, Escape handling and focus return; this component adds the scroll
 * lock, the close affordances, active-route state and an explicit Tab loop, so
 * focus cycles inside the panel instead of passing through browser chrome.
 * There is deliberately no open/close animation, so reduced motion needs no
 * special branch and state still changes instantly.
 */
export function MobileNav({ pathname }: { pathname: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const { documentElement } = document;
    const previousOverflow = documentElement.style.overflow;
    documentElement.style.overflow = "hidden";
    return () => {
      documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  function openDialog() {
    dialogRef.current?.showModal();
    setOpen(true);
  }

  function closeDialog() {
    dialogRef.current?.close();
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element.getClientRects().length > 0,
    );
    if (items.length === 0) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-menu"
        className="inline-flex size-11 items-center justify-center rounded-sm border border-line-strong text-ink transition-colors duration-150 ease-brand hover:border-ink motion-reduce:transition-none lg:hidden"
      >
        <span className="sr-only">Open menu</span>
        <svg aria-hidden viewBox="0 0 16 16" className="size-4">
          <path
            d="M1 4h14M1 8h14M1 12h14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </button>

      <dialog
        id="site-menu"
        ref={dialogRef}
        aria-label="Site menu"
        onClose={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-paper p-0 text-ink backdrop:bg-ink/80"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
            <WordmarkLink onClick={closeDialog} />
            <button
              type="button"
              onClick={closeDialog}
              className="inline-flex size-11 items-center justify-center rounded-sm border border-line-strong text-ink transition-colors duration-150 ease-brand hover:border-ink motion-reduce:transition-none"
            >
              <span className="sr-only">Close menu</span>
              <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                <path
                  d="M3 3l10 10M13 3L3 13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile primary" className="flex-1 overflow-y-auto overscroll-contain px-5">
            <ul>
              {primaryNav.map((item, index) => {
                const active = isActiveHref(pathname, item.href);
                return (
                  <li key={item.href} className="border-b border-line">
                    <Link
                      href={item.href}
                      onClick={closeDialog}
                      aria-current={active ? "page" : undefined}
                      className="flex min-h-14 items-center gap-4 py-3"
                    >
                      <span aria-hidden className="font-mono text-label text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-h3">{item.label}</span>
                      <span
                        aria-hidden
                        className={
                          active
                            ? "ml-auto size-1.5 rounded-full bg-signal"
                            : "ml-auto size-1.5 rounded-full bg-signal opacity-0"
                        }
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="shrink-0 border-t border-line px-5 py-4">
            <ButtonLink
              href={primaryCta.href}
              size="lg"
              onClick={closeDialog}
              className="w-full"
            >
              {primaryCta.label}
            </ButtonLink>
          </div>
        </div>
      </dialog>
    </>
  );
}
