/**
 * Display dates are formatted in UTC with a fixed locale, so the rendered
 * string never depends on the server's timezone or on the day it is read.
 */
export function formatPublishedDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Admin timestamps need the time of day as well as the date: "who and when"
 * is only auditable if "when" is specific. UTC and en-GB for the same reason
 * as above, so two servers never disagree about a status change.
 */
export function formatDateTime(date: Date): string {
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  });
}

