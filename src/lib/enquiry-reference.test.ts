import { describe, expect, it } from "vitest";
import { createEnquiryReference, referenceAlphabet, referenceMonth } from "./enquiry-reference";

describe("createEnquiryReference", () => {
  it("formats as AGA-YYMM-XXXX", () => {
    const reference = createEnquiryReference(new Date("2026-12-17T10:00:00.000Z"), () => 0);
    expect(reference).toMatch(/^AGA-\d{4}-[A-Z0-9]{4}$/);
    expect(reference).toBe("AGA-2612-2222");
  });

  it("uses UTC at the month boundary", () => {
    expect(referenceMonth(new Date("2026-12-31T23:59:59.999Z"))).toBe("2612");
    expect(referenceMonth(new Date("2027-01-01T00:00:00.000Z"))).toBe("2701");
  });

  it("never emits an ambiguous character", () => {
    const forbidden = new Set(["0", "O", "1", "I"]);
    for (const character of referenceAlphabet) {
      expect(forbidden.has(character)).toBe(false);
    }
  });

  it("is deterministic when randomness is injected", () => {
    const now = new Date("2026-03-05T12:00:00.000Z");
    const sequence = [0, 0.1, 0.5, 0.999];
    const render = () => {
      let index = 0;
      return () => sequence[index++ % sequence.length];
    };

    expect(createEnquiryReference(now, render())).toBe(createEnquiryReference(now, render()));
  });

  it("maps the full range of random values into the alphabet", () => {
    const now = new Date("2026-06-01T00:00:00.000Z");
    const first = createEnquiryReference(now, () => 0);
    const last = createEnquiryReference(now, () => 0.999999999);
    expect(first.slice(-4)).toBe("2222");
    expect(last.slice(-4)).toBe("ZZZZ");
  });

  it("does not throw on an out-of-range random value", () => {
    const reference = createEnquiryReference(new Date("2026-06-01T00:00:00.000Z"), () => 4);
    expect(reference).toMatch(/^AGA-2606-[A-Z0-9]{4}$/);
  });
});
