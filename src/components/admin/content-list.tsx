import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/cn";
import { contentStatusLabels, type ContentStatus } from "@/lib/admin/content-schema";

/**
 * The list used by all three content indexes. A row is a link to the editor,
 * and the status tag is the same one the public gate enforces, so "Published"
 * here means the public route can actually render it.
 */
export type ContentListRow = {
  id: string;
  href: string;
  title: string;
  subtitle: string;
  status: ContentStatus;
  meta: string;
};

export function ContentList({
  rows,
  empty,
  className,
}: {
  rows: ContentListRow[];
  empty: { label: string; title: string; description: string };
  className?: string;
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        className={className}
        label={empty.label}
        title={empty.title}
        description={empty.description}
      />
    );
  }

  return (
    <ul className={cn("overflow-hidden rounded-md border border-line bg-paper", className)}>
      {rows.map((row) => (
        <li key={row.id} className="border-b border-line last:border-b-0">
          <Link
            href={row.href}
            className="flex flex-wrap items-start justify-between gap-3 px-4 py-4 transition-colors duration-150 ease-brand hover:bg-paper-2 motion-reduce:transition-none"
          >
            <span className="min-w-0">
              <span className="block text-small font-medium text-ink">{row.title}</span>
              <span className="mt-1 block text-small text-muted">{row.subtitle}</span>
            </span>
            <span className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-label uppercase text-muted">{row.meta}</span>
              <Tag tone={row.status === "published" ? "signal" : "neutral"}>
                {contentStatusLabels[row.status]}
              </Tag>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
