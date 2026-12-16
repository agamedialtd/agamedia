import { describe, expect, it } from "vitest";
import { absoluteUrl, site } from "./site";

describe("absoluteUrl", () => {
  it("joins the site url and a rooted path", () => {
    expect(absoluteUrl("/work")).toBe(`${site.url}/work`);
  });

  it("adds the leading slash when the path omits it", () => {
    expect(absoluteUrl("work", "https://agamedia.com")).toBe("https://agamedia.com/work");
  });

  it("does not duplicate a slash when the base url ends with one", () => {
    expect(absoluteUrl("/work", "https://agamedia.com/")).toBe("https://agamedia.com/work");
  });

  it("trims multiple trailing slashes from the base", () => {
    expect(absoluteUrl("/work", "https://agamedia.com///")).toBe("https://agamedia.com/work");
  });

  it("defaults to the site root", () => {
    expect(absoluteUrl()).toBe(`${site.url}/`);
  });
});