"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileNav } from "@/components/site/mobile-nav";
import { Logo } from "@/components/site/wordmark";
import { cn } from "@/lib/cn";
import { isActiveHref, primaryCta, primaryNav } from "@/lib/nav";

/**
 * Direction D shell: a floating black pill. The wordmark, the desktop links and
 * the one blue CTA sit inside it. On mobile the pill keeps the wordmark and CTA,
 * and the existing dialog menu sits beside it, so navigation is never hidden
 * without an alternative (D110, D111).
 *
 * Past 48px of scroll the pill compresses by 8px, the header backdrop
 * strengthens and the wordmark shrinks 6%, so the nav reports scroll state
 * without a progress bar (D125). The band between 8px and 48px is deliberate
 * hysteresis: a wheel wobble at the threshold cannot make it flicker.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled((previous) => (previous ? y > 8 : y > 48));
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full backdrop-blur-md transition-[background-color,backdrop-filter] duration-200 ease-brand",
        scrolled ? "bg-d-paper/95 backdrop-blur-lg" : "bg-d-paper/85",
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-[1280px] items-center gap-2 px-3 transition-[padding] duration-200 ease-brand md:px-6",
          scrolled ? "py-2" : "py-3",
        )}
      >
        <nav
          aria-label="Primary"
          className={cn(
            "flex flex-1 items-center justify-between gap-2 rounded-full bg-d-ink px-2.5 text-white transition-[height] duration-200 ease-brand md:mx-auto md:max-w-[760px] md:px-3",
            scrolled ? "h-10" : "h-12",
          )}
        >
          <Link href="/" className="flex shrink-0 origin-left items-center rounded-full px-3 py-2">
            <span
              className={cn(
                "flex origin-left items-center transition-transform duration-200 ease-brand",
                scrolled && "scale-[0.94]",
              )}
            >
              <Logo tone="light" height={22} priority />
            </span>
            <span className="sr-only">AGA Media — home</span>
          </Link>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {primaryNav.slice(1).map((item) => {
              const active = isActiveHref(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center rounded-full px-3 py-2 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors",
                      active ? "bg-white/10 text-white" : "text-white/55 hover:text-white",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href={primaryCta.href}
            aria-label={primaryCta.label}
            className="rounded-full bg-signal px-3.5 py-2 text-[12px] font-medium whitespace-nowrap text-white sm:px-4"
          >
            <span aria-hidden className="sm:hidden">
              Start
            </span>
            <span aria-hidden className="hidden sm:inline">
              {primaryCta.label}
            </span>
          </Link>
        </nav>

        <div className="shrink-0 lg:hidden">
          <MobileNav pathname={pathname} />
        </div>
      </div>
    </header>
  );
}
