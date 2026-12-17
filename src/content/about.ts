/**
 * About copy, derived from PRODUCT_BLUEPRINT sections 1.4, 1.5 and 15.7.
 * Nothing here invents a team size, a history or a result. The founder
 * introduction, portrait, experience and values are deliberately absent until
 * the founder supplies them in their own words (ASSETS.md).
 */

export type AboutBlock = {
  id: string;
  label: string;
  title: string;
  paragraphs: string[];
};

export const aboutBlocks: AboutBlock[] = [
  {
    id: "philosophy",
    label: "Philosophy",
    title: "Understand the problem before recommending the technology.",
    paragraphs: [
      "Most businesses do not arrive with a technology problem. They arrive with a commercial one: a market they cannot reach, an offer no one can follow, a process that takes more hours than it should.",
      "The work starts with that problem, not with a platform. If a simpler answer does the job, it is the right answer, even when a larger build would be easier to sell.",
    ],
  },
  {
    id: "technology",
    label: "Approach to technology",
    title: "Fewer parts, chosen deliberately.",
    paragraphs: [
      "Every tool on a project has to earn its place. A stack that is smaller, understood and maintained is worth more to a business than one assembled from whatever is fashionable that year.",
      "That means the same discipline on every project: real data in a real database, a design system instead of one-off screens, and a handover that leaves the client owning what was built.",
    ],
  },
  {
    id: "operation",
    label: "How the studio works",
    title: "Founder-led, deliberately small.",
    paragraphs: [
      "AGA Media is founder-led. The work is done by the founder and the specialists a project actually needs, rather than by a large internal team presented on a team page.",
      "That keeps the person who understands the problem in the room where the decisions are made, and it keeps the promises on this site tied to real capacity.",
    ],
  },
];

/**
 * Awaiting content (ASSETS.md): a short founder story in their own words, a
 * genuine photograph, years of relevant experience, and the company values.
 * The sections hide until each exists rather than rendering an empty shell.
 */
export type Founder = {
  name: string;
  role: string;
  story: string[];
  experience: string[];
  imagePath: string;
  imageWidth: number;
  imageHeight: number;
};

export const founder: Founder | null = null;
export const values: string[] = [];
