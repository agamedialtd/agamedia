export type ProblemKey = "visibility" | "conversion" | "operations";

export type ServiceCategory = {
  id: "market-entry" | "digital-products" | "business-systems" | "market-visibility";
  name: string;
  purpose: string;
  services: string[];
  problems: ProblemKey[];
};

/**
 * The four commercial categories from PRODUCT_BLUEPRINT section 2. The service
 * names are the blueprint's, not a wish list: nothing here is offered unless the
 * blueprint lists it.
 */
export const serviceCategories: ServiceCategory[] = [
  {
    id: "market-entry",
    name: "Market Entry",
    purpose:
      "A credible, professional presence from the first day the business is visible.",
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
