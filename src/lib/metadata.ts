import type { Metadata } from "next";
import { absoluteUrl, site } from "./site";

/**
 * One metadata shape for every public page (Stage 16). Titles and descriptions
 * were already written per page; this adds the parts a crawler or a share
 * preview needs and keeps them from drifting apart: a canonical URL, an Open
 * Graph object and a Twitter card that match the same title and description.
 */
export type PageMetadataInput = {
  /** Page title, without the site suffix. Omit on the homepage. */
  title?: string;
  description: string;
  /** Rooted path, e.g. `/solutions/market-entry`. */
  path: string;
  /** Only the private and internal routes set this. */
  noIndex?: boolean;
};

export function pageTitle(title?: string): string {
  return title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline}`;
}

export function pageMetadata(
  { title, description, path, noIndex = false }: PageMetadataInput,
  baseUrl: string = site.url,
): Metadata {
  const canonical = absoluteUrl(path, baseUrl);
  const fullTitle = pageTitle(title);
  const image = absoluteUrl("/og", baseUrl);

  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: site.name,
      title: fullTitle,
      description,
      url: canonical,
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
