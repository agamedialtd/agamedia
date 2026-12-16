export const site = {
  name: "AGA Media",
  legalName: "AGA Media Ltd",
  tagline: "Better digital infrastructure. Greater room to grow.",
  description:
    "AGA Media helps businesses build the digital experiences, products and systems they need to compete, operate and grow.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export function absoluteUrl(path = "/", baseUrl: string = site.url): string {
  const base = baseUrl.replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}