/**
 * The investment guide (29 Dec 2026). There is no approved figure anywhere in
 * the business (DECISIONS D4, D14), so this content explains how a cost is
 * decided instead of publishing invented prices or packages.
 */
export type InvestmentFactor = {
  title: string;
  detail: string;
};

export const investment = {
  title: "What a project costs",
  standfirst:
    "There is no price list, because two businesses asking for the same page rarely need the same work. What we can tell you plainly is how a figure is reached.",
  factors: [
    {
      title: "Scope",
      detail:
        "How many pages, screens or workflows the project contains, and how much has to be written, designed and tested.",
    },
    {
      title: "Complexity",
      detail:
        "Whether it connects to payments, stock, records or systems you already use. Integrations are usually where the effort hides.",
    },
    {
      title: "Content and readiness",
      detail:
        "Whether the words, images and information already exist, or have to be produced as part of the work.",
    },
    {
      title: "What happens after launch",
      detail:
        "A one-time build, a phased rollout, or an ongoing relationship for changes and improvements.",
    },
  ] satisfies InvestmentFactor[],
  how: [
    {
      title: "Fixed price for a defined scope",
      detail:
        "Most websites and identity projects are quoted as one price for an agreed list of work. If something is added later, it is quoted before it is done.",
    },
    {
      title: "Custom projects, priced in stages",
      detail:
        "Products and business systems are usually priced per phase, so you can approve the next part with the previous one already in front of you.",
    },
  ],
  closing:
    "Send the short enquiry and tell us what you are trying to do. We reply with the questions that matter and a realistic figure for your scope, not a template price.",
} as const;
