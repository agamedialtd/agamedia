export const site = {
  name: "AGA Media",
  legalName: "AGA Media Ltd",
  tagline: "Better digital infrastructure. Greater room to grow.",
  description:
    "AGA Media helps businesses build the digital experiences, products and systems they need to compete, operate and grow.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /**
   * A constant, not `new Date().getFullYear()`: reading the clock in a server
   * component makes every page request-time under `cacheComponents`. Reviewed
   * at launch and each January (Stage 16/17).
   */
  copyrightYear: 2026,
} as const;

export function absoluteUrl(path = "/", baseUrl: string = site.url): string {
  const base = baseUrl.replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}