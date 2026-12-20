import { z } from "zod";

/**
 * Validation for the three editable content types (Stage 13). Pure, so the
 * Server Actions and the tests share exactly one set of rules, and the browser
 * never decides what is valid.
 *
 * The same module also answers "may this be published?", because that question
 * is about content, not about HTTP: a case study with no write-up, a quote
 * without recorded permission, or an article with no body are all refused with
 * a sentence an editor can act on.
 */
export const contentStatuses = ["draft", "published", "archived"] as const;
export type ContentStatus = (typeof contentStatuses)[number];

export const contentStatusLabels: Record<ContentStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export const permissionStatuses = ["pending", "approved", "declined"] as const;
export type PermissionStatus = (typeof permissionStatuses)[number];

export const permissionStatusLabels: Record<PermissionStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  declined: "Declined",
};

export function isContentStatus(value: string): value is ContentStatus {
  return (contentStatuses as readonly string[]).includes(value);
}

export function isPermissionStatus(value: string): value is PermissionStatus {
  return (permissionStatuses as readonly string[]).includes(value);
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const maximumSlugLength = 80;

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maximumSlugLength)
    .replace(/-+$/g, "");
}

export function isSlug(value: string): boolean {
  return value.length > 0 && value.length <= maximumSlugLength && slugPattern.test(value);
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return uuidPattern.test(value);
}

export type ParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: Record<string, string> };

function toErrors(issues: z.core.$ZodIssue[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const field = typeof issue.path[0] === "string" ? issue.path[0] : "_form";
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

function parseWith<T>(schema: z.ZodType<T>, value: unknown): ParseResult<T> {
  const result = schema.safeParse(value);
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, errors: toErrors(result.error.issues) };
}

const optionalText = (max: number, label: string) =>
  z.preprocess((value) => {
    const text = typeof value === "string" ? value.trim() : "";
    return text.length === 0 ? null : text;
  }, z.string().max(max, `${label} is too long`).nullable());

const requiredText = (max: number, message: string) =>
  z.preprocess(
    (value) => (typeof value === "string" ? value.trim() : ""),
    z.string().min(1, message).max(max, "This field is too long"),
  );

/** Textareas hold one item per line; blank lines are dropped and repeats collapse. */
export function parseLines(value: unknown, maxItems: number, maxLength: number): string[] {
  if (typeof value !== "string") return [];
  const seen = new Set<string>();
  const items: string[] = [];
  for (const raw of value.split(/\r?\n/)) {
    const item = raw.trim();
    if (item.length === 0) continue;
    const clipped = item.slice(0, maxLength);
    const key = clipped.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(clipped);
    if (items.length >= maxItems) break;
  }
  return items;
}

const listField = (maxItems: number, maxLength: number) =>
  z.preprocess((value) => parseLines(value, maxItems, maxLength), z.array(z.string()));

const checkbox = z.preprocess(
  (value) => value === "on" || value === "true" || value === true,
  z.boolean(),
);

const displayOrderField = z.preprocess((value) => {
  const raw = typeof value === "string" ? value.trim() : "";
  if (raw.length === 0) return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}, z.number().int("Use a whole number").min(0, "Use zero or more").max(999, "Use 999 or less"));

const yearField = z.preprocess((value) => {
  const raw = typeof value === "string" ? value.trim() : "";
  if (raw.length === 0) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}, z.number().int("Use a whole year").min(1900, "Use a year from 1900").max(2100, "Use a year up to 2100").nullable());

const optionalUuid = z.preprocess((value) => {
  const raw = typeof value === "string" ? value.trim() : "";
  return raw.length === 0 ? null : raw;
}, z.string().regex(uuidPattern, "Choose a valid record").nullable());

const optionalUploadPath = z.preprocess((value) => {
  const raw = typeof value === "string" ? value.trim() : "";
  return raw.length === 0 ? null : raw;
}, z.string().max(300, "That path is too long").regex(/^\/[a-z0-9/_.-]+$/i, "Use a path inside the site").nullable());

/* ------------------------------------------------------------------ project */

const projectSchema = z.object({
  name: requiredText(160, "Add a project name"),
  slug: z.preprocess(
    (value) => (typeof value === "string" ? slugify(value) : ""),
    z
      .string()
      .min(1, "Add a slug")
      .max(maximumSlugLength, "Keep the slug under 80 characters")
      .regex(slugPattern, "Use lowercase letters, numbers and single hyphens"),
  ),
  client: optionalText(120, "Client"),
  industry: optionalText(120, "Industry"),
  category: optionalText(120, "Category"),
  summary: optionalText(400, "Summary"),
  challenge: optionalText(4000, "The challenge"),
  approach: optionalText(4000, "The approach"),
  solution: optionalText(4000, "The solution"),
  agaRole: optionalText(200, "AGA's role"),
  deliverables: listField(20, 200),
  technologyStack: listField(20, 80),
  verifiedOutcomes: listField(20, 300),
  completionYear: yearField,
  featured: checkbox,
  displayOrder: displayOrderField,
});

export type ProjectInput = z.infer<typeof projectSchema>;

/** A blank slug is derived from the name, so creating a project is one step. */
export function parseProjectForm(values: Record<string, unknown>): ParseResult<ProjectInput> {
  const slug = typeof values.slug === "string" ? values.slug.trim() : "";
  const name = typeof values.name === "string" ? values.name : "";
  return parseWith(projectSchema, { ...values, slug: slug.length > 0 ? slug : name });
}

export type ProjectPublishFacts = {
  name: string;
  slug: string;
  summary: string | null;
  challenge: string | null;
  approach: string | null;
  solution: string | null;
  mediaCount: number;
};

/**
 * Publishing is refused while the record cannot support the page it claims to
 * be. The list is ordered by how an editor would fix it.
 */
export function projectPublishBlockers(facts: ProjectPublishFacts): string[] {
  const blockers: string[] = [];
  if (facts.name.trim().length === 0) blockers.push("Add a project name.");
  if (!isSlug(facts.slug)) {
    blockers.push("Add a slug: lowercase letters, numbers and single hyphens.");
  }
  if (!facts.summary?.trim()) blockers.push("Add a summary: it is the listing copy.");
  if (!facts.challenge?.trim() && !facts.approach?.trim() && !facts.solution?.trim()) {
    blockers.push("Add the challenge, the approach or the solution: a case study with no write-up.");
  }
  return blockers;
}

/** Not a blocker: a project without imagery renders as a typographic card. */
export function projectPublishWarnings(facts: Pick<ProjectPublishFacts, "mediaCount">): string[] {
  return facts.mediaCount === 0
    ? [
        "No imagery yet: the listing shows a typographic card and the case study has no visuals section.",
      ]
    : [];
}

/* -------------------------------------------------------------- testimonial */

const testimonialSchema = z.object({
  quote: requiredText(1200, "Add the quote"),
  authorName: requiredText(120, "Add the author's name"),
  authorRole: optionalText(120, "Role"),
  organisation: optionalText(160, "Organisation"),
  projectId: optionalUuid,
  serviceId: optionalUuid,
  imagePath: optionalUploadPath,
  permissionStatus: z.preprocess(
    (value) => (typeof value === "string" && value.length > 0 ? value : "pending"),
    z.enum(permissionStatuses, { error: "Choose the permission status" }),
  ),
  featured: checkbox,
  displayOrder: displayOrderField,
});

export type TestimonialInput = z.infer<typeof testimonialSchema>;

export function parseTestimonialForm(
  values: Record<string, unknown>,
): ParseResult<TestimonialInput> {
  return parseWith(testimonialSchema, values);
}

export type TestimonialPublishFacts = {
  quote: string;
  authorName: string;
  permissionStatus: PermissionStatus;
};

export function testimonialPublishBlockers(facts: TestimonialPublishFacts): string[] {
  const blockers: string[] = [];
  if (facts.quote.trim().length === 0) blockers.push("Add the quote.");
  if (facts.authorName.trim().length === 0) blockers.push("Add the author's name.");
  if (facts.permissionStatus !== "approved") {
    blockers.push("Record the client's permission as approved before publishing.");
  }
  return blockers;
}

/* ------------------------------------------------------------------ article */

const articleSchema = z.object({
  title: requiredText(200, "Add a title"),
  slug: z.preprocess(
    (value) => (typeof value === "string" ? slugify(value) : ""),
    z
      .string()
      .min(1, "Add a slug")
      .max(maximumSlugLength, "Keep the slug under 80 characters")
      .regex(slugPattern, "Use lowercase letters, numbers and single hyphens"),
  ),
  excerpt: optionalText(400, "Excerpt"),
  content: optionalText(40000, "Article body"),
  category: optionalText(80, "Category"),
  seoTitle: optionalText(70, "SEO title"),
  seoDescription: optionalText(160, "SEO description"),
  coverImagePath: optionalUploadPath,
});

export type ArticleInput = z.infer<typeof articleSchema>;

export function parseArticleForm(values: Record<string, unknown>): ParseResult<ArticleInput> {
  const slug = typeof values.slug === "string" ? values.slug.trim() : "";
  const title = typeof values.title === "string" ? values.title : "";
  return parseWith(articleSchema, { ...values, slug: slug.length > 0 ? slug : title });
}

export type ArticlePublishFacts = {
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
};

export function articlePublishBlockers(facts: ArticlePublishFacts): string[] {
  const blockers: string[] = [];
  if (facts.title.trim().length === 0) blockers.push("Add a title.");
  if (!isSlug(facts.slug)) {
    blockers.push("Add a slug: lowercase letters, numbers and single hyphens.");
  }
  if (!facts.excerpt?.trim()) blockers.push("Add an excerpt: it is the listing copy.");
  if (!facts.content?.trim()) blockers.push("Add the article body.");
  return blockers;
}

/* -------------------------------------------------------------------- media */

export const mediaAltSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : ""),
  z
    .string()
    .min(1, "Describe the image for screen readers")
    .max(200, "Keep the description under 200 characters"),
);

export function parseMediaAlt(value: unknown): ParseResult<string> {
  return parseWith(mediaAltSchema, value);
}


