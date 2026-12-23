import type { Metadata } from "next";
import { HomeCredibility } from "@/components/home-d/credibility-d";
import { HomeQuote, HomeInsights } from "@/components/home-d/data-d";
import { HomeHero } from "@/components/home-d/hero-d";
import { HomePattern, HomeSolutions } from "@/components/home-d/sections-d";
import { HomeApproach, HomeWork } from "@/components/home-d/sections-d2";
import { HomeCta, HomeStudio } from "@/components/home-d/sections-d3";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  description: site.description,
  path: "/",
});

/**
 * Direction D home page (Stage 18A). The story is unchanged — pattern, four
 * categories, work, proof, approach, studio, insights, CTA — but the shell,
 * type and frames follow DESIGN_DIRECTION_V2. No section is hidden until
 * scrolled (D111); a section with no published content still removes itself.
 */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeCredibility />
      <HomePattern />
      <HomeSolutions />
      <HomeWork />
      <HomeQuote />
      <HomeApproach />
      <HomeStudio />
      <HomeInsights />
      <HomeCta />
    </>
  );
}
