import { contact } from "./contact";
import { faqItems, type FaqItem } from "@/content/faq";
import { absoluteUrl, site } from "./site";

/**
 * JSON-LD for the public site (Stage 16). Only facts that already exist in
 * `site.ts`, `contact.ts`, the FAQ or a published article are emitted: no
 * address, rating or price is invented to satisfy a schema field.
 */

export type ArticleSchemaInput = {
  title: string;
  slug: string;
  excerpt: string | null;
  seoDescription: string | null;
  publishedAt: Date;
  coverImagePath: string | null;
};

export function organizationSchema(baseUrl: string = site.url) {
  return {
    "@type": "Organization",
    "@id": `${absoluteUrl("/", baseUrl)}#organization`,
    name: site.name,
    legalName: site.legalName,
    url: absoluteUrl("/", baseUrl),
    logo: absoluteUrl(site.logoPath, baseUrl),
    description: site.description,
    slogan: site.tagline,
    /* Published 29 Dec 2026 in `contact.ts`; the same two details appear in the
       footer and the contact panel. No address is claimed. */
    email: contact.email,
    telephone: `+${contact.whatsappNumber}`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: contact.email,
      telephone: `+${contact.whatsappNumber}`,
      availableLanguage: "en",
    },
  };
}

/** The homepage FAQ, marked up so an answer engine can quote it. */
export function faqSchema(items: FaqItem[] = faqItems) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function websiteSchema(baseUrl: string = site.url) {
  return {
    "@type": "WebSite",
    "@id": `${absoluteUrl("/", baseUrl)}#website`,
    name: site.name,
    url: absoluteUrl("/", baseUrl),
    description: site.description,
    inLanguage: "en-GB",
    publisher: { "@id": `${absoluteUrl("/", baseUrl)}#organization` },
  };
}

/** One script for the public layout: the studio and the site it owns. */
export function siteSchema(baseUrl: string = site.url) {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationSchema(baseUrl), websiteSchema(baseUrl)],
  };
}

export function articleSchema(article: ArticleSchemaInput, baseUrl: string = site.url) {
  const url = absoluteUrl(`/insights/${article.slug}`, baseUrl);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription ?? article.excerpt ?? undefined,
    datePublished: article.publishedAt.toISOString(),
    inLanguage: "en-GB",
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: article.coverImagePath ? absoluteUrl(article.coverImagePath, baseUrl) : undefined,
    author: { "@id": `${absoluteUrl("/", baseUrl)}#organization` },
    publisher: { "@id": `${absoluteUrl("/", baseUrl)}#organization` },
  };
}
