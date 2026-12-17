export type ProblemKey = "visibility" | "conversion" | "operations";

export type ServiceCategory = {
  id: "market-entry" | "digital-products" | "business-systems" | "market-visibility";
  name: string;
  purpose: string;
  /** The nine blueprint questions (section 5), answered plainly. */
  problem: string;
  audience: string[];
  services: string[];
  process: string[];
  receives: string[];
  pricingApproach: string;
  problems: ProblemKey[];
};

/**
 * The four commercial categories from PRODUCT_BLUEPRINT section 2. The service
 * names are the blueprint's, not a wish list: nothing here is offered unless the
 * blueprint lists it. No figure is published anywhere (D4).
 */
export const serviceCategories: ServiceCategory[] = [
  {
    id: "market-entry",
    name: "Market Entry",
    purpose:
      "A credible, professional presence from the first day the business is visible.",
    problem:
      "The business is about to be visible, and the first impression has to do the work: who you are, what you sell, and why anyone should trust it.",
    audience: [
      "A business preparing to launch",
      "An established business entering a new market",
      "A business whose site no longer matches what it does",
    ],
    process: [
      "Discover: the offer, the buyer, and the first questions they ask.",
      "Strategise: the pages that must exist at launch, and the ones that can wait.",
      "Build: identity and site in reviewable stages.",
      "Optimise: read the first weeks and fix what the evidence shows.",
    ],
    receives: [
      "A brand system: mark, type and colour, with usage rules",
      "A site for the pages that matter at launch",
      "Handover notes for whoever maintains it next",
    ],
    pricingApproach:
      "Scoped per project after discovery: a fixed price for a defined launch scope, with any change quoted before it is made. No figure is published because the scope decides it.",
    services: [
      "Brand identity and visual systems",
      "Website design and development",
      "Business landing pages",
      "Digital presence foundations",
    ],
    problems: ["conversion"],
  },
  {
    id: "digital-products",
    name: "Digital Products",
    purpose: "Platforms that support the way the business actually delivers its work.",
    problem:
      "The service the business sells needs a digital product around it, and the work is currently done by hand, by email or in a spreadsheet.",
    audience: [
      "A business selling a service that needs its own interface",
      "A team running a process customers could complete themselves",
      "A business replacing a manual workflow with a product",
    ],
    process: [
      "Discover: the current process, and where it breaks.",
      "Strategise: the smallest product that removes the break.",
      "Build: interface, permissions and data, in stages.",
      "Optimise: watch real use, then refine.",
    ],
    receives: [
      "A working product, tested against the real process",
      "Administration access and a short operating guide",
      "The code in your repository, not ours",
    ],
    pricingApproach:
      "Priced in phases: discovery, then a build phase per product area, each quoted before it starts. The total depends on how much of the process the product has to own.",
    services: [
      "Corporate and e-commerce websites",
      "Web applications",
      "Customer portals",
      "Booking platforms",
      "Internal web tools",
    ],
    problems: ["conversion"],
  },
  {
    id: "business-systems",
    name: "Business Systems",
    purpose:
      "Technology and process automation that make daily operations easier to manage.",
    problem:
      "Too much of the day goes on work a system should be doing: copying between tools, checking stock by hand, asking someone for a number.",
    audience: [
      "A business whose operations outgrew its tools",
      "A team moving from paper or spreadsheets to a system",
      "A business connecting tools that do not talk to each other",
    ],
    process: [
      "Discover: follow the work as it happens.",
      "Strategise: decide what to automate, and what to keep human.",
      "Build: the system, the integrations, and the views people need.",
      "Optimise: remove the steps that still cost time.",
    ],
    receives: [
      "The system itself, with the integrations it needs",
      "Dashboards for the people who make decisions",
      "A written record of how it works",
    ],
    pricingApproach:
      "Quoted per phase after discovery, because integrations are where the effort hides. No figure is published until the tools and the data are known.",
    services: [
      "Business process automation",
      "Workflow automation",
      "CRM implementation and integration",
      "Custom dashboards",
      "Data collection systems",
      "Application integrations",
    ],
    problems: ["operations"],
  },
  {
    id: "market-visibility",
    name: "Market Visibility",
    purpose: "Being easier to discover, easier to understand and easier to trust.",
    problem:
      "The business is findable but not chosen: the site ranks for its own name and nothing else, and visitors leave without enquiring.",
    audience: [
      "A business with a site that does not bring enquiries",
      "A business whose offer is stronger than its search ranking suggests",
      "A business whose local presence is invisible",
    ],
    process: [
      "Discover: what people search, what they find, and what they do next.",
      "Strategise: the terms worth owning at this stage of the business.",
      "Build: technical fixes, page structure and content that answers the search.",
      "Optimise: measure enquiries, not impressions.",
    ],
    receives: [
      "A technical and content plan tied to real search terms",
      "Pages rewritten to answer the questions people search",
      "A monthly view of what changed in search and enquiries",
    ],
    pricingApproach:
      "A monthly retainer or a fixed engagement, agreed after the audit. No figure is published because the work depends on the site and the competition.",
    services: [
      "Search engine optimisation",
      "Answer engine optimisation",
      "Technical SEO",
      "Local search visibility",
      "Website conversion optimisation",
    ],
    problems: ["visibility", "conversion"],
  },
];

export function serviceCategoryById(id: string): ServiceCategory | undefined {
  return serviceCategories.find((category) => category.id === id);
}
