import { isBranchFieldVisible, type EnquirySubmission } from "./enquiry-schema";

/**
 * Question labels live here rather than in the database: `enquiry_answer`
 * stores a stable question key, so copy can change without a migration and a
 * renamed question cannot orphan a stored answer.
 */
export const answerLabels: Record<string, string> = {
  businessDescription: "What the business does",
  targetCustomer: "Target customer",
  howFound: "How customers find the business",
  averageSale: "Average sale or contract value",
  currentWebsite: "Current website",
  socialPlatforms: "Active social platforms",
  needs: "Areas of need",
  websitePurpose: "What the website needs to do",
  websiteReferences: "Reference websites",
  productUsers: "Intended users",
  productPurpose: "Main purpose",
  existingSystems: "Existing systems",
  manualProcess: "Current manual process",
  toolsUsed: "Tools currently used",
  desiredWorkflow: "Desired workflow",
  marketingChannels: "Channels used",
  marketingGoal: "Marketing objectives",
  otherNeed: "Something else",
  success: "Definition of success",
  engagement: "One-time or ongoing",
  anythingElse: "Anything else",
};

export type EnquiryAnswerRow = {
  questionKey: string;
  answer: string;
  answerType: "text" | "choice" | "multi_choice";
};

/** The scalar columns on `enquiry`; the rest become answer rows. */
export function enquiryColumns(data: EnquirySubmission) {
  return {
    name: data.name,
    email: data.email,
    whatsapp: data.whatsapp ?? null,
    businessName: data.businessName,
    businessLocation: data.businessLocation ?? null,
    industry: data.industry ?? null,
    /* The first selected need is the primary service filter; the full list is
       kept as a multi-choice answer. */
    enquiryType: data.needs[0] ?? null,
    budget: data.budget ?? null,
    timeline: data.timeline,
    mainChallenge: data.challenge,
    desiredOutcome: data.goal,
  };
}

const simpleAnswers: Array<{ key: string; value: (data: EnquirySubmission) => string | undefined }> = [
  { key: "businessDescription", value: (data) => data.businessDescription },
  { key: "targetCustomer", value: (data) => data.targetCustomer },
  { key: "howFound", value: (data) => data.howFound },
  { key: "averageSale", value: (data) => data.averageSale },
  { key: "currentWebsite", value: (data) => data.currentWebsite },
  { key: "socialPlatforms", value: (data) => data.socialPlatforms },
];

const branchAnswerKeys = [
  "websitePurpose",
  "websiteReferences",
  "productUsers",
  "productPurpose",
  "existingSystems",
  "manualProcess",
  "toolsUsed",
  "desiredWorkflow",
  "marketingChannels",
  "marketingGoal",
  "otherNeed",
] as const;

/**
 * Everything not already a column, including conditional answers. A field is
 * stored only while its branch is active: a value typed before the visitor
 * deselected that need must not follow them into the record.
 */
export function enquiryAnswerRows(data: EnquirySubmission): EnquiryAnswerRow[] {
  const rows: EnquiryAnswerRow[] = [];

  for (const { key, value } of simpleAnswers) {
    const answer = value(data);
    if (answer) rows.push({ questionKey: key, answer, answerType: "text" });
  }

  rows.push({
    questionKey: "needs",
    answer: JSON.stringify(data.needs),
    answerType: "multi_choice",
  });

  for (const key of branchAnswerKeys) {
    if (!isBranchFieldVisible(key, data.needs)) continue;
    const answer = data[key];
    if (answer) rows.push({ questionKey: key, answer, answerType: "text" });
  }

  if (data.success) rows.push({ questionKey: "success", answer: data.success, answerType: "text" });

  rows.push({ questionKey: "engagement", answer: data.engagement, answerType: "choice" });

  if (data.anythingElse) {
    rows.push({ questionKey: "anythingElse", answer: data.anythingElse, answerType: "text" });
  }

  return rows;
}

/** D10: until email exists, the notification is a row the dashboard can badge. */
export function enquiryNotification(reference: string, businessName: string) {
  return {
    kind: "enquiry",
    title: `New enquiry ${reference}`,
    body: businessName,
  };
}
