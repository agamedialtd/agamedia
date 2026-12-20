import { describe, expect, it } from "vitest";
import {
  activeStatuses,
  enquiryStatuses,
  isClosedStatus,
  isEnquiryStatus,
  statusDescriptions,
  statusLabels,
  statusTone,
} from "./enquiry-pipeline";

describe("enquiry pipeline", () => {
  it("has the eight states from blueprint 7.2, in order", () => {
    expect(enquiryStatuses).toEqual([
      "new",
      "reviewing",
      "qualified",
      "discovery_scheduled",
      "proposal_sent",
      "won",
      "lost",
      "archived",
    ]);
  });

  it("labels and describes every state", () => {
    for (const status of enquiryStatuses) {
      expect(statusLabels[status].length).toBeGreaterThan(0);
      expect(statusDescriptions[status].length).toBeGreaterThan(0);
    }
  });

  it("accepts only the eight stored values", () => {
    expect(isEnquiryStatus("qualified")).toBe(true);
    expect(isEnquiryStatus("Qualified")).toBe(false);
    expect(isEnquiryStatus("closed")).toBe(false);
    expect(isEnquiryStatus("")).toBe(false);
  });

  it("treats won, lost and archived as closed", () => {
    expect(enquiryStatuses.filter(isClosedStatus)).toEqual(["won", "lost", "archived"]);
    expect(activeStatuses).toEqual([
      "new",
      "reviewing",
      "qualified",
      "discovery_scheduled",
      "proposal_sent",
    ]);
  });

  it("uses the accent only for states that need attention", () => {
    expect(statusTone("new")).toBe("signal");
    expect(statusTone("reviewing")).toBe("signal");
    expect(statusTone("qualified")).toBe("signal");
    expect(statusTone("discovery_scheduled")).toBe("neutral");
    expect(statusTone("won")).toBe("neutral");
    expect(statusTone("archived")).toBe("neutral");
  });
});
