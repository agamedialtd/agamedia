import { mainContentId } from "@/lib/nav";

/**
 * First tab stop on every page. Hidden until focused, then a deliberate ink
 * pill so it is impossible to miss.
 */
export function SkipLink() {
  return (
    <a
      href={`#${mainContentId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:inline-flex focus:h-11 focus:items-center focus:rounded-sm focus:bg-ink focus:px-4 focus:text-small focus:font-medium focus:text-paper focus:outline-2 focus:outline-offset-2 focus:outline-paper"
    >
      Skip to content
    </a>
  );
}
