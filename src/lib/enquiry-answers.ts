import { challengeLabel, situationOptions, type EnquirySubmission } from "./enquiry-schema";

/**
 * Question labels live here rather than in the database: `enquiry_answer`
 * stores a stable question key, so copy can change without a migration and a
 * renamed question cannot orphan a stored answer.
 *
 * A choice is stored as its label, so the dashboard reads the answer the
 * visitor chose rather than an internal id. `needs` stays a JSON array of
 * stable values and is labelled by the dashboard from `needOptions`.
 */
export const answerLabels: Record<string, string> = {
  situation: "What they are",
  needs: "What they need",
  currentWebsite: "Current website",
  challengeDetail: "The challenge, in their words",
  anythingElse: "Anything else",
};

export type EnquiryAnswerRow = {
  questionKey: string;
  answer: string;
  answerType: "text" | "choice" | "multi_choice";
};

export function situationLabel(value: string): string {
  return situationOptions.find((option) => option.value === value)?.label ?? value;
}

/** The scalar columns on `enquiry`; everything else becomes an answer row. */
export function enquiryColumns(data: EnquirySubmission) {
  return {
    name: data.name,
    email: data.email,
    whatsapp: data.whatsapp ?? null,
    businessName: data.businessName,
    businessLocation: null,
    industry: data.industry ?? null,
    /* The first selected need is the primary service filter; the full list is
       kept as a multi-choice answer. */
    enquiryType: data.needs[0] ?? null,
    budget: data.budget ?? null,
    timeline: data.timeline,
    mainChallenge: challengeLabel(data.challenge),
    desiredOutcome: null,
  };
}

/**
 * Everything not already a column. Empty optional answers are omitted rather
 * than stored as blanks, so the dashboard shows only what was actually said.
 */
export function enquiryAnswerRows(data: EnquirySubmission): EnquiryAnswerRow[] {
  const rows: EnquiryAnswerRow[] = [
    {
      questionKey: "situation",
      answer: situationLabel(data.situation),
      answerType: "choice",
    },
    {
      questionKey: "needs",
      answer: JSON.stringify(data.needs),
      answerType: "multi_choice",
    },
  ];

  if (data.currentWebsite) {
    rows.push({ questionKey: "currentWebsite", answer: data.currentWebsite, answerType: "text" });
  }

  if (data.challengeDetail) {
    rows.push({
      questionKey: "challengeDetail",
      answer: data.challengeDetail,
      answerType: "text",
    });
  }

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
