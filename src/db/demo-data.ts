/**
 * Preview content for `npm run db:demo`. Every value here is fictional sample
 * copy used to exercise the templates before the founder supplies the real
 * write-ups (DECISIONS D56). It is never seeded automatically, never committed
 * to seed defaults, and removed again by `npm run db:demo:clear`.
 */

export type ProjectDemo = {
  slug: string;
  client: string;
  industry: string;
  category: string;
  summary: string;
  challenge: string;
  approach: string;
  solution: string;
  agaRole: string;
  deliverables: string[];
  technologyStack: string[];
  verifiedOutcomes: string[];
  completionYear: number;
  featured: boolean;
};

export const projectDemo: ProjectDemo[] = [
  {
    slug: "noc-voting-platform",
    client: "A professional membership body",
    industry: "Membership and awards",
    category: "Digital Products",
    summary:
      "A secure awards voting platform for members, with category management and results administration.",
    challenge:
      "Awards were voted by email and counted by hand, so every round was slow to run and hard to audit.",
    approach:
      "We mapped the voting journey first, then built one platform around voter identity, award categories and a single administrative workflow.",
    solution:
      "Members vote through a verified interface while administrators manage rounds, review results and export outcomes. Sample copy for layout preview.",
    agaRole: "Product design and development",
    deliverables: ["Voting interface", "Administrator dashboard", "Results and export"],
    technologyStack: ["Next.js", "PostgreSQL", "Drizzle ORM"],
    verifiedOutcomes: [
      "Voting, counting and results now live in one system instead of a spreadsheet and an inbox.",
    ],
    completionYear: 2024,
    featured: true,
  },
  {
    slug: "okoiya",
    client: "Okoiya",
    industry: "Consumer retail",
    category: "Market Visibility",
    summary:
      "A retail storefront and brand site that explains the offer on the first screen and makes ordering simple.",
    challenge:
      "The brand had strong products but no website that could carry them: enquiries arrived through social messages and were answered one by one.",
    approach:
      "We wrote the product story before designing anything, then built a small, fast storefront around it.",
    solution:
      "A focused storefront with clear categories, product pages and one enquiry path. Sample copy for layout preview.",
    agaRole: "Design and development",
    deliverables: ["Storefront", "Product pages", "Enquiry path"],
    technologyStack: ["Next.js", "Tailwind CSS", "PostgreSQL"],
    verifiedOutcomes: [],
    completionYear: 2023,
    featured: false,
  },
  {
    slug: "goshbeth",
    client: "Goshbeth Limited",
    industry: "Fashion retail",
    category: "Market Visibility",
    summary:
      "A brand site that presents the collection without a catalogue the business has to maintain daily.",
    challenge:
      "A new fashion label needed a credible online presence without committing to a full e-commerce operation.",
    approach:
      "We built the presence around a small, hand-picked set of pieces and a direct route to the team.",
    solution:
      "An editorial brand site with a short selection and a direct enquiry route. Sample copy for layout preview.",
    agaRole: "Design and development",
    deliverables: ["Brand site", "Selected pieces", "Contact route"],
    technologyStack: ["Next.js", "Tailwind CSS"],
    verifiedOutcomes: [],
    completionYear: 2023,
    featured: false,
  },
  {
    slug: "rccg-rehoboth-centre",
    client: "RCCG Rehoboth Centre",
    industry: "Faith organisation",
    category: "Market Visibility",
    summary:
      "A church website that answers the first questions a visitor has: where, when and what happens.",
    challenge:
      "Service times and event details were spread across social posts, so visitors had to assemble the answer themselves.",
    approach:
      "We reduced the site to the visitor's first questions, then made each one a single page.",
    solution:
      "A calm site with service times, location and events in one place. Sample copy for layout preview.",
    agaRole: "Design and development",
    deliverables: ["Information site", "Events page", "Location details"],
    technologyStack: ["Next.js", "Tailwind CSS"],
    verifiedOutcomes: [],
    completionYear: 2022,
    featured: false,
  },
  {
    slug: "lush-hairs",
    client: "Lush Hairs",
    industry: "Beauty and personal care",
    category: "Business Systems",
    summary:
      "A booking and stock system for a hair salon, with one daily view instead of three separate books.",
    challenge:
      "Bookings lived in a paper diary and stock in a spreadsheet, so the owner could not see a week without asking two people.",
    approach:
      "We started with the daily routine: who is coming in, what is running low, and what needs ordering.",
    solution:
      "A salon system with appointments, stock levels and a single daily summary. Sample copy for layout preview.",
    agaRole: "Systems design and build",
    deliverables: ["Appointment book", "Stock register", "Daily summary"],
    technologyStack: ["Next.js", "PostgreSQL", "Drizzle ORM"],
    verifiedOutcomes: [
      "Appointments and stock are checked in one screen at the start of each day.",
    ],
    completionYear: 2025,
    featured: false,
  },
];

export type TestimonialDemo = {
  authorName: string;
  authorRole: string;
  organisation: string;
  quote: string;
  featured: boolean;
  projectSlug: string | null;
  serviceSlug: string | null;
};

export const testimonialDemo: TestimonialDemo[] = [
  {
    authorName: "Sample Reviewer",
    authorRole: "Operations Lead",
    organisation: "A professional membership body",
    quote:
      "The awards round used to take a week of spreadsheets. It now takes an afternoon, and the results are easy to explain.",
    featured: true,
    projectSlug: "noc-voting-platform",
    serviceSlug: null,
  },
  {
    authorName: "Sample Reviewer Two",
    authorRole: "Founder",
    organisation: "Lush Hairs",
    quote: "Bookings and stock are in one place now. I can see the week without asking anyone.",
    featured: false,
    projectSlug: "lush-hairs",
    serviceSlug: null,
  },
  {
    authorName: "Sample Reviewer Four",
    authorRole: "Operations Manager",
    organisation: "A services business",
    quote:
      "We stopped rebuilding the same report every Monday. The system produces it, and the team argues about the numbers instead of the spreadsheet.",
    featured: false,
    projectSlug: null,
    serviceSlug: "business-systems",
  },
  {
    authorName: "Sample Reviewer Five",
    authorRole: "Marketing Lead",
    organisation: "A retail brand",
    quote:
      "We launched on the date we promised, with a site that explained the business before anyone had to ask us a question.",
    featured: false,
    projectSlug: null,
    serviceSlug: "market-entry",
  },
  {
    authorName: "Sample Reviewer Six",
    authorRole: "Product Lead",
    organisation: "A membership organisation",
    quote:
      "The portal replaced a queue of emails. Members do the thing themselves now, and our team checks it rather than retypes it.",
    featured: false,
    projectSlug: null,
    serviceSlug: "digital-products",
  },
  {
    authorName: "Sample Reviewer Seven",
    authorRole: "Growth Lead",
    organisation: "A services company",
    quote:
      "We finally know which pages bring enquiries and which just bring visits. The difference changed what we wrote next.",
    featured: false,
    projectSlug: null,
    serviceSlug: "market-visibility",
  },
  {
    authorName: "Sample Reviewer Three",
    authorRole: "Managing Director",
    organisation: "Client organisation",
    quote: "Clear questions, clear updates, and a build that did what the plan said.",
    featured: true,
    projectSlug: null,
    serviceSlug: null,
  },
];

export const demoAuthorNames = testimonialDemo.map((testimonial) => testimonial.authorName);

export type ArticleDemo = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  publishedAt: string;
};

/** Sample articles for the Insights templates. Restricted markdown-lite only. */
export const articleDemo: ArticleDemo[] = [
  {
    slug: "conversion-is-a-clarity-problem",
    title: "Conversion is usually a clarity problem",
    excerpt:
      "Most sites do not lose enquiries because the button is the wrong colour. They lose them because a visitor cannot answer their own question in time.",
    content: `## The first question is never the design

A visitor arrives with one question. If the page answers it in the first screen, they stay long enough to read the second. If it does not, the design is irrelevant.

**Clarity beats cleverness.** A sentence that says what the business does, for whom, and what happens next will outperform a page that only looks confident.

- Say what the business sells in plain words.
- Put the next step where the answer ends.
- Remove anything that asks the visitor to work.

## What to measure instead

Do not start with a colour test. Start with the path:

1. Where do visitors leave the page?
2. What question does the page leave unanswered?
3. What happens after an enquiry is sent?

A conversion change that cannot be explained in one sentence is usually a change you cannot measure.`,
    category: "Website conversion",
    publishedAt: "2026-12-10T09:00:00.000Z",
  },
  {
    slug: "automate-the-smallest-step-first",
    title: "Automate the smallest step first",
    excerpt:
      "Business automation fails when it starts with a platform. Start with the step that costs the most time and the least thought.",
    content: `## Follow the work before buying the tool

The useful question is not "which automation platform should we use". It is "where does the week actually go".

Watch one full cycle of the work: the order, the booking, the report. Note every handover. The step worth automating first is usually the smallest one.

## The order that works

- Remove the step entirely if nobody needs the output.
- Automate the copy between two tools.
- Then connect the tools properly.
- Only then consider a new system.

A dashboard built on a manual process is a faster view of the same problem.`,
    category: "Business automation",
    publishedAt: "2026-12-03T09:00:00.000Z",
  },
  {
    slug: "pages-written-for-answer-engines",
    title: "Pages written for answer engines",
    excerpt:
      "Search is no longer only a list of links. A page that answers a question directly is easier to quote, and easier to trust.",
    content: `## Answer the question in the first paragraph

Assistants and answer engines quote passages. If the answer is buried under an introduction, it will be quoted from someone else's page instead.

## What a quotable page looks like

- One clear question in the title.
- The direct answer inside the first two sentences.
- The reasoning after it, in short sections.
- Named facts, dates and limits where they exist.

## Technical still matters

Crawlable pages, sensible headings and fast responses are the baseline. The content does the rest.

**A page that cannot be summarised was not written for a reader.**`,
    category: "Search visibility",
    publishedAt: "2026-11-24T09:00:00.000Z",
  },
];

export const demoArticleSlugs = articleDemo.map((article) => article.slug);
