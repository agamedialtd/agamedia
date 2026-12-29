import { readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * The client strip's data (revised 29 Dec 2026).
 *
 * Two things changed after the first pass:
 *
 * 1. The NOC Voting Platform was built for **Verse Telecom**, and their mark is
 *    the file supplied, so the marquee names the client rather than the project.
 *    The project slug is kept so a mark can always be traced back to its case
 *    study.
 * 2. Logos arrive with whatever capitalisation and spacing the client's own file
 *    has (`Verse-telecom.svg`, `Neema_ Farms .svg`, `lush_hairs..svg`). Matching
 *    is therefore done on a normalised key — lower case, letters and digits only
 *    — so the exact filename never has to be rewritten, and the real filename is
 *    used in the URL so a case-sensitive host still serves it.
 *
 * A logo is never drawn, traced or guessed. Any mark in the folder that is not
 * one of the five portfolio clients is shown as a past client, named from the
 * supplied filename (or from `pastClientNames` when the filename is abbreviated).
 * Remove a company from `pastClientNames` or delete the file and it disappears.
 */
export const clientLogosDirectory = "public/brand/clients";
export const logoExtensions = ["svg", "png", "webp"] as const;

export type Client = {
  /** Normalised file key: stable React key and override key. */
  key: string;
  name: string;
  /** Public URL of the supplied logo, or null when no file exists. */
  logoPath: string | null;
  /** The case study this client's work appears as, when there is one. */
  projectSlug: string | null;
};

type PortfolioClient = {
  projectSlug: string;
  /** File base name as supplied; matched on its normalised form. */
  logoBase: string;
  /** The client's name as it may be published. */
  name: string;
};

export const portfolioClients: PortfolioClient[] = [
  { projectSlug: "noc-voting-platform", logoBase: "verse-telecom", name: "Verse Telecom" },
  { projectSlug: "okoiya", logoBase: "okoiya", name: "Okoiya" },
  { projectSlug: "goshbeth", logoBase: "goshbeth", name: "Goshbeth Limited" },
  {
    projectSlug: "rccg-rehoboth-centre",
    logoBase: "rccg-rehoboth-centre",
    name: "RCCG Rehoboth Centre",
  },
  { projectSlug: "lush-hairs", logoBase: "lush-hairs", name: "Lush Hairs" },
];

/**
 * Display names for past clients whose filename is abbreviated or in one word.
 * A client with no entry here is named from its own filename.
 */
export const pastClientNames: Record<string, string> = {
  e18: "E18",
  foursquare: "Foursquare",
  justfitcouture: "Just Fit Couture",
  neemafarms: "Neema Farms",
  ritedough: "Rite Dough",
};

/** `lush_hairs..svg` → `lushhairs`, `Neema_ Farms .svg` → `neemafarms`. */
export function logoKey(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** `Verse-telecom.svg` → “Verse Telecom”, `E18.svg` → “E18”. */
export function deriveClientName(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")
    .split(/[\s_\-.]+/)
    .filter(Boolean)
    .map((word) => (/^[A-Z0-9]+$/.test(word) ? word : word[0].toUpperCase() + word.slice(1)))
    .join(" ");
}

export type DirectoryReader = (absoluteDirectory: string) => string[];

function extensionOf(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}

function publicPath(filename: string): string {
  return `/brand/clients/${encodeURIComponent(filename)}`;
}

/**
 * Reading the directory is injected so the rule is testable without a disk and
 * the page never depends on the order a filesystem happens to return. A missing
 * folder, or a folder holding no usable file, yields the five names in type.
 */
export function resolveClients(
  readDirectory: DirectoryReader = (directory) => readdirSync(directory),
  root: string = process.cwd(),
): Client[] {
  let files: string[] = [];
  try {
    files = readDirectory(join(root, clientLogosDirectory));
  } catch {
    files = [];
  }

  /* key → the real filename, preferring a vector file when two are supplied. */
  const available = new Map<string, string>();
  for (const file of files) {
    if (file.startsWith(".")) continue;
    const extension = extensionOf(file);
    if (!(logoExtensions as readonly string[]).includes(extension)) continue;
    const key = logoKey(file);
    if (!key) continue;
    const current = available.get(key);
    if (!current || (extension === "svg" && extensionOf(current) !== "svg")) {
      available.set(key, file);
    }
  }

  const nameFor = (key: string): string =>
    pastClientNames[key] ?? deriveClientName(available.get(key) ?? key);

  const claimed = new Set<string>();
  const clients: Client[] = portfolioClients.map((entry) => {
    const key = logoKey(entry.logoBase);
    const file = available.get(key);
    if (file) claimed.add(key);
    return {
      key,
      name: entry.name,
      logoPath: file ? publicPath(file) : null,
      projectSlug: entry.projectSlug,
    };
  });

  const extraKeys = [...available.keys()]
    .filter((key) => !claimed.has(key))
    .sort((a, b) => nameFor(a).localeCompare(nameFor(b)));

  for (const key of extraKeys) {
    clients.push({
      key,
      name: nameFor(key),
      logoPath: publicPath(available.get(key) ?? key),
      projectSlug: null,
    });
  }

  return clients;
}
