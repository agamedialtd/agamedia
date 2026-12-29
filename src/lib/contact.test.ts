import { describe, expect, it } from "vitest";
import { contact, mailtoHref, telHref, whatsappHref } from "./contact";

describe("contact links", () => {
  it("uses the published email address", () => {
    expect(contact.email).toBe("agamediaservices@gmail.com");
    expect(mailtoHref()).toBe(
      `mailto:agamediaservices@gmail.com?subject=${encodeURIComponent("Project enquiry for AGA Media")}`,
    );
  });

  it("encodes a custom subject rather than pasting it raw", () => {
    expect(mailtoHref("Website rework & quote")).toContain("subject=Website%20rework%20%26%20quote");
  });

  it("dials the national number exactly as published", () => {
    expect(telHref()).toBe("tel:07026045078");
  });

  it("opens WhatsApp with the international number and the prefilled line", () => {
    const href = whatsappHref();
    expect(href.startsWith("https://wa.me/2347026045078?text=")).toBe(true);
    expect(decodeURIComponent(href.split("text=")[1])).toBe(
      "Hello AGA Media, I'd like to discuss a project with your team.",
    );
  });

  it("keeps whitespace out of the shared URLs", () => {
    for (const href of [mailtoHref(), whatsappHref()]) {
      expect(href).not.toMatch(/\s/);
      expect(href.startsWith("http") || href.startsWith("mailto:")).toBe(true);
    }
  });
});
