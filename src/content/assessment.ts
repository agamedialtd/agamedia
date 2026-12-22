import type { NeedValue } from "@/lib/enquiry-schema";
import type { ServiceCategory } from "./services";

/**
 * The optional business assessment (PRODUCT_BLUEPRINT section 8, Stage 15).
 *
 * The content and the weights live together so the recommendation map is
 * reviewable as data, not buried in a component: every answer states which of
 * the four published categories it points towards, and the pure scorer in
 * `@/lib/assessment` only adds those numbers up. No answer names a price, an
 * outcome or a figure, and nothing here claims an audit has taken place.
 */

export type CategoryId = ServiceCategory["id"];
export type CategoryWeights = Partial<Record<CategoryId, number>>;

export type AssessmentOption = {
  value: string;
  label: string;
  /** Lower-case phrase that completes “You told us …” in the result. */
  signal: string;
  weights: CategoryWeights;
};

export type AssessmentQuestion = {
  id: string;
  prompt: string;
  options: AssessmentOption[];
};

export type AssessmentProblemId =
  | "visibility"
  | "conversion"
  | "presence"
  | "operations"
  | "product"
  | "launch"
  | "unsure";

export type AssessmentProblem = {
  id: AssessmentProblemId;
  label: string;
  detail: string;
  /** What choosing this problem alone contributes, before any follow-up. */
  weights: CategoryWeights;
  questions: AssessmentQuestion[];
};

export const assessmentProblems: AssessmentProblem[] = [
  {
    id: "visibility",
    label: "Customers are not finding us",
    detail: "The business is hard to see in search, local listings or the places buyers look.",
    weights: { "market-visibility": 3, "market-entry": 1 },
    questions: [
      {
        id: "website",
        prompt: "Does the business have a website today?",
        options: [
          {
            value: "current",
            label: "Yes, and it is current",
            signal: "the site is current",
            weights: { "market-visibility": 1 },
          },
          {
            value: "outdated",
            label: "Yes, but it is out of date",
            signal: "the site is out of date",
            weights: { "market-visibility": 3, "market-entry": 1 },
          },
          {
            value: "none",
            label: "No site yet",
            signal: "there is no website yet",
            weights: { "market-entry": 4, "market-visibility": 1 },
          },
        ],
      },
      {
        id: "search",
        prompt: "When someone searches for what you sell, does the business appear?",
        options: [
          {
            value: "first-results",
            label: "Usually, in the first results",
            signal: "the business usually appears in search results",
            weights: { "market-visibility": 1 },
          },
          {
            value: "name-only",
            label: "Mostly for the business name",
            signal: "the business mostly appears for its own name",
            weights: { "market-visibility": 3 },
          },
          {
            value: "rarely",
            label: "Rarely, or not at all",
            signal: "the business rarely appears in search",
            weights: { "market-visibility": 3, "market-entry": 1 },
          },
          {
            value: "unchecked",
            label: "I have not checked",
            signal: "search visibility has not been checked",
            weights: { "market-visibility": 2 },
          },
        ],
      },
      {
        id: "clarity",
        prompt: "Are the location and service information clear online?",
        options: [
          {
            value: "clear",
            label: "Yes, everywhere that matters",
            signal: "location and services are clear online",
            weights: { "market-visibility": 1 },
          },
          {
            value: "inconsistent",
            label: "Partly, but it is inconsistent",
            signal: "location and service details are inconsistent",
            weights: { "market-visibility": 2, "market-entry": 1 },
          },
          {
            value: "unclear",
            label: "Not really",
            signal: "location and services are hard to find online",
            weights: { "market-entry": 2, "market-visibility": 1 },
          },
        ],
      },
    ],
  },
  {
    id: "conversion",
    label: "Enquiries do not turn into work",
    detail: "Prospects arrive, look around and leave without taking the next step.",
    weights: { "market-entry": 2, "market-visibility": 2, "digital-products": 1 },
    questions: [
      {
        id: "followup",
        prompt: "What happens after someone enquires?",
        options: [
          {
            value: "process",
            label: "A clear process with a fast reply",
            signal: "there is a clear reply process",
            weights: { "market-visibility": 1 },
          },
          {
            value: "depends",
            label: "It depends who is available",
            signal: "enquiry handling depends on who is available",
            weights: { "market-entry": 2, "digital-products": 1 },
          },
          {
            value: "unanswered",
            label: "Enquiries often go unanswered",
            signal: "enquiries can go unanswered",
            weights: { "business-systems": 3, "market-entry": 1 },
          },
        ],
      },
      {
        id: "next-step",
        prompt: "Does the website make the next step obvious?",
        options: [
          {
            value: "every-page",
            label: "Yes, on every page",
            signal: "the next step is obvious on every page",
            weights: { "market-visibility": 1 },
          },
          {
            value: "some-pages",
            label: "On some pages, not all",
            signal: "the next step is only clear on some pages",
            weights: { "market-visibility": 2, "market-entry": 1 },
          },
          {
            value: "none",
            label: "No, there is no clear next step",
            signal: "there is no clear next step",
            weights: { "market-entry": 3, "market-visibility": 1 },
          },
        ],
      },
      {
        id: "tracking",
        prompt: "Do you know which pages or channels bring enquiries?",
        options: [
          {
            value: "tracked",
            label: "Yes, we track them",
            signal: "enquiries are tracked",
            weights: { "market-visibility": 1 },
          },
          {
            value: "roughly",
            label: "Roughly",
            signal: "enquiry sources are only roughly known",
            weights: { "market-visibility": 2 },
          },
          {
            value: "unknown",
            label: "No",
            signal: "enquiry sources are not tracked",
            weights: { "market-visibility": 2, "digital-products": 1 },
          },
        ],
      },
    ],
  },
  {
    id: "presence",
    label: "Our online presence is weak",
    detail: "The site or the brand undersells the quality of the work behind it.",
    weights: { "market-entry": 3, "market-visibility": 1 },
    questions: [
      {
        id: "match",
        prompt: "Does the current site match the quality of the work?",
        options: [
          {
            value: "matches",
            label: "Yes, it does",
            signal: "the site matches the quality of the work",
            weights: { "market-visibility": 1 },
          },
          {
            value: "partly",
            label: "Partly",
            signal: "the site only partly matches the quality of the work",
            weights: { "market-entry": 2 },
          },
          {
            value: "no",
            label: "No, it does not",
            signal: "the site does not match the quality of the work",
            weights: { "market-entry": 3, "market-visibility": 1 },
          },
        ],
      },
      {
        id: "consistency",
        prompt: "Is the brand consistent across the site, social and documents?",
        options: [
          {
            value: "consistent",
            label: "Yes, it is consistent",
            signal: "the brand is consistent",
            weights: { "market-visibility": 1 },
          },
          {
            value: "partly",
            label: "Partly",
            signal: "the brand is only partly consistent",
            weights: { "market-entry": 2 },
          },
          {
            value: "inconsistent",
            label: "No, it changes by channel",
            signal: "the brand changes by channel",
            weights: { "market-entry": 3 },
          },
        ],
      },
      {
        id: "maintained",
        prompt: "When was the site last updated?",
        options: [
          {
            value: "recent",
            label: "Within the last year",
            signal: "the site was updated within the last year",
            weights: { "market-visibility": 1 },
          },
          {
            value: "old",
            label: "More than a year ago",
            signal: "the site has not been updated for over a year",
            weights: { "market-entry": 2, "market-visibility": 1 },
          },
          {
            value: "never",
            label: "It has never been properly maintained",
            signal: "the site has never been properly maintained",
            weights: { "market-entry": 2, "business-systems": 1 },
          },
        ],
      },
    ],
  },
  {
    id: "operations",
    label: "Too much is done by hand",
    detail: "Repeated admin, copied data and disconnected tools take time that should go elsewhere.",
    weights: { "business-systems": 3, "digital-products": 1 },
    questions: [
      {
        id: "manual-work",
        prompt: "Where does most of the manual work happen?",
        options: [
          {
            value: "data",
            label: "Moving data between tools",
            signal: "data is moved between tools by hand",
            weights: { "business-systems": 3 },
          },
          {
            value: "admin",
            label: "Repetitive admin tasks",
            signal: "repetitive admin tasks take the time",
            weights: { "business-systems": 2, "digital-products": 1 },
          },
          {
            value: "records",
            label: "Records or stock kept by hand",
            signal: "records are kept by hand",
            weights: { "business-systems": 3, "digital-products": 1 },
          },
        ],
      },
      {
        id: "integration",
        prompt: "How well do the current tools share information?",
        options: [
          {
            value: "automatic",
            label: "They update each other automatically",
            signal: "the tools update each other automatically",
            weights: { "business-systems": 1 },
          },
          {
            value: "exports",
            label: "Some exports or imports",
            signal: "the tools are connected by exports and imports",
            weights: { "business-systems": 2 },
          },
          {
            value: "isolated",
            label: "They do not talk to each other",
            signal: "the tools do not talk to each other",
            weights: { "business-systems": 3 },
          },
        ],
      },
      {
        id: "people",
        prompt: "How many people repeat the same steps each week?",
        options: [
          {
            value: "one",
            label: "One person",
            signal: "one person repeats the same steps",
            weights: { "business-systems": 2 },
          },
          {
            value: "team",
            label: "A small team",
            signal: "a small team repeats the same steps",
            weights: { "business-systems": 2 },
          },
          {
            value: "most",
            label: "Most of the team",
            signal: "most of the team repeats the same steps",
            weights: { "business-systems": 3, "digital-products": 2 },
          },
        ],
      },
    ],
  },
  {
    id: "product",
    label: "We need a digital product",
    detail: "A service or a process needs its own interface instead of running on email and spreadsheets.",
    weights: { "digital-products": 3, "business-systems": 1 },
    questions: [
      {
        id: "users",
        prompt: "Who would use it?",
        options: [
          {
            value: "customers",
            label: "Customers",
            signal: "customers would use the product",
            weights: { "digital-products": 3 },
          },
          {
            value: "internal",
            label: "The internal team",
            signal: "the internal team would use it",
            weights: { "business-systems": 2, "digital-products": 1 },
          },
          {
            value: "both",
            label: "Both",
            signal: "customers and the team would both use it",
            weights: { "digital-products": 3, "business-systems": 1 },
          },
        ],
      },
      {
        id: "replaces",
        prompt: "Does it replace something that runs today?",
        options: [
          {
            value: "paper",
            label: "Yes, on paper or in a spreadsheet",
            signal: "it replaces a paper or spreadsheet process",
            weights: { "digital-products": 3, "business-systems": 1 },
          },
          {
            value: "tool",
            label: "Yes, in another tool",
            signal: "it replaces another tool",
            weights: { "digital-products": 2, "business-systems": 2 },
          },
          {
            value: "new",
            label: "No, it is new",
            signal: "it is a new product, not a replacement",
            weights: { "market-entry": 2, "digital-products": 1 },
          },
        ],
      },
      {
        id: "systems",
        prompt: "Does it need to connect to existing systems?",
        options: [
          {
            value: "yes",
            label: "Yes",
            signal: "it must connect to existing systems",
            weights: { "digital-products": 3, "business-systems": 1 },
          },
          {
            value: "unsure",
            label: "Not sure yet",
            signal: "the connections are not decided yet",
            weights: { "digital-products": 2 },
          },
          {
            value: "no",
            label: "No",
            signal: "it can stand on its own",
            weights: { "digital-products": 2 },
          },
        ],
      },
    ],
  },
  {
    id: "launch",
    label: "We are launching something new",
    detail: "A business, a service or a market is about to become visible and needs a credible first impression.",
    weights: { "market-entry": 3, "market-visibility": 1 },
    questions: [
      {
        id: "what",
        prompt: "What is being launched?",
        options: [
          {
            value: "business",
            label: "A new business",
            signal: "a new business is launching",
            weights: { "market-entry": 3, "market-visibility": 1 },
          },
          {
            value: "market",
            label: "A new service or market",
            signal: "a new service or market is launching",
            weights: { "market-entry": 3, "market-visibility": 1 },
          },
          {
            value: "site",
            label: "A new site for an existing business",
            signal: "an existing business needs a new site",
            weights: { "market-entry": 2, "market-visibility": 2 },
          },
        ],
      },
      {
        id: "exists",
        prompt: "What exists today?",
        options: [
          {
            value: "idea",
            label: "A name and an idea",
            signal: "there is a name and an idea",
            weights: { "market-entry": 3 },
          },
          {
            value: "assets",
            label: "Some brand assets",
            signal: "some brand assets exist",
            weights: { "market-entry": 2 },
          },
          {
            value: "old-site",
            label: "An existing site to replace",
            signal: "there is an existing site to replace",
            weights: { "market-entry": 2, "market-visibility": 1 },
          },
        ],
      },
      {
        id: "first",
        prompt: "What has to be ready first?",
        options: [
          {
            value: "presence",
            label: "A credible presence",
            signal: "a credible presence comes first",
            weights: { "market-entry": 3, "market-visibility": 1 },
          },
          {
            value: "product",
            label: "The product itself",
            signal: "the product itself comes first",
            weights: { "digital-products": 3 },
          },
          {
            value: "enquiries",
            label: "A way to take enquiries",
            signal: "a way to take enquiries comes first",
            weights: { "market-entry": 2, "business-systems": 1 },
          },
        ],
      },
    ],
  },
  {
    id: "unsure",
    label: "We are not sure yet",
    detail: "Something is holding growth back, but it is hard to name.",
    weights: {
      "market-entry": 1,
      "digital-products": 1,
      "business-systems": 1,
      "market-visibility": 1,
    },
    questions: [
      {
        id: "week",
        prompt: "Which of these sounds most like this week?",
        options: [
          {
            value: "find",
            label: "Nobody can find us",
            signal: "the business is hard to find",
            weights: { "market-visibility": 3 },
          },
          {
            value: "convert",
            label: "Enquiries do not turn into work",
            signal: "enquiries do not turn into work",
            weights: { "market-visibility": 2, "market-entry": 1 },
          },
          {
            value: "admin",
            label: "The work is too manual",
            signal: "the work is too manual",
            weights: { "business-systems": 3 },
          },
          {
            value: "site",
            label: "The site no longer fits",
            signal: "the site no longer fits the business",
            weights: { "market-entry": 3 },
          },
        ],
      },
      {
        id: "symptom",
        prompt: "What is the most visible symptom?",
        options: [
          {
            value: "few-enquiries",
            label: "Few enquiries",
            signal: "there are few enquiries",
            weights: { "market-visibility": 3, "market-entry": 1 },
          },
          {
            value: "no-work",
            label: "Enquiries, but no work",
            signal: "enquiries arrive but do not become work",
            weights: { "market-visibility": 2, "market-entry": 1 },
          },
          {
            value: "admin-time",
            label: "Time lost to admin",
            signal: "time is lost to admin",
            weights: { "business-systems": 3 },
          },
          {
            value: "dated-site",
            label: "A site that looks out of date",
            signal: "the site looks out of date",
            weights: { "market-entry": 3 },
          },
          {
            value: "product-idea",
            label: "A product idea with nowhere to put it",
            signal: "a product idea has no home yet",
            weights: { "digital-products": 3 },
          },
        ],
      },
      {
        id: "quarter",
        prompt: "If one thing improved next quarter, what would it be?",
        options: [
          {
            value: "enquiries",
            label: "More of the right enquiries",
            signal: "more of the right enquiries would help",
            weights: { "market-visibility": 3, "market-entry": 1 },
          },
          {
            value: "delivery",
            label: "More consistent delivery",
            signal: "more consistent delivery would help",
            weights: { "business-systems": 3 },
          },
          {
            value: "product",
            label: "A product we can sell",
            signal: "a product the business can sell would help",
            weights: { "digital-products": 3 },
          },
          {
            value: "presence",
            label: "A presence that matches the work",
            signal: "a presence that matches the work would help",
            weights: { "market-entry": 3 },
          },
        ],
      },
    ],
  },
];

export function assessmentProblemById(id: string | null | undefined): AssessmentProblem | undefined {
  if (!id) return undefined;
  return assessmentProblems.find((problem) => problem.id === id);
}

/**
 * Shown with every result. Stage 15 acceptance: no audit or diagnostic claim,
 * and the visitor is told exactly what the result is based on.
 */
export const preliminaryNote =
  "This is a preliminary direction, not an audit or a diagnosis. It reflects only the answers you gave here: nothing about the site, the market, competitors or analytics was reviewed.";

/**
 * The optional hand-off into the discovery form. A result link carries the
 * category as `?focus=`, and the form pre-selects the matching areas of need so
 * the visitor does not answer the same question twice.
 */
const focusNeeds: Record<CategoryId, NeedValue[]> = {
  "market-entry": ["brand", "website"],
  "digital-products": ["web-app"],
  "business-systems": ["automation", "crm"],
  "market-visibility": ["seo"],
};

export function needsForFocus(value: string | null | undefined): NeedValue[] {
  if (!value || !Object.hasOwn(focusNeeds, value)) return [];
  return [...focusNeeds[value as CategoryId]];
}
