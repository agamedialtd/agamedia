import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Admin surfaces. Deliberately plain: mono labels, hairlines, one accent for
 * the numbers that need attention. No decorative charts (DESIGN_DIRECTION 11).
 */

export function AdminPageHeader({
  label,
  title,
  description,
  action,
}: {
  label: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="font-mono text-label uppercase text-muted">{label}</p>
        <h1 className="mt-3 text-h2 text-balance">{title}</h1>
        {description ? <p className="mt-3 max-w-2xl text-body text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function AdminPanel({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("min-w-0 rounded-md border border-line bg-paper", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-h3">{title}</h2>
          {description ? <p className="mt-1 text-small text-muted">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="px-5 py-5">{children}</div>
    </section>
  );
}

export function Stat({
  label,
  value,
  href,
  attention = false,
}: {
  label: string;
  value: number;
  href?: string;
  attention?: boolean;
}) {
  const body = (
    <>
      <p className="font-mono text-label uppercase text-muted">{label}</p>
      <p
        className={cn(
          "mt-3 text-h2 tabular-nums",
          attention && value > 0 ? "text-signal-ink" : "text-ink",
        )}
      >
        {value}
      </p>
    </>
  );

  return (
    <div className="rounded-md border border-line bg-paper p-5">
      {href ? (
        <Link
          href={href}
          className="block hover:underline hover:decoration-line-strong hover:underline-offset-4"
        >
          {body}
        </Link>
      ) : (
        body
      )}
    </div>
  );
}
