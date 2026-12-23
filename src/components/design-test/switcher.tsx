"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const directions = [
  { id: "a", short: "A", label: "A · Editorial" },
  { id: "b", short: "B", label: "B · Cinematic" },
  { id: "d", short: "D", label: "D · Reference" },
];

/** A neutral harness bar. It is not part of any direction. */
export function Switcher() {
  const pathname = usePathname();

  return (
    <div className="flex h-10 items-center justify-between gap-2 bg-[#111111] px-3 text-[11px] tracking-[0.14em] text-white/70 uppercase">
      <Link href="/design-test" className="hidden shrink-0 hover:text-white sm:block">
        Design test
      </Link>
      <nav aria-label="Directions" className="flex flex-1 items-center justify-end gap-1">
        {directions.map((direction) => {
          const href = `/design-test/${direction.id}`;
          const active = pathname === href;
          return (
            <Link
              key={direction.id}
              href={href}
              aria-label={direction.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-sm px-2.5 py-1.5 whitespace-nowrap tracking-[0.12em] transition-colors sm:px-3",
                active ? "bg-white text-[#111111]" : "hover:bg-white/10 hover:text-white",
              )}
            >
              <span className="sm:hidden">{direction.short}</span>
              <span className="hidden sm:inline">{direction.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
