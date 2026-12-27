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
 * The founder's own words and photograph, supplied 24 Dec 2026 (ASSETS.md).
 * Every line below is the founder's text; nothing is added, reordered into a
 * claim or dressed up with a number that was not given. `values` stays empty
 * until a list is supplied, and the section hides whatever is still missing.
 */
export type Founder = {
  name: string;
  role: string;
  /** One line under the role, in the founder's own words. */
  motto: string;
  story: string[];
  experience: string[];
  imagePath: string;
  imageWidth: number;
  imageHeight: number;
};

export const founder: Founder | null = {
  name: "Ayomide Aladegbaye",
  role: "Founder & CEO, AGA Media Ltd",
  motto: "Building beyond the brief.",
  story: [
    "I founded AGA Media in 2021 with an interest in what happens when business thinking, creativity and technology come together.",
    "My journey has taken me across telecommunications, network operations, digital design and product development. Each experience has shaped how I approach problems: understanding how things work, questioning how they could work better, and finding practical ways to make that happen.",
    "Through AGA, I’ve worked on projects ranging from digital platforms and business websites to brand experiences and web applications. But I’ve come to see that the real work isn’t simply building what a business asks for. It’s understanding what the business is trying to achieve and figuring out how technology can help it get there.",
    "That’s the thinking behind AGA: not technology for its own sake, but better ways for businesses to operate, connect with people and grow.",
  ],
  experience: [
    "Telecommunications and network operations",
    "Digital design",
    "Product development",
    "Founded AGA Media in 2021",
  ],
  imagePath: "/images/team/founder-portrait.png",
  imageWidth: 451,
  imageHeight: 451,
};
export const values: string[] = [];
