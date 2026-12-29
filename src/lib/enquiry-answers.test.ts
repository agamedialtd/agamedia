import { describe, expect, it } from "vitest";
import { enquiryAnswerRows, enquiryColumns, enquiryNotification } from "./enquiry-answers";
import { emptyEnquiryDraft, enquirySchema, type EnquiryDraft } from "./enquiry-schema";

function parsed(overrides: Partial<EnquiryDraft> = {}) {
  const draft: EnquiryDraft = {
    ...emptyEnquiryDraft(),
    situation: "starting-business",
    needs: ["website", "automation"],
    businessName: "Bello Interiors",
    industry: "Property, construction and interiors",
    currentWebsite: "bellotest.example",
    challenge: "something-else",
    challengeDetail: "Two businesses sharing one website.",
    timeline: "Within 1–3 months",
    budget: "Not sure yet",
    name: "Amina Bello",
    email: "Amina@Example.test",
    whatsapp: "07026045078",
    anythingElse: "Prefers a call on Tuesdays.",
    ...overrides,
  };
  const result = enquirySchema.safeParse(draft);
  if (!result.success) throw new Error(result.error.message);
  return result.data;
}

describe("enquiryColumns", () => {
  it("maps the scalars and keeps the first need as the primary type", () => {
    expect(enquiryColumns(parsed())).toEqual({
      name: "Amina Bello",
      email: "Amina@Example.test",
      whatsapp: "07026045078",
      businessName: "Bello Interiors",
      businessLocation: null,
      industry: "Property, construction and interiors",
      enquiryType: "website",
      budget: "Not sure yet",
      timeline: "Within 1–3 months",
      mainChallenge: "Something else",
      desiredOutcome: null,
    });
  });

  it("uses null for every unanswered optional column", () => {
    const data = parsed({ budget: "", whatsapp: "", industry: "" });
    expect(enquiryColumns(data).budget).toBeNull();
    expect(enquiryColumns(data).whatsapp).toBeNull();
    expect(enquiryColumns(data).industry).toBeNull();
  });
});

describe("enquiryAnswerRows", () => {
  it("stores the situation as a readable choice, not an internal id", () => {
    const row = enquiryAnswerRows(parsed()).find((entry) => entry.questionKey === "situation");
    expect(row).toEqual({
      questionKey: "situation",
      answer: "I'm starting a business",
      answerType: "choice",
    });
  });

  it("stores the full need list as JSON so the dashboard can label it", () => {
    const needs = enquiryAnswerRows(parsed()).find((entry) => entry.questionKey === "needs");
    expect(needs).toEqual({
      questionKey: "needs",
      answer: JSON.stringify(["website", "automation"]),
      answerType: "multi_choice",
    });
  });

  it("stores the optional answers that were given", () => {
    const keys = enquiryAnswerRows(parsed()).map((row) => row.questionKey);
    expect(keys).toContain("currentWebsite");
    expect(keys).toContain("challengeDetail");
    expect(keys).toContain("anythingElse");
  });

  it("omits empty optional answers rather than storing blanks", () => {
    const rows = enquiryAnswerRows(
      parsed({ currentWebsite: "", challengeDetail: "", anythingElse: "", challenge: "more-sales" }),
    );
    const keys = rows.map((row) => row.questionKey);
    expect(keys).not.toContain("currentWebsite");
    expect(keys).not.toContain("challengeDetail");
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
