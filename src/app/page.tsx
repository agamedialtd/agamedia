import type { Metadata } from "next";
import { Approach } from "@/components/home/approach";
import { Challenges } from "@/components/home/challenges";
import { CredibilityStrip } from "@/components/home/credibility-strip";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { Solutions } from "@/components/home/solutions";
import { Studio } from "@/components/home/studio";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  description: site.description,
};

/**
 * All ten blueprint sections, motion-free. Two are deliberately absent until
 * their gates pass: testimonials (Stage 8, permission required) and insights
 * (D6, three published articles). Sections with no verified content stay out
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
      <Approach />
      <Studio />
      <FinalCta />
    </>
  );
}
