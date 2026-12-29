import { z } from "zod";

/**
 * The discovery questionnaire, rebuilt 29 Dec 2026 as eight short questions,
 * one per screen (supersedes DECISIONS D3). This module is still the single
 * source of truth: the browser validates one screen at a time with it and the
 * Server Action validates the whole payload with it. Nothing is trusted from
 * the client.
 *
 * What changed and why: the old form asked for paragraphs in five dense screens
 * and opened conditional branches that required more paragraphs. It now asks
 * for a choice wherever a choice is enough, keeps two short optional text
 * fields, and stores the same kind of record — the scalar columns on `enquiry`
 * plus one answer row per question. No migration was needed.
 */

export const enquirySteps = [
  { id: "situation", title: "You" },
  { id: "need", title: "What you need" },
  { id: "business", title: "The business" },
  { id: "challenge", title: "The challenge" },
  { id: "timeline", title: "Timing" },
  { id: "budget", title: "Budget" },
  { id: "contact", title: "Contact" },
  { id: "extra", title: "Anything else" },
] as const;

export type EnquiryStepId = (typeof enquirySteps)[number]["id"];

/** Review is a screen after the eight questions, not a ninth question. */
export const reviewStepIndex = enquirySteps.length;

/* ---------------------------------------------------------------- answers -- */

export const situationValues = [
  "starting-business",
  "existing-business",
  "organisation",
  "exploring",
] as const;

export type SituationValue = (typeof situationValues)[number];

export const situationOptions: Array<{ value: SituationValue; label: string }> = [
  { value: "starting-business", label: "I'm starting a business" },
  { value: "existing-business", label: "I run an existing business" },
  { value: "organisation", label: "I represent an organisation" },
  { value: "exploring", label: "I'm exploring an idea" },
];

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

/**
 * The six answers the questionnaire offers. Every stored value must exist in
 * `needValues`; the remaining values stay valid because the assessment hand-off
 * and older records still use them, and the admin filter labels them.
 */
export const needChoices: Array<{ value: NeedValue; label: string; hint: string }> = [
  {
    value: "website",
    label: "Building a website",
    hint: "A site that explains the business and takes enquiries",
  },
  {
    value: "web-app",
    label: "An app or digital platform",
    hint: "Something customers or your team log into",
  },
  {
    value: "automation",
    label: "Operations and automation",
    hint: "Fewer manual steps, connected tools",
  },
  {
    value: "brand",
    label: "Branding and identity",
    hint: "Logo, type, colour and the look of the business",
  },
  {
    value: "seo",
    label: "More customers and visibility",
    hint: "Being found in search and chosen more often",
  },
  {
    value: "not-sure",
    label: "Not sure yet",
    hint: "A valid answer — working it out is our job",
  },
];

/** Every value that can be stored, with the label the dashboard shows. */
export const needOptions: Array<{ value: NeedValue; label: string }> = [
  { value: "brand", label: "Branding and identity" },
  { value: "website", label: "Website" },
  { value: "ecommerce", label: "Ecommerce" },
  { value: "web-app", label: "App or digital platform" },
  { value: "automation", label: "Operations and automation" },
  { value: "crm", label: "CRM or business system" },
  { value: "seo", label: "More customers and visibility" },
  { value: "marketing", label: "Marketing support" },
  { value: "something-else", label: "Something else" },
  { value: "not-sure", label: "Not sure yet" },
];

const needValueSet = new Set<string>(needValues);

export function isNeedValue(value: string): value is NeedValue {
  return needValueSet.has(value);
}

export function needLabel(value: string): string {
  return needOptions.find((option) => option.value === value)?.label ?? value;
}

export const challengeValues = [
  "more-customers",
  "more-sales",
  "easier-operations",
  "launching",
  "improving-product",
  "something-else",
] as const;

export type ChallengeValue = (typeof challengeValues)[number];

export const challengeOptions: Array<{ value: ChallengeValue; label: string }> = [
  { value: "more-customers", label: "Getting more customers" },
  { value: "more-sales", label: "Improving sales or conversions" },
  { value: "easier-operations", label: "Making operations easier" },
  { value: "launching", label: "Launching something new" },
  { value: "improving-product", label: "Improving an existing product" },
  { value: "something-else", label: "Something else" },
];

export function challengeLabel(value: string): string {
  return challengeOptions.find((option) => option.value === value)?.label ?? value;
}

/**
 * Sectors, kept as a dropdown on the business screen: fifteen options are a
 * select, a wall of pills is not. Drawn from the industries of the published
 * projects, so an enquiry is comparable with the work the site shows.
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

/** Stored as the label, which is exactly what the dashboard reads back. */
export const timelineValues = [
  "Immediately",
  "Within a month",
  "Within 1–3 months",
  "Just exploring",
] as const;

export type TimelineValue = (typeof timelineValues)[number];

/** The budget screen's escape hatch, so nobody types a figure they do not have. */
export const budgetUnknown = "Not sure yet";

/** Field name to step index, so server errors can move the form back. */
export const enquiryFieldSteps: Record<string, number> = {
  situation: 0,

  needs: 1,

  businessName: 2,
  industry: 2,
  currentWebsite: 2,

  challenge: 3,
  challengeDetail: 3,

  timeline: 4,

  budget: 5,

  name: 6,
  email: 6,
  whatsapp: 6,

  anythingElse: 7,
};

export const stepFields: string[][] = enquirySteps.map((_, index) =>
  Object.keys(enquiryFieldSteps).filter((field) => enquiryFieldSteps[field] === index),
);

/* --------------------------------------------------------------- validation -- */

const asString = (value: unknown): string => (typeof value === "string" ? value : "");

const optionalText = (max: number) =>
  z.preprocess((value) => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  }, z.string().max(max, "This answer is too long").optional());

const requiredText = (max: number, message: string) =>
  z.preprocess(asString, z.string().trim().min(1, message).max(max, "This answer is too long"));

export const enquirySchema = z
  .object({
    situation: z.preprocess(asString, z.enum(situationValues, { error: "Choose one answer" })),

    needs: z.preprocess(
      (value) => (Array.isArray(value) ? value : []),
      z.array(z.enum(needValues)).min(1, "Choose at least one option"),
    ),

    businessName: requiredText(160, "Enter the business name"),
    industry: z.preprocess((value) => {
      if (typeof value !== "string") return undefined;
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    }, z.enum(industryValues, { error: "Choose the closest fit" }).optional()),
    currentWebsite: optionalText(200),

    challenge: z.preprocess(asString, z.enum(challengeValues, { error: "Choose one answer" })),
    challengeDetail: optionalText(600),

    timeline: z.preprocess(asString, z.enum(timelineValues, { error: "Choose a timeline" })),

    /* Optional and never blocking: "Not sure yet" is stored as the answer. */
    budget: optionalText(200),

    name: requiredText(120, "Enter your full name"),
    email: z.preprocess(
      asString,
      z
        .string()
        .trim()
        .max(200, "This email address is too long")
        .email("Enter a valid email address"),
    ),
    whatsapp: optionalText(40),

    anythingElse: optionalText(2000),
  })
  .superRefine((data, ctx) => {
    /* "Something else" needs one line of detail, or the answer says nothing. */
    if (data.challenge === "something-else" && !data.challengeDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["challengeDetail"],
        message: "Tell us briefly what it is",
      });
    }
  });

export type EnquirySubmission = z.infer<typeof enquirySchema>;

/**
 * The browser's working copy. Every non-array field is a string so a controlled
 * input never switches between controlled and uncontrolled.
 */
export type EnquiryDraft = {
  situation: string;
  needs: NeedValue[];
  businessName: string;
  industry: string;
  currentWebsite: string;
  challenge: string;
  challengeDetail: string;
  timeline: string;
  budget: string;
  name: string;
  email: string;
  whatsapp: string;
  anythingElse: string;
};

export function emptyEnquiryDraft(): EnquiryDraft {
  return {
    situation: "",
    needs: [],
    businessName: "",
    industry: "",
    currentWebsite: "",
    challenge: "",
    challengeDetail: "",
    timeline: "",
    budget: "",
    name: "",
    email: "",
    whatsapp: "",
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
  const errors = result.success ? {} : issuesToFieldErrors(result.error.issues);

  const fields = stepFields[step] ?? [];
  const stepErrors: EnquiryFieldErrors = {};

  for (const [field, message] of Object.entries(errors)) {
    if (field === "_form" || fields.includes(field)) stepErrors[field] = message;
  }

  /* Zod v4 skips a schema-level refinement while any field is still invalid, so
     the whole-draft refinement above cannot see the "something else" rule on a
     half-completed draft. It is checked directly here, which is also what keeps
     the screen honest before the visitor reaches the review (found in the
     browser, 29 Dec 2026). The server still enforces it through the schema. */
  if (
    fields.includes("challengeDetail") &&
    draft.challenge === "something-else" &&
    draft.challengeDetail.trim() === ""
  ) {
    stepErrors.challengeDetail = "Tell us briefly what it is";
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
  return { success: false, errors, firstStep: firstErrorStep(errors) };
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
 * What the Server Action returns to the form. It deliberately carries no
 * submitted values and no server text: errors are our own fixed messages.
 */
export type EnquiryFormState =
  | { status: "idle" }
  | { status: "invalid"; errors: EnquiryFieldErrors; firstStep: number }
  | { status: "rate-limited" }
  | { status: "error" }
  | { status: "ok"; reference: string };

