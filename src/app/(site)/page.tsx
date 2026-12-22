import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Approach } from "@/components/home/approach";
import { Challenges } from "@/components/home/challenges";
import { CredibilityStrip } from "@/components/home/credibility-strip";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { Solutions } from "@/components/home/solutions";
import { Studio } from "@/components/home/studio";
import { HomeInsights } from "@/components/home/insights";
import { HomeTestimonials } from "@/components/home/testimonials";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  description: site.description,
  path: "/",
});

/**
 * The homepage story, motion-free. Testimonials ship from Stage 8 and hide
 * themselves when no quote is published and approved; insights stay absent until
 * three articles are published (D6). Sections with no verified content stay out
 * rather than rendering an empty shell.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <CredibilityStrip />
      <Challenges />
      <Solutions />
      <SelectedWork />
      <HomeTestimonials />
      <Approach />
      <Studio />
      <HomeInsights />
      <FinalCta />
    </>
  );
}
