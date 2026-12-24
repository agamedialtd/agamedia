import { z } from "zod";

/**
 * The discovery form is five steps (D3) instead of the blueprint's eight, with
 * conditional branches inside step four. This module is the single source of
 * truth: the browser validates step by step with it and the Server Action
 * validates the whole payload with it. Nothing is trusted from the client.
 */

export const enquirySteps = [
  { id: "contact", title: "Contact" },
  { id: "business", title: "The business" },
  { id: "situation", title: "The situation" },
  { id: "need", title: "What you need" },
  { id: "outcome", title: "Outcome and budget" },
] as const;

export type EnquiryStepId = (typeof enquirySteps)[number]["id"];

/** Review is a screen after the five steps, not a sixth question group. */
export const reviewStepIndex = enquirySteps.length;

export const needValues = [
  "brand",
  "website",
  "ecommerce",
  "web-app",
  "automation",
  "crm",
  "seo",
  "marketing",
  "something-else",
  "not-sure",
] as const;

export type NeedValue = (typeof needValues)[number];

export const needOptions: Array<{ value: NeedValue; label: string }> = [
  { value: "brand", label: "Brand identity" },
  { value: "website", label: "Website" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "web-app", label: "Web application or platform" },
  { value: "automation", label: "Business automation" },
  { value: "crm", label: "CRM or business system" },
  { value: "seo", label: "SEO, AEO and search visibility" },
  { value: "marketing", label: "Marketing support" },
  { value: "something-else", label: "Something else" },
  { value: "not-sure", label: "I am not sure what I need" },
];

/**
 * Sectors offered as a dropdown on step two. Curated rather than free text so
 * enquiries are comparable, and drawn from the site's own vocabulary: every
 * published project industry is in this list. "Something else" keeps the door
 * open without an eighteen-option wall.
 */
export const industryValues = [
  "Retail and e-commerce",
  "Fashion, beauty and personal care",
  "Professional membership or association",
  "Faith organisation or church",
  "Agriculture, energy or sustainability",
  "Hospitality, events and weddings",
  "Health and wellness",
  "Education and training",
  "Property, construction and interiors",
  "Logistics, manufacturing and supply",
  "Professional services (legal, finance, consulting)",
  "Technology and software",
  "Creative, media and marketing",
  "Public sector or NGO",
  "Something else",
] as const;

export type IndustryValue = (typeof industryValues)[number];

export const timelineValues = [
  "As soon as possible",
  "Within 1–3 months",
  "Within 3–6 months",
  "Beyond 6 months",
  "Not sure yet",
] as const;

export type TimelineValue = (typeof timelineValues)[number];

export const engagementValues = [
  "One-time project",
  "Ongoing requirement",
  "Not sure yet",
] as const;

export type EngagementValue = (typeof engagementValues)[number];

const needValueSet = new Set<string>(needValues);

export function isNeedValue(value: string): value is NeedValue {
  return needValueSet.has(value);
}

/**
 * Conditional questions, grouped by the need that reveals them (blueprint 6.2).
 * A field stays visible only while its branch is active, so an answer given for
 * a deselected need is never stored.
 */
export const branchFields = {
  website: ["websitePurpose", "websiteReferences"],
  product: ["productUsers", "productPurpose", "existingSystems"],
  workflow: ["manualProcess", "toolsUsed", "desiredWorkflow"],
  marketing: ["marketingChannels", "marketingGoal"],
  other: ["otherNeed"],
} as const;

export type BranchKey = keyof typeof branchFields;

export type BranchField = (typeof branchFields)[BranchKey][number];

const branchByNeed: Record<NeedValue, BranchKey | null> = {
  brand: null,
  website: "website",
  ecommerce: "website",
  "web-app": "product",
  automation: "workflow",
  crm: "workflow",
  seo: "marketing",
  marketing: "marketing",
  "something-else": "other",
  "not-sure": null,
};

/** The branches currently revealing questions, in a stable order. */
export function activeBranches(needs: readonly NeedValue[]): BranchKey[] {
  const active = new Set<BranchKey>();
  for (const need of needs) {
    const branch = branchByNeed[need];
    if (branch) active.add(branch);
  }
  return (Object.keys(branchFields) as BranchKey[]).filter((branch) => active.has(branch));
}

export function isBranchFieldVisible(field: string, needs: readonly NeedValue[]): boolean {
  for (const branch of activeBranches(needs)) {
    if ((branchFields[branch] as readonly string[]).includes(field)) return true;
  }
  return false;
}

export function visibleBranchFields(needs: readonly NeedValue[]): BranchField[] {
  return activeBranches(needs).flatMap((branch) => [...branchFields[branch]]);
}

/** Field name to step index, so server errors can move the form back. */
export const enquiryFieldSteps: Record<string, number> = {
  name: 0,
  email: 0,
  whatsapp: 0,

  businessName: 1,
  businessDescription: 1,
  businessLocation: 1,
  industry: 1,
  targetCustomer: 1,

  howFound: 2,
  averageSale: 2,
  currentWebsite: 2,
  socialPlatforms: 2,
  challenge: 2,

  needs: 3,
  websitePurpose: 3,
  websiteReferences: 3,
  productUsers: 3,
  productPurpose: 3,
  existingSystems: 3,
  manualProcess: 3,
  toolsUsed: 3,
  desiredWorkflow: 3,
  marketingChannels: 3,
  marketingGoal: 3,
  otherNeed: 3,

  goal: 4,
  success: 4,
  timeline: 4,
  engagement: 4,
  budget: 4,
  anythingElse: 4,
};

export const stepFields: string[][] = enquirySteps.map((_, index) =>
  Object.keys(enquiryFieldSteps).filter((field) => enquiryFieldSteps[field] === index),
);

const asString = (value: unknown): string => (typeof value === "string" ? value : "");

const optionalText = (max: number) =>
  z.preprocess((value) => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  }, z.string().max(max, "This answer is too long").optional());

const requiredText = (max: number, message: string) =>
  z.preprocess(
    asString,
    z.string().trim().min(1, message).max(max, "This answer is too long"),
  );

export const enquirySchema = z
  .object({
    name: requiredText(120, "Enter your full name"),
    email: z.preprocess(
      asString,
      z.string().trim().max(200, "This email address is too long").email("Enter a valid email address"),
    ),
    whatsapp: optionalText(40),

    businessName: requiredText(160, "Enter the business name"),
    businessDescription: optionalText(1000),
    businessLocation: optionalText(160),
    industry: z.preprocess((value) => {
      if (typeof value !== "string") return undefined;
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    }, z.enum(industryValues, { error: "Choose the closest fit" }).optional()),
    targetCustomer: optionalText(500),

    howFound: optionalText(500),
    averageSale: optionalText(120),
    currentWebsite: optionalText(200),
    socialPlatforms: optionalText(500),
    challenge: requiredText(2000, "Describe the biggest challenge"),

    needs: z.preprocess(
      (value) => (Array.isArray(value) ? value : []),
      z.array(z.enum(needValues)).min(1, "Choose at least one option"),
    ),

    websitePurpose: optionalText(1200),
    websiteReferences: optionalText(1200),
    productUsers: optionalText(1200),
    productPurpose: optionalText(1200),
    existingSystems: optionalText(1200),
    manualProcess: optionalText(1200),
    toolsUsed: optionalText(1200),
    desiredWorkflow: optionalText(1200),
    marketingChannels: optionalText(500),
    marketingGoal: optionalText(1200),
    otherNeed: optionalText(1200),

    goal: requiredText(2000, "Describe what you are trying to achieve"),
    success: optionalText(1500),
    timeline: z.preprocess(asString, z.enum(timelineValues, { error: "Choose a timeline" })),
    engagement: z.preprocess(
      asString,
      z.enum(engagementValues, { error: "Choose one option" }),
    ),
    /* Budget is optional and never blocks submission (acceptance). Free text
       keeps D14 honest: no currency and no figure is published by the site. */
    budget: optionalText(200),
    anythingElse: optionalText(2000),
  })
  .superRefine((data, ctx) => {
    const branches = activeBranches(data.needs);

    const require = (field: BranchField, message: string) => {
      if (!data[field]) ctx.addIssue({ code: "custom", path: [field], message });
    };

    if (branches.includes("website")) {
      require("websitePurpose", "Describe what the website needs to do");
    }
    if (branches.includes("product")) {
      require("productUsers", "Describe who will use it");
      require("productPurpose", "Describe what it should do");
    }
    if (branches.includes("workflow")) {
      require("manualProcess", "Describe the current process");
    }
    if (branches.includes("marketing")) {
      require("marketingChannels", "List the channels you use");
    }
    if (branches.includes("other")) {
      require("otherNeed", "Describe what you need");
    }
  });

export type EnquirySubmission = z.infer<typeof enquirySchema>;

/**
 * The browser's working copy. Every non-array field is a string (including
 * selects and optional fields) so a controlled input never switches between
 * controlled and uncontrolled.
 */
export type EnquiryDraft = {
  name: string;
  email: string;
  whatsapp: string;

  businessName: string;
  businessDescription: string;
  businessLocation: string;
  industry: string;
  targetCustomer: string;

  howFound: string;
  averageSale: string;
  currentWebsite: string;
  socialPlatforms: string;
  challenge: string;

  needs: NeedValue[];
  websitePurpose: string;
  websiteReferences: string;
  productUsers: string;
  productPurpose: string;
  existingSystems: string;
  manualProcess: string;
  toolsUsed: string;
  desiredWorkflow: string;
  marketingChannels: string;
  marketingGoal: string;
  otherNeed: string;

  goal: string;
  success: string;
  timeline: string;
  engagement: string;
  budget: string;
  anythingElse: string;
};

export function emptyEnquiryDraft(): EnquiryDraft {
  return {
    name: "",
    email: "",
    whatsapp: "",

    businessName: "",
    businessDescription: "",
    businessLocation: "",
    industry: "",
    targetCustomer: "",

    howFound: "",
    averageSale: "",
    currentWebsite: "",
    socialPlatforms: "",
    challenge: "",

    needs: [],
    websitePurpose: "",
    websiteReferences: "",
    productUsers: "",
    productPurpose: "",
    existingSystems: "",
    manualProcess: "",
    toolsUsed: "",
    desiredWorkflow: "",
    marketingChannels: "",
    marketingGoal: "",
    otherNeed: "",

    goal: "",
    success: "",
    timeline: "",
    engagement: "",
    budget: "",
    anythingElse: "",
  };
}

export type EnquiryFieldErrors = Record<string, string>;

function issuesToFieldErrors(issues: z.core.$ZodIssue[]): EnquiryFieldErrors {
  const errors: EnquiryFieldErrors = {};
  for (const issue of issues) {
    const field = typeof issue.path[0] === "string" ? issue.path[0] : "_form";
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/** Only the current step's errors, so a valid step is never blocked by later ones. */
export function validateEnquiryStep(step: number, draft: EnquiryDraft): EnquiryFieldErrors {
  const result = enquirySchema.safeParse(draft);
  if (result.success) return {};

  const fields = stepFields[step] ?? [];
  const errors = issuesToFieldErrors(result.error.issues);
  const stepErrors: EnquiryFieldErrors = {};

  for (const [field, message] of Object.entries(errors)) {
    if (field === "_form" || fields.includes(field)) stepErrors[field] = message;
  }
  return stepErrors;
}

export type EnquiryValidation =
  | { success: true; data: EnquirySubmission }
  | { success: false; errors: EnquiryFieldErrors; firstStep: number };

/** The whole payload, as the server sees it. */
export function validateEnquiry(payload: unknown): EnquiryValidation {
  const result = enquirySchema.safeParse(payload);
  if (result.success) return { success: true, data: result.data };

  const errors = issuesToFieldErrors(result.error.issues);
  const firstStep = firstErrorStep(errors);
  return { success: false, errors, firstStep };
}

export function firstErrorStep(errors: EnquiryFieldErrors): number {
  let first: number = reviewStepIndex;
  for (const field of Object.keys(errors)) {
    if (field === "_form") continue;
    if (!(field in enquiryFieldSteps)) continue;
    first = Math.min(first, enquiryFieldSteps[field]);
  }
  return first;
}

/**
 * What the Server Action returns to `useActionState`. It deliberately carries
 * no submitted values and no server text: errors are our own fixed messages.
 */
export type EnquiryFormState =
  | { status: "idle" }
  | { status: "invalid"; errors: EnquiryFieldErrors; firstStep: number }
  | { status: "rate-limited" }
  | { status: "error" }
  | { status: "ok"; reference: string };
