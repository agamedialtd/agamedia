export const site = {
  name: "AGA Media",
  legalName: "AGA Media Ltd",
  /**
   * Rewritten 29 Dec 2026. The line now says what the company sells, because it
   * is the `<title>` suffix, the share card and the schema slogan — the places a
   * stranger meets the business first, where "digital infrastructure" was a
   * phrase you had to already be inside the industry to read.
   */
  tagline: "Websites, digital products and business systems",
  description:
    "AGA Media helps businesses build the digital experiences, products and systems they need to compete, operate and grow.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /**
   * The supplied lockup, exported to the two tones below by `npm run brand:export`
   * from `assets-inbox/brand/logo-1024.png` (D18). Ink for light surfaces, light
   * for the black pill.
   */
  logoPath: "/brand/aga-media-logo.png",
  logoLightPath: "/brand/aga-media-logo-light.png",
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