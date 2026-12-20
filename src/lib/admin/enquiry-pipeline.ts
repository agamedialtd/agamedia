/**
 * The eight-state enquiry pipeline (blueprint 7.2). This module is pure so the
 * order, the labels and the closed/open split are unit-tested rather than
 * asserted in prose. The database enum in `src/db/schema.ts` must stay in step;
 * `enquiry-pipeline.test.ts` checks that every value here is a valid status.
 */
export const enquiryStatuses = [
  "new",
  "reviewing",
  "qualified",
  "discovery_scheduled",
  "proposal_sent",
  "won",
  "lost",
  "archived",
] as const;

export type EnquiryStatus = (typeof enquiryStatuses)[number];

export const statusLabels: Record<EnquiryStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  qualified: "Qualified",
  discovery_scheduled: "Discovery scheduled",
  proposal_sent: "Proposal sent",
  won: "Won",
  lost: "Lost",
  archived: "Archived",
};

/** A short sentence per state, used on the detail screen. */
export const statusDescriptions: Record<EnquiryStatus, string> = {
  new: "Received, not read yet.",
  reviewing: "Being read and assessed.",
  qualified: "A real fit for the studio.",
  discovery_scheduled: "A discovery call is booked.",
  proposal_sent: "A proposal is with the client.",
  won: "Became a project.",
  lost: "Did not proceed.",
  archived: "Removed from the working list.",
};

const statusSet = new Set<string>(enquiryStatuses);

export function isEnquiryStatus(value: string): value is EnquiryStatus {
  return statusSet.has(value);
}

/** States that still need attention; the dashboard counts these separately. */
export const activeStatuses: EnquiryStatus[] = enquiryStatuses.filter(
  (status) => status !== "won" && status !== "lost" && status !== "archived",
);

export function isClosedStatus(status: EnquiryStatus): boolean {
  return status === "won" || status === "lost" || status === "archived";
}

/**
 * Colour is never the only signal (DESIGN_DIRECTION 10), so this only picks a
 * tag tone; the label always carries the state.
 */
export function statusTone(status: EnquiryStatus): "signal" | "neutral" {
  return status === "new" || status === "reviewing" || status === "qualified"
    ? "signal"
    : "neutral";
}
