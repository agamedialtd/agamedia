import { describe, expect, it } from "vitest";
import { enquiryAnswerRows, enquiryColumns, enquiryNotification } from "./enquiry-answers";
import { emptyEnquiryDraft, enquirySchema, type EnquiryDraft } from "./enquiry-schema";

function parsed(overrides: Partial<EnquiryDraft> = {}) {
  const draft: EnquiryDraft = {
    ...emptyEnquiryDraft(),
    name: "Amina Bello",
    email: "Amina@Example.test",
    businessName: "Bello Interiors",
    challenge: "Enquiries arrive by WhatsApp and are lost.",
    goal: "One place for enquiries and quotes.",
    timeline: "Within 3–6 months",
    engagement: "Ongoing requirement",
    budget: "To be discussed",
    businessDescription: "Interior fit-out for offices.",
    targetCustomer: "Facilities managers",
    howFound: "Referrals",
    averageSale: "Mid five figures",
    currentWebsite: "bellotest.example",
    socialPlatforms: "Instagram, LinkedIn",
    needs: ["website", "automation"],
    websitePurpose: "Show work and take enquiries.",
    websiteReferences: "Three competitor sites",
    manualProcess: "Quotes are written by hand in Word.",
    toolsUsed: "WhatsApp, Excel",
    desiredWorkflow: "A form that creates a quote draft.",
    /* Given while another branch was active, then deselected: must not persist. */
    marketingGoal: "Grow reach",
    success: "No enquiry is lost.",
    anythingElse: "Prefers a call on Tuesdays.",
    ...overrides,
  };
  const result = enquirySchema.safeParse(draft);
  if (!result.success) throw new Error(result.error.message);
  return result.data;
}

describe("enquiryColumns", () => {
  it("maps the scalars and keeps the first need as the primary type", () => {
    const data = parsed();
    expect(enquiryColumns(data)).toEqual({
      name: "Amina Bello",
      email: "Amina@Example.test",
      whatsapp: null,
      businessName: "Bello Interiors",
      businessLocation: null,
      industry: null,
      enquiryType: "website",
      budget: "To be discussed",
      timeline: "Within 3–6 months",
      mainChallenge: "Enquiries arrive by WhatsApp and are lost.",
      desiredOutcome: "One place for enquiries and quotes.",
    });
  });

  it("uses null for every unanswered optional column", () => {
    const data = parsed({ budget: "", whatsapp: "" });
    expect(enquiryColumns(data).budget).toBeNull();
    expect(enquiryColumns(data).whatsapp).toBeNull();
  });
});

describe("enquiryAnswerRows", () => {
  it("stores supplementary answers, the needs list and the engagement", () => {
    const rows = enquiryAnswerRows(parsed());
    const keys = rows.map((row) => row.questionKey);

    expect(keys).toContain("businessDescription");
    expect(keys).toContain("targetCustomer");
    expect(keys).toContain("howFound");
    expect(keys).toContain("averageSale");
    expect(keys).toContain("currentWebsite");
    expect(keys).toContain("socialPlatforms");
    expect(keys).toContain("websitePurpose");
    expect(keys).toContain("manualProcess");
    expect(keys).toContain("success");
    expect(keys).toContain("engagement");
    expect(keys).toContain("anythingElse");
  });

  it("does not store a conditional answer from a deselected need", () => {
    const rows = enquiryAnswerRows(parsed());
    expect(rows.map((row) => row.questionKey)).not.toContain("marketingGoal");
  });

  it("stores the full need list as JSON and the engagement as a choice", () => {
    const rows = enquiryAnswerRows(parsed());
    const needs = rows.find((row) => row.questionKey === "needs");
    const engagement = rows.find((row) => row.questionKey === "engagement");

    expect(needs).toEqual({
      questionKey: "needs",
      answer: JSON.stringify(["website", "automation"]),
      answerType: "multi_choice",
    });
    expect(engagement?.answerType).toBe("choice");
  });

  it("omits empty optional answers rather than storing blanks", () => {
    const rows = enquiryAnswerRows(parsed({ success: "", anythingElse: "" }));
    const keys = rows.map((row) => row.questionKey);
    expect(keys).not.toContain("success");
    expect(keys).not.toContain("anythingElse");
  });
});

describe("enquiryNotification", () => {
  it("carries the reference and business name, not contact details", () => {
    expect(enquiryNotification("AGA-2612-7K3Q", "Bello Interiors")).toEqual({
      kind: "enquiry",
      title: "New enquiry AGA-2612-7K3Q",
      body: "Bello Interiors",
    });
  });
});
