import { describe, expect, it } from "vitest";
import {
  challengeValues,
  emptyEnquiryDraft,
  enquiryFieldSteps,
  enquirySchema,
  enquirySteps,
  firstErrorStep,
  industryValues,
  needChoices,
  reviewStepIndex,
  situationValues,
  timelineValues,
  validateEnquiry,
  validateEnquiryStep,
  type EnquiryDraft,
} from "./enquiry-schema";

/** The smallest enquiry a person can actually send. */
function draft(overrides: Partial<EnquiryDraft> = {}): EnquiryDraft {
  return {
    ...emptyEnquiryDraft(),
    situation: "existing-business",
    needs: ["website"],
    businessName: "Bello Interiors",
    challenge: "more-customers",
    timeline: "Within a month",
    name: "Amina Bello",
    email: "amina@example.test",
    ...overrides,
  };
}

describe("the question sequence", () => {
  it("is eight screens followed by a review", () => {
    expect(enquirySteps.map((step) => step.id)).toEqual([
      "situation",
      "need",
      "business",
      "challenge",
      "timeline",
      "budget",
      "contact",
      "extra",
    ]);
    expect(reviewStepIndex).toBe(8);
  });

  it("maps every validated field to a real step", () => {
    for (const index of Object.values(enquiryFieldSteps)) {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(reviewStepIndex);
    }
  });

  it("offers six needs and every offered value is accepted", () => {
    expect(needChoices).toHaveLength(6);
    for (const choice of needChoices) {
      expect(enquirySchema.safeParse(draft({ needs: [choice.value] })).success).toBe(true);
    }
  });
});

describe("enquirySchema", () => {
  it("accepts the smallest valid enquiry without a budget or a website", () => {
    const result = enquirySchema.safeParse(draft());
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.budget).toBeUndefined();
      expect(result.data.currentWebsite).toBeUndefined();
      expect(result.data.whatsapp).toBeUndefined();
    }
  });

  it("treats an empty optional field as absent, not as an empty string", () => {
    const result = enquirySchema.safeParse(draft({ budget: "   ", whatsapp: "", industry: "" }));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.budget).toBeUndefined();
      expect(result.data.industry).toBeUndefined();
    }
  });

  it("requires a situation and only accepts the four offered", () => {
    for (const situation of situationValues) {
      expect(enquirySchema.safeParse(draft({ situation })).success, situation).toBe(true);
    }
    const missing = enquirySchema.safeParse(draft({ situation: "" }));
    expect(missing.success).toBe(false);
    if (!missing.success) {
      expect(missing.error.issues[0]?.message).toBe("Choose one answer");
      expect(missing.error.issues[0]?.path).toEqual(["situation"]);
    }
    expect(enquirySchema.safeParse(draft({ situation: "invented" })).success).toBe(false);
  });

  it("requires at least one need", () => {
    const result = enquirySchema.safeParse(draft({ needs: [] }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toContain("needs");
    }
  });

  it("accepts the sectors offered and refuses an invented one", () => {
    for (const industry of industryValues) {
      expect(enquirySchema.safeParse(draft({ industry })).success, industry).toBe(true);
    }
    expect(enquirySchema.safeParse(draft({ industry: "Something invented" })).success).toBe(false);
  });

  it("requires a challenge from the list, and a detail only for something else", () => {
    for (const challenge of challengeValues.filter((value) => value !== "something-else")) {
      expect(enquirySchema.safeParse(draft({ challenge })).success, challenge).toBe(true);
    }

    const other = enquirySchema.safeParse(draft({ challenge: "something-else" }));
    expect(other.success).toBe(false);
    if (!other.success) {
      expect(other.error.issues[0]?.path).toEqual(["challengeDetail"]);
      expect(other.error.issues[0]?.message).toBe("Tell us briefly what it is");
    }

    expect(
      enquirySchema.safeParse(
        draft({ challenge: "something-else", challengeDetail: "Two businesses, one website." }),
      ).success,
    ).toBe(true);
  });

  it("accepts the four timelines and nothing else", () => {
    for (const timeline of timelineValues) {
      expect(enquirySchema.safeParse(draft({ timeline })).success, timeline).toBe(true);
    }
    expect(enquirySchema.safeParse(draft({ timeline: "Someday" })).success).toBe(false);
  });

  it("never blocks a submission on the budget", () => {
    for (const budget of ["", "About 2 million naira", "Not sure yet"]) {
      expect(enquirySchema.safeParse(draft({ budget })).success).toBe(true);
    }
  });

  it("rejects a name or an email that is not usable", () => {
    const noName = enquirySchema.safeParse(draft({ name: "" }));
    expect(noName.success).toBe(false);
    if (!noName.success) expect(noName.error.issues[0]?.message).toBe("Enter your full name");

    const badEmail = enquirySchema.safeParse(draft({ email: "not-an-email" }));
    expect(badEmail.success).toBe(false);
    if (!badEmail.success) {
      expect(badEmail.error.issues[0]?.message).toBe("Enter a valid email address");
    }
  });
});

describe("validateEnquiryStep", () => {
  it("reports only the current screen's errors", () => {
    expect(Object.keys(validateEnquiryStep(0, draft({ situation: "", name: "" })))).toEqual([
      "situation",
    ]);
    expect(Object.keys(validateEnquiryStep(6, draft({ name: "", email: "" }))).sort()).toEqual([
      "email",
      "name",
    ]);
  });

  it("does not block a valid screen because a later one is empty", () => {
    const early = draft({ businessName: "", challenge: "", timeline: "" });
    expect(validateEnquiryStep(0, early)).toEqual({});
  });

  it("blocks “something else” on its own screen, before the draft is complete", () => {
    const early = draft({ challenge: "something-else", challengeDetail: "", timeline: "" });
    expect(validateEnquiryStep(3, early)).toEqual({
      challengeDetail: "Tell us briefly what it is",
    });
    expect(
      validateEnquiryStep(3, draft({ challenge: "something-else", challengeDetail: "Advice." })),
    ).toEqual({});
  });
});

describe("validateEnquiry", () => {
  it("returns the earliest screen that needs attention", () => {
    const result = validateEnquiry({ ...draft({ situation: "" }), name: "", businessName: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.firstStep).toBe(0);
      expect(firstErrorStep(result.errors)).toBe(0);
    }
  });

  it("returns parsed data for a valid payload", () => {
    expect(validateEnquiry(draft()).success).toBe(true);
  });

  it("returns our own messages for a forged empty payload", () => {
    const result = validateEnquiry({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors.situation).toBe("Choose one answer");
      expect(result.errors.name).toBe("Enter your full name");
      expect(result.errors.email).toBe("Enter a valid email address");
      expect(result.errors.timeline).toBe("Choose a timeline");
      expect(result.errors.needs).toBe("Choose at least one option");
      expect(Object.values(result.errors).join(" ")).not.toContain("Invalid input");
    }
  });

  it("rejects a non-object payload without throwing", () => {
    expect(validateEnquiry(null).success).toBe(false);
    expect(validateEnquiry("payload").success).toBe(false);
  });
});
