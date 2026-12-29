import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Schema for PRODUCT_BLUEPRINT section 9.2. Table names are the blueprint's
 * (singular), columns are snake_case in the database and camelCase in code.
 * Every field that is not verified stays nullable rather than carrying a guess.
 */

export const publicationStatus = pgEnum("publication_status", [
  "draft",
  "published",
  "archived",
]);

export const adminRole = pgEnum("admin_role", ["owner", "admin"]);

export const permissionStatus = pgEnum("permission_status", [
  "pending",
  "approved",
  "declined",
]);

/** The eight-state enquiry pipeline (blueprint 7.2). */
export const enquiryStatus = pgEnum("enquiry_status", [
  "new",
  "reviewing",
  "qualified",
  "discovery_scheduled",
  "proposal_sent",
  "won",
  "lost",
  "archived",
]);

export const projectMediaType = pgEnum("project_media_type", ["image", "video"]);

export const mediaKind = pgEnum("media_kind", ["image", "video", "document"]);

export const answerType = pgEnum("answer_type", [
  "text",
  "choice",
  "multi_choice",
  "number",
  "boolean",
]);

const createdAt = timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const updatedAt = timestamp("updated_at", { withTimezone: true })
  .defaultNow()
  .notNull()
  .$onUpdate(() => new Date());

export const adminUsers = pgTable(
  "admin_user",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    /** Set by the Stage 11 auth spike; null until an auth provider owns the account. */
    authReference: text("auth_reference"),
    role: adminRole("role").default("admin").notNull(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (table) => [uniqueIndex("admin_user_email_key").on(table.email)],
);

export const projects = pgTable(
  "project",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    client: text("client"),
    industry: text("industry"),
    category: text("category"),
    summary: text("summary"),
    challenge: text("challenge"),
    approach: text("approach"),
    solution: text("solution"),
    /**
     * Blueprint 4.3 part 5 ("AGA's role"). Omitted from 9.2's field list, but the
     * content checklist asks for it per project, so the case-study template
     * cannot be honest without it (D50).
     */
    agaRole: text("aga_role"),
    deliverables: jsonb("deliverables").$type<string[]>().default([]).notNull(),
    technologyStack: jsonb("technology_stack").$type<string[]>().default([]).notNull(),
    verifiedOutcomes: jsonb("verified_outcomes").$type<string[]>().default([]).notNull(),
    featured: boolean("featured").default(false).notNull(),
    status: publicationStatus("status").default("draft").notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    completionYear: integer("completion_year"),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("project_slug_key").on(table.slug),
    index("project_status_order_idx").on(table.status, table.displayOrder),
  ],
);

export const projectMedia = pgTable(
  "project_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    filePath: text("file_path").notNull(),
    mediaType: projectMediaType("media_type").default("image").notNull(),
    altText: text("alt_text").default("").notNull(),
    /* Video only: the still that the card, the deck and the player show before
       playback. A video without one is refused by the public gate (D114). */
    posterPath: text("poster_path"),
    width: integer("width"),
    height: integer("height"),
    displayOrder: integer("display_order").default(0).notNull(),
    createdAt,
  },
  (table) => [index("project_media_project_idx").on(table.projectId, table.displayOrder)],
);

export const testimonials = pgTable(
  "testimonial",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quote: text("quote").notNull(),
    authorName: text("author_name").notNull(),
    authorRole: text("author_role"),
    organisation: text("organisation"),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    /** Blueprint 4.5 allows a testimonial to belong to a service instead of a project. */
    serviceId: uuid("service_id").references(() => services.id, { onDelete: "set null" }),
    imagePath: text("image_path"),
    /** Publication is gated on this: anything not approved never renders (Stage 8). */
    permissionStatus: permissionStatus("permission_status").default("pending").notNull(),
    featured: boolean("featured").default(false).notNull(),
    status: publicationStatus("status").default("draft").notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("testimonial_project_idx").on(table.projectId),
    index("testimonial_service_idx").on(table.serviceId),
    index("testimonial_status_idx").on(table.status, table.permissionStatus),
  ],
);

export const services = pgTable(
  "service",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    problemAddressed: text("problem_addressed"),
    deliverables: jsonb("deliverables").$type<string[]>().default([]).notNull(),
    /** Approach only. No figures are stored until pricing is approved (D4). */
    pricingApproach: text("pricing_approach"),
    displayOrder: integer("display_order").default(0).notNull(),
    status: publicationStatus("status").default("draft").notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("service_slug_key").on(table.slug),
    index("service_status_order_idx").on(table.status, table.displayOrder),
  ],
);

export const enquiries = pgTable(
  "enquiry",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Generated as AGA-YYMM-XXXX by the Stage 11 submission action. */
    reference: text("reference").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    whatsapp: text("whatsapp"),
    businessName: text("business_name"),
    businessLocation: text("business_location"),
    industry: text("industry"),
    enquiryType: text("enquiry_type"),
    /** Budget and timeline are optional and never block a submission. */
    budget: text("budget"),
    timeline: text("timeline"),
    mainChallenge: text("main_challenge"),
    desiredOutcome: text("desired_outcome"),
    status: enquiryStatus("status").default("new").notNull(),
    source: text("source").default("website").notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("enquiry_reference_key").on(table.reference),
    index("enquiry_status_created_idx").on(table.status, table.createdAt),
    index("enquiry_email_idx").on(table.email),
  ],
);

export const enquiryAnswers = pgTable(
  "enquiry_answer",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id")
      .notNull()
      .references(() => enquiries.id, { onDelete: "cascade" }),
    /** Stable question key, so conditional questions change without migrations. */
    questionKey: text("question_key").notNull(),
    answer: text("answer").notNull(),
    answerType: answerType("answer_type").default("text").notNull(),
    createdAt,
  },
  (table) => [index("enquiry_answer_enquiry_idx").on(table.enquiryId)],
);

export const enquiryNotes = pgTable(
  "enquiry_note",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id")
      .notNull()
      .references(() => enquiries.id, { onDelete: "cascade" }),
    adminId: uuid("admin_id").references(() => adminUsers.id, { onDelete: "set null" }),
    note: text("note").notNull(),
    createdAt,
  },
  (table) => [index("enquiry_note_enquiry_idx").on(table.enquiryId, table.createdAt)],
);

/**
 * Status history. Required by the Stage 12 acceptance ("status history records
 * who and when"), so the table ships with the rest of the enquiry schema.
 */
export const enquiryStatusEvents = pgTable(
  "enquiry_status_event",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id")
      .notNull()
      .references(() => enquiries.id, { onDelete: "cascade" }),
    adminId: uuid("admin_id").references(() => adminUsers.id, { onDelete: "set null" }),
    fromStatus: enquiryStatus("from_status"),
    toStatus: enquiryStatus("to_status").notNull(),
    createdAt,
  },
  (table) => [index("enquiry_status_event_enquiry_idx").on(table.enquiryId, table.createdAt)],
);

/**
 * Admin notifications. D10: before transactional email exists, a new enquiry
 * writes a row here and the Stage 12 dashboard badges unread ones. The link is
 * the enquiry id; no personal data is copied into a channel that might later be
 * forwarded or logged.
 */
export const adminNotifications = pgTable(
  "admin_notification",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").default("enquiry").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    enquiryId: uuid("enquiry_id").references(() => enquiries.id, { onDelete: "cascade" }),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt,
  },
  (table) => [index("admin_notification_unread_idx").on(table.readAt, table.createdAt)],
);

export const articles = pgTable(
  "article",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    excerpt: text("excerpt"),
    /** Restricted markdown-lite, rendered through an allowlist (D11). Never raw HTML. */
    content: text("content"),
    coverImagePath: text("cover_image_path"),
    category: text("category"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    status: publicationStatus("status").default("draft").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("article_slug_key").on(table.slug),
    index("article_status_published_idx").on(table.status, table.publishedAt),
  ],
);

export const mediaAssets = pgTable(
  "media_asset",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    filePath: text("file_path").notNull(),
    fileType: text("file_type"),
    fileSize: integer("file_size"),
    altText: text("alt_text").default("").notNull(),
    width: integer("width"),
    height: integer("height"),
    createdAt,
  },
  (table) => [uniqueIndex("media_asset_path_key").on(table.filePath)],
);

export type Project = typeof projects.$inferSelect;
export type ProjectMedia = typeof projectMedia.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
export type EnquiryAnswer = typeof enquiryAnswers.$inferSelect;
export type EnquiryNote = typeof enquiryNotes.$inferSelect;
export type EnquiryStatusEvent = typeof enquiryStatusEvents.$inferSelect;
export type AdminNotification = typeof adminNotifications.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type MediaAsset = typeof mediaAssets.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;

/**
 * Better Auth owns these four tables (D71, D79). They are separate from
 * `admin_user` on purpose: Better Auth owns credentials and sessions, and
 * `admin_user` remains the business record of who is allowed in. A session is
 * only an admin session when its email matches an `admin_user` row, so creating
 * an auth account never grants access on its own.
 *
 * The names carry an `auth_` prefix because the blueprint already uses the
 * singular business names, and `user`/`session` are reserved words in Postgres.
 */
export const authUsers = pgTable(
  "auth_user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    createdAt,
    updatedAt,
  },
  (table) => [uniqueIndex("auth_user_email_key").on(table.email)],
);

export const authSessions = pgTable(
  "auth_session",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("auth_session_token_key").on(table.token),
    index("auth_session_user_idx").on(table.userId),
  ],
);

export const authAccounts = pgTable(
  "auth_account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt,
    updatedAt,
  },
  (table) => [index("auth_account_user_idx").on(table.userId)],
);

export const authVerifications = pgTable(
  "auth_verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [index("auth_verification_identifier_idx").on(table.identifier)],
);

export type AuthUser = typeof authUsers.$inferSelect;
export type AuthSession = typeof authSessions.$inferSelect;

/**
 * Switches the owner controls from the dashboard (29 Dec 2026, D146).
 *
 * New tables are avoided unless nothing existing fits: a homepage section that
 * has to be turned on and off without a deploy has no home in `article`,
 * `project` or `testimonial`. One row per setting, and a missing row means the
 * default written in code — so a fresh database still renders.
 */
export const siteSettings = pgTable("site_setting", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt,
});


