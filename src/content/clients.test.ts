import { describe, expect, it } from "vitest";
import {
  deriveClientName,
  logoKey,
  pastClientNames,
  portfolioClients,
  resolveClients,
} from "./clients";

/** The five portfolio marks plus five past clients, as the folder holds them. */
const suppliedFiles = [
  ".gitkeep",
  "E18.svg",
  "foursquare.svg",
  "Goshbeth.svg",
  "Just-Fit-Couture.svg",
  "lush_hairs..svg",
  "Neema_ Farms .svg",
  "okoiya.svg",
  "rccg-rehoboth-centre.svg",
  "rite-dough.svg",
  "Verse-telecom.svg",
];

const reader = (files: string[]) => () => files;

describe("logoKey", () => {
  it("ignores case, spaces, underscores and repeated dots", () => {
    expect(logoKey("Verse-telecom.svg")).toBe("versetelecom");
    expect(logoKey("lush_hairs..svg")).toBe("lushhairs");
    expect(logoKey("Neema_ Farms .svg")).toBe("neemafarms");
    expect(logoKey("E18.svg")).toBe("e18");
  });

  it("matches a portfolio base name however the file is written", () => {
    expect(logoKey("Verse-telecom")).toBe(logoKey("verse telecom"));
    expect(logoKey("RCCG-Rehoboth-Centre.png")).toBe(logoKey("rccg-rehoboth-centre.svg"));
  });
});

describe("deriveClientName", () => {
  it("reads a name out of the file the client supplied", () => {
    expect(deriveClientName("Verse-telecom.svg")).toBe("Verse Telecom");
    expect(deriveClientName("Neema_ Farms .svg")).toBe("Neema Farms");
    expect(deriveClientName("lush_hairs..svg")).toBe("Lush Hairs");
    expect(deriveClientName("Just-Fit-Couture.svg")).toBe("Just Fit Couture");
  });

  it("keeps a short alphanumeric name as written", () => {
    expect(deriveClientName("E18.svg")).toBe("E18");
  });
});

describe("resolveClients", () => {
  const clients = resolveClients(reader(suppliedFiles));

  it("lists the five portfolio clients first, in project order", () => {
    expect(clients.slice(0, 5).map((client) => client.name)).toEqual([
      "Verse Telecom",
      "Okoiya",
      "Goshbeth Limited",
      "RCCG Rehoboth Centre",
      "Lush Hairs",
    ]);
    expect(clients.slice(0, 5).map((client) => client.projectSlug)).toEqual(
      portfolioClients.map((entry) => entry.projectSlug),
    );
  });

  it("names the NOC client after the company the work was made for", () => {
    const noc = clients[0];
    expect(noc.projectSlug).toBe("noc-voting-platform");
    expect(noc.name).toBe("Verse Telecom");
    expect(noc.logoPath).toBe("/brand/clients/Verse-telecom.svg");
  });

  it("serves the real filename, encoding the space the client's file had", () => {
    const neema = clients.find((client) => client.name === "Neema Farms");
    expect(neema?.logoPath).toBe("/brand/clients/Neema_%20Farms%20.svg");
  });

  it("adds a past client for every other mark, named and sorted", () => {
    const past = clients.filter((client) => client.projectSlug === null);
    expect(past.map((client) => client.name)).toEqual([
      "E18",
      "Foursquare",
      "Just Fit Couture",
      "Neema Farms",
      "Rite Dough",
    ]);
    for (const client of past) expect(client.logoPath).not.toBeNull();
  });

  it("never shows one client twice", () => {
    const keys = clients.map((client) => client.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("ignores dotfiles and anything that is not a logo", () => {
    const resolved = resolveClients(reader([".gitkeep", "notes.txt", "okoiya.svg"]));
    expect(resolved.map((client) => client.name)).toContain("Okoiya");
    expect(resolved.filter((client) => client.logoPath !== null)).toHaveLength(1);
  });

  it("prefers the vector file when two formats are supplied", () => {
    const resolved = resolveClients(reader(["okoiya.png", "okoiya.svg"]));
    expect(resolved.find((client) => client.key === "okoiya")?.logoPath).toBe(
      "/brand/clients/okoiya.svg",
    );
  });

  it("falls back to names in type when the folder is missing", () => {
    const resolved = resolveClients(() => {
      throw new Error("ENOENT");
    });
    expect(resolved).toHaveLength(portfolioClients.length);
    for (const client of resolved) expect(client.logoPath).toBeNull();
  });

  it("lets an abbreviated filename be renamed without touching the file", () => {
    expect(pastClientNames.foursquare).toBe("Foursquare");
    const resolved = resolveClients(reader(["foursquare.svg"]));
    expect(resolved.find((client) => client.key === "foursquare")?.name).toBe("Foursquare");
  });
});
