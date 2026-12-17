"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileNav } from "@/components/site/mobile-nav";
import { WordmarkLink } from "@/components/site/wordmark";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/cn";
import { isActiveHref, primaryCta, primaryNav } from "@/lib/nav";

/** The hairline base appears once the page has moved 8px. */
const SCROLLED_AT = 8;

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLLED_AT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-paper",
        scrolled ? "border-line" : "border-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-3 lg:h-20 lg:gap-6">
        <WordmarkLink className="shrink-0" />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center">
            {primaryNav.map((item) => {
              const active = isActiveHref(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-20 items-center px-3 text-small font-medium transition-colors duration-150 ease-brand hover:text-ink motion-reduce:transition-none",
                      active ? "text-ink" : "text-muted",
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-3 bottom-0 h-0.5 bg-signal",
                        active ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={primaryCta.href}
            aria-label={primaryCta.label}
            className="inline-flex h-11 items-center rounded-sm border border-line-strong px-3 text-small font-medium whitespace-nowrap text-ink transition-colors duration-150 ease-brand hover:border-ink motion-reduce:transition-none lg:hidden"
          >
            {/* Below 480px the full label needs 118px and would eat the gutter. */}
            <span aria-hidden className="sm:hidden">
              Start
            </span>
            <span aria-hidden className="hidden sm:inline">
              {primaryCta.label}
            </span>
          </Link>
          {/* A wrapper carries the breakpoint: `hidden` cannot override the
              `inline-flex` baked into ButtonLink (DECISIONS D26). */}
          <div className="hidden lg:flex">
            <ButtonLink href={primaryCta.href}>{primaryCta.label}</ButtonLink>
          </div>
          <MobileNav pathname={pathname} />
        </div>
      </Container>
    </header>
  );
}
