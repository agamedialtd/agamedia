export type ServiceCategory = {
  id: "market-entry" | "digital-products" | "business-systems" | "market-visibility";
  name: string;
  /** One or two plain sentences: what this category does. */
  purpose: string;
  /** The business problem it addresses, in the words a client would use. */
  problem: string;
  /** Tangible deliverables. One name per line, never a promise of scope. */
  services: string[];
  /** How work in this category is costed. No figure is published (D4). */
  pricingApproach: string;
};

/**
 * The four commercial categories. Rewritten 29 Dec 2026: same four names, one
 * plain sentence each instead of nine blueprint questions, and no overlap
 * between the deliverable lists. Nothing here is offered unless the business
 * can deliver it, and no figure is published anywhere.
 */
export const serviceCategories: ServiceCategory[] = [
  {
    id: "market-entry",
    name: "Market Entry",
    purpose:
      "For businesses that are about to be seen. We build the identity and the first digital presence, so you look established from day one.",
    problem:
      "You are launching, and the first impression has to do the work: who you are, what you sell, and why anyone should trust it.",
    services: [
      "Brand identity and visual system",
      "Launch website",
      "Business landing pages",
      "Launch foundations",
    ],
    pricingApproach: "One fixed price, agreed once the launch scope is clear.",
  },
  {
    id: "digital-products",
    name: "Digital Products",
    purpose:
      "For services that need somewhere to happen. We build the product your customers or your team use, instead of email, paper and spreadsheets.",
    problem:
      "Customers queue in your inbox and your team retypes the same information, because the service has no home of its own.",
    services: [
      "Ecommerce store",
      "Web application",
      "Customer portal",
      "Booking platform",
      "Internal web tool",
    ],
    pricingApproach: "Priced in phases, so the product can grow without rebuilding what already works.",
  },
  {
    id: "business-systems",
    name: "Business Systems",
    purpose:
      "For the work behind the business. We connect the tools you already use and remove the steps that cost your team time every week.",
    problem:
      "Too much of the day goes on copying, checking and re-entering information that a system should handle.",
    services: [
      "Workflow automation",
      "CRM setup and integration",
      "Custom dashboards",
      "Application integrations",
      "Data collection systems",
    ],
    pricingApproach: "Quoted per phase, once the current process and the systems involved are understood.",
  },
  {
    id: "market-visibility",
    name: "Market Visibility",
    purpose:
      "For businesses people cannot find or do not choose. We make you easier to discover, easier to understand and easier to enquire about.",
    problem:
      "You are findable but not chosen: the site ranks for its own name, and visitors leave without taking the next step.",
    services: [
      "Search engine optimisation",
      "Answer engine optimisation",
      "Content strategy",
      "Local search visibility",
      "Conversion optimisation",
    ],
    pricingApproach: "Agreed as a fixed engagement or a monthly arrangement, after the audit.",
  },
];

export function serviceCategoryById(id: string): ServiceCategory | undefined {
  return serviceCategories.find((category) => category.id === id);
}
