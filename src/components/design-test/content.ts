/**
 * One set of words for all three directions, so only the design changes.
 * Project lines are sample preview copy, not published claims, and this route
 * is noindex.
 */
export const testContent = {
  kicker: "Business technology studio",
  headline: "Better digital infrastructure. Greater room to grow.",
  intro:
    "AGA Media helps businesses build the digital experiences, products and systems they need to compete, operate and grow.",
  primaryCta: "Start a project",
  secondaryCta: "Explore our work",
  workLabel: "Selected work",
  projects: [
    {
      name: "NOC Voting Platform",
      summary:
        "A secure awards voting platform for members, with category management and results administration.",
      meta: ["Membership and awards", "Digital Products"],
    },
    {
      name: "Okoiya",
      summary:
        "A retail storefront and brand site that explains the offer on the first screen and makes ordering simple.",
      meta: ["Consumer retail", "Market Visibility"],
    },
  ],
} as const;
