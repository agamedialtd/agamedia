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
