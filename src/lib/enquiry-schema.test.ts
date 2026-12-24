import { describe, expect, it } from "vitest";
import {
  emptyEnquiryDraft,
  enquirySchema,
  firstErrorStep,
  industryValues,
  validateEnquiry,
  validateEnquiryStep,
  type EnquiryDraft,
} from "./enquiry-schema";

function draft(overrides: Partial<EnquiryDraft> = {}): EnquiryDraft {
  return {
    ...emptyEnquiryDraft(),
    name: "Amina Bello",
    email: "amina@example.test",
    businessName: "Bello Interiors",
    challenge: "Enquiries arrive by WhatsApp and are lost.",
    goal: "One place for enquiries and quotes.",
    timeline: "Within 1–3 months",
    engagement: "One-time project",
    needs: ["brand"],
    ...overrides,
  };
}

describe("enquirySchema", () => {
  it("accepts the sectors offered in the dropdown and the empty answer", () => {
    for (const industry of industryValues) {
      const result = enquirySchema.safeParse(draft({ industry }));
      expect(result.success, industry).toBe(true);
    }
    expect(enquirySchema.safeParse(draft({ industry: "" })).success).toBe(true);
  });

  it("refuses a sector that is not in the list, so the server never trusts the client", () => {
    const result = enquirySchema.safeParse(draft({ industry: "Something invented" }));
    expect(result.success).toBe(false);
  });
  it("accepts the smallest valid enquiry without budget or branch answers", () => {
    const result = enquirySchema.safeParse(draft());
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.budget).toBeUndefined();
      expect(result.data.whatsapp).toBeUndefined();
      expect(result.data.needs).toEqual(["brand"]);
    }
  });

  it("treats an empty optional field as absent, not as an empty string", () => {
    const result = enquirySchema.safeParse(draft({ budget: "   ", whatsapp: "" }));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.budget).toBeUndefined();
      expect(result.data.whatsapp).toBeUndefined();
    }
  });

  it("rejects a missing name with a specific message", () => {
    const result = enquirySchema.safeParse(draft({ name: "" }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Enter your full name");
      expect(result.error.issues[0]?.path).toEqual(["name"]);
    }
  });

  it("rejects an invalid email address", () => {
    const result = enquirySchema.safeParse(draft({ email: "not-an-email" }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Enter a valid email address");
      expect(result.error.issues[0]?.path).toEqual(["email"]);
    }
  });

  it("requires at least one need", () => {
    const result = enquirySchema.safeParse(draft({ needs: [] }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toContain("needs");
    }
  });

  it("accepts any budget, including none (acceptance: never blocks submission)", () => {
    for (const budget of ["", "About 2 million naira", "Not sure yet"]) {
      expect(enquirySchema.safeParse(draft({ budget })).success).toBe(true);
    }
  });

  it("requires a website purpose only when a website is selected", () => {
    const withoutPurpose = enquirySchema.safeParse(draft({ needs: ["website"] }));
    expect(withoutPurpose.success).toBe(false);
    if (!withoutPurpose.success) {
      expect(withoutPurpose.error.issues[0]?.path).toEqual(["websitePurpose"]);
    }

    const withPurpose = enquirySchema.safeParse(
      draft({ needs: ["website"], websitePurpose: "Show the service and take bookings." }),
    );
    expect(withPurpose.success).toBe(true);
  });

  it("requires the product questions for a web application", () => {
    const result = enquirySchema.safeParse(draft({ needs: ["web-app"] }));
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0]);
      expect(fields).toContain("productUsers");
      expect(fields).toContain("productPurpose");
    }
  });

  it("requires a current process for automation", () => {
    const result = enquirySchema.safeParse(draft({ needs: ["automation"] }));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toContain("manualProcess");
    }
  });

  it("requires channels for search or marketing work", () => {
    for (const need of ["seo", "marketing"] as const) {
      const result = enquirySchema.safeParse(draft({ needs: [need] }));
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.map((issue) => issue.path[0])).toContain("marketingChannels");
      }
    }
  });

  it("requires a description for something else and nothing for not sure", () => {
    const other = enquirySchema.safeParse(draft({ needs: ["something-else"] }));
    expect(other.success).toBe(false);

    const unsure = enquirySchema.safeParse(draft({ needs: ["not-sure"] }));
    expect(unsure.success).toBe(true);
  });
});

describe("validateEnquiryStep", () => {
  it("reports only the current step's errors", () => {
    const errors = validateEnquiryStep(0, draft({ name: "", email: "" }));
    expect(Object.keys(errors).sort()).toEqual(["email", "name"]);
  });

  it("does not block a valid step because a later step is empty", () => {
    const contact = draft({ businessName: "", challenge: "", goal: "" });
    expect(validateEnquiryStep(0, contact)).toEqual({});
  });

  it("validates the branch fields on the need step", () => {
    const errors = validateEnquiryStep(3, draft({ needs: ["website"] }));
    expect(errors.websitePurpose).toBe("Describe what the website needs to do");
  });
});

describe("validateEnquiry", () => {
  it("returns the earliest step that needs attention", () => {
    const result = validateEnquiry({ ...draft({ email: "" }), businessName: "", goal: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.firstStep).toBe(0);
      expect(firstErrorStep(result.errors)).toBe(0);
    }
  });

  it("returns parsed data for a valid payload", () => {
    const result = validateEnquiry(draft());
    expect(result.success).toBe(true);
  });

  it("returns our own messages for a forged empty payload", () => {
    const result = validateEnquiry({});
    expect(result.success).toBe(false);
    if (!result.success) {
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
