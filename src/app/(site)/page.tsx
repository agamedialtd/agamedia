import type { Metadata } from "next";
import { HomeCategories } from "@/components/home-d/categories-d";
import { ClientMarquee } from "@/components/home-d/client-marquee";
import { ContactPanel } from "@/components/site/contact-panel";
import { HomeInsights, HomeQuote } from "@/components/home-d/data-d";
import { HomeFaq } from "@/components/home-d/faq-d";
import { HomeHero } from "@/components/home-d/hero-d";
import { HomeInvestment } from "@/components/home-d/investment-d";
import { HomeProcess } from "@/components/home-d/sections-d2";
import { HomeShowcase } from "@/components/home-d/showcase-d";
import { StructuredData } from "@/components/seo/structured-data";
import { getHomepageSections } from "@/content/repository";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import { faqSchema } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  description: site.description,
  path: "/",
});

/**
 * The homepage, 29 Dec 2026. The reading order is: what AGA does (hero), who it
 * has done it for (marquee), the four ways it helps, the proof (deck), how the
 * work runs, then the three commercial answers a visitor needs before writing —
 * what it costs, what usually worries people, and how to make contact.
 *
 * The testimonial band and the insights row are switched off for now and sit
 * behind a control in the dashboard (`home.testimonials`, `home.insights`), so
 * they can come back without a deploy (D146).
 */
export default async function HomePage() {
  const sections = await getHomepageSections();

  return (
    <>
      <StructuredData data={faqSchema()} />
      <HomeHero />
      <ClientMarquee />
      <HomeCategories />
      <HomeShowcase />
      <HomeProcess />
      {sections.testimonials ? <HomeQuote /> : null}
      {sections.insights ? <HomeInsights /> : null}
      <HomeInvestment />
      <HomeFaq />
      <ContactPanel />
    </>
  );
}

