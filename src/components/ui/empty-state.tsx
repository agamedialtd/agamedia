import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Used where content legitimately does not exist yet. It says why, and it never
 * pretends a list, grid or case study is simply short.
 */
export function EmptyState({
  label = "Awaiting content",
  title,
  description,
  action,
  className,
}: {
  label?: string;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-md border border-line bg-paper-2 p-8 md:p-12", className)}>
      <p className="font-mono text-label uppercase text-muted">{label}</p>
      <h2 className="mt-4 max-w-xl text-h3">{title}</h2>
      <p className="mt-3 max-w-xl text-body text-muted">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
