/**
 * About copy, rewritten 29 Dec 2026 around the company rather than its founder.
 *
 * Every claim here is either already published on the site or comes from the
 * founder's own supplied words (ASSETS.md, 24 Dec 2026). Nothing invents an
 * office, a team size, a client or an award. The founder appears as Leadership,
 * after the company has said who it is and how it works.
 */
export type AboutBlock = {
  id: string;
  label: string;
  title: string;
  paragraphs: string[];
};

export const aboutBlocks: AboutBlock[] = [
  {
    id: "who-we-are",
    label: "Who we are",
    title: "Strategy, design and technology, used together.",
    paragraphs: [
      "AGA Media is a business growth and innovation company. We help a business go from a problem in its market or its operations to something that works in front of real customers.",
      "We work with people starting a business, established businesses whose digital presence has fallen behind how they actually operate, and organisations that need a platform to run on rather than another brochure.",
    ],
  },
  {
    id: "why-we-exist",
    label: "Why we exist",
    title: "Businesses do not stall for lack of ambition.",
    paragraphs: [
      "They stall because customers cannot find them, because enquiries arrive and then go nowhere, or because a process that should take minutes takes an afternoon. Those are solvable problems, and they are usually solvable with less technology than people expect.",
      "AGA exists to find those points and fix them properly: more of the right enquiries, less repeated admin, and a digital presence that reflects the quality of the work behind it.",
    ],
  },
  {
    id: "what-we-believe",
    label: "What we believe",
    title: "Understand the problem before recommending the technology.",
    paragraphs: [
      "Before proposing anything we learn how the business makes money, what its customers expect, and where the friction actually sits. The recommendation follows that answer, not the other way round.",
      "If a simpler or cheaper route does the job, it is the right recommendation. Every project is built to be handed over: real data in a real database, a design system rather than one-off screens, and notes the next person can work from.",
    ],
  },
  {
    id: "how-we-work",
    label: "How we work",
    title: "Collaborative, practical and finished.",
    paragraphs: [
      "We work in short, visible stages. You see the work as it is made, decisions are written down, and changes are quoted before they are made rather than explained afterwards.",
      "We ask direct questions and give direct answers, including when the honest answer is that something is not worth building yet.",
    ],
  },
];

/**
 * The founder's own words and photograph, supplied 24 Dec 2026 (ASSETS.md).
 * Every line below is the founder's text; nothing is added, reordered into a
 * claim or dressed up with a number that was not given.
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

/**
 * The company line under the founder's name. It says what the founder does,
 * not how many people the company employs — no team size is claimed anywhere.
 */
export const leadershipNote =
  "AGA Media is led by its founder, who stays on client projects from the first conversation to handover. Work that needs a specialist skill is brought in for that stage.";

export const values: string[] = [];
