import { describe, expect, it } from "vitest";
import {
  defaultHomepageSections,
  homepageSectionSettingKeys,
  homepageSectionValues,
  parseHomepageSections,
} from "./site-settings";

describe("homepage sections", () => {
  it("are both off until someone turns them on", () => {
    expect(parseHomepageSections([])).toEqual({ testimonials: false, insights: false });
    expect(defaultHomepageSections).toEqual({ testimonials: false, insights: false });
  });

  it("reads the stored rows", () => {
    expect(
      parseHomepageSections([
        { key: homepageSectionSettingKeys.testimonials, value: "true" },
        { key: homepageSectionSettingKeys.insights, value: "false" },
      ]),
    ).toEqual({ testimonials: true, insights: false });
  });

  it("treats anything that is not exactly true as off", () => {
    for (const value of ["TRUE", "1", "yes", "", " true"]) {
      expect(
        parseHomepageSections([{ key: homepageSectionSettingKeys.insights, value }]).insights,
      ).toBe(false);
    }
  });

  it("ignores settings that belong to something else", () => {
    expect(parseHomepageSections([{ key: "other.thing", value: "true" }])).toEqual(
      defaultHomepageSections,
    );
  });

  it("writes both keys every time, so clearing a switch is stored too", () => {
    expect(homepageSectionValues({ testimonials: true, insights: false })).toEqual([
      { key: "home.testimonials", value: "true" },
      { key: "home.insights", value: "false" },
    ]);
  });
});
