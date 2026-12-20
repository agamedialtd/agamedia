"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { isActiveHref } from "@/lib/nav";

const adminNav = [
  { label: "Dashboard", href: "/admin" },
  { label: "Enquiries", href: "/admin/enquiries" },
  { label: "Projects", href: "/admin/projects" },
  { label: "Testimonials", href: "/admin/testimonials" },
  { label: "Insights", href: "/admin/insights" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin">
      <ul className="flex flex-wrap items-center gap-1">
        {adminNav.map((item) => {
          const active = isActiveHref(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-sm px-3 text-small font-medium transition-colors duration-150 ease-brand motion-reduce:transition-none",
                  active ? "bg-paper-2 text-ink" : "text-muted hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
