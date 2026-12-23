"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileNav } from "@/components/site/mobile-nav";
import { cn } from "@/lib/cn";
import { isActiveHref, primaryCta, primaryNav } from "@/lib/nav";

/**
 * Direction D shell: a floating black pill. The wordmark, the desktop links and
 * the one blue CTA sit inside it. On mobile the pill keeps the wordmark and CTA,
 * and the existing dialog menu sits beside it, so navigation is never hidden
 * without an alternative (D110, D111).
 */
export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full bg-d-paper/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1280px] items-center gap-2 px-3 py-3 md:px-6">
        <nav
          aria-label="Primary"
          className="flex h-12 flex-1 items-center justify-between gap-2 rounded-full bg-d-ink px-2.5 text-white md:mx-auto md:max-w-[760px] md:px-3"
        >
          <Link
            href="/"
            className="flex shrink-0 items-baseline gap-1.5 rounded-full px-3 py-2"
          >
            <span aria-hidden className="flex items-baseline gap-1.5">
              <span className="text-[16px] font-semibold tracking-[-0.02em]">AGA</span>
              <span className="font-mono text-[9px] tracking-[0.18em] text-white/50 uppercase">
                Media
              </span>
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
