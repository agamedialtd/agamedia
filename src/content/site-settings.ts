/**
 * Homepage switches (29 Dec 2026). The owner asked for the testimonial band and
 * the insights row to come off the homepage for now, with a switch in the
 * dashboard to bring them back whenever they want.
 *
 * The rows live in `site_setting` so the change survives a deploy, and the
 * defaults live here so a database that has never been touched still renders:
 * a setting is off unless someone has turned it on.
 */
export const homepageSectionSettingKeys = {
  testimonials: "home.testimonials",
  insights: "home.insights",
} as const;

export type HomepageSections = { testimonials: boolean; insights: boolean };

/** Both off, as requested: the page reads process → investment → FAQ → contact. */
export const defaultHomepageSections: HomepageSections = {
  testimonials: false,
  insights: false,
};

/** Only the literal string "true" turns a section on; anything else is off. */
export function parseHomepageSections(
  rows: ReadonlyArray<{ key: string; value: string }>,
): HomepageSections {
  const read = (key: string): boolean =>
    rows.find((row) => row.key === key)?.value === "true";

  return {
    testimonials: read(homepageSectionSettingKeys.testimonials),
    insights: read(homepageSectionSettingKeys.insights),
  };
}

export function homepageSectionValues(filled: HomepageSections) {
  return [
    {
      key: homepageSectionSettingKeys.testimonials,
      value: filled.testimonials ? "true" : "false",
    },
    {
      key: homepageSectionSettingKeys.insights,
      value: filled.insights ? "true" : "false",
    },
  ];
}
