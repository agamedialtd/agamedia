# Decision register

One row per decision that changes the build. A decision changes here first, with a date and a reason, then in the code.

**Status values:** approved (build against it) · default (accepted proposed default, revisit if evidence changes) · pending (blocks the named stage) · superseded.

| ID | Decision | Status | Impact if wrong | Stage |
|---|---|---|---|---|
| D1 | One motion stack: GSAP plus ScrollTrigger, Lenis for smoothing. No Framer Motion, Motion One or Vanta. | approved | two libraries competing for the same scroll | 14 |
| D2 | Three.js and React Three Fiber only in the hero, gated by device capability, never on mobile. | superseded by D97 (no 3D library fits the Stage 14 budget) | mobile performance regression | 14 |
| D3 | Discovery form is five steps instead of eight, with conditional branches inside steps. | default | longer form, more drop-off on mobile | 11 |
| D4 | No prices published at launch. Solutions pages state pricing approach only. | default | publishing unvalidated numbers | 9 |
| D5 | No 24-hour response promise until delivery capacity is confirmed. | default | broken service promise | 11, 16 |
| D6 | Insights section renders only when at least three articles are published. | approved | an empty section presented as finished | 4, 10 |
| D7 | Better Auth (self-hosted, Drizzle adapter) is the default auth choice; Neon Auth 0.7.0-beta must beat it in the Stage 11 spike to be used. | approved | schema ownership and upgrade risk | 11 |
| D8 | Neon object storage is unverified. Fallback is Vercel Blob, behind one storage interface. | default | rework if storage assumptions change | 13 |
| D9 | Analytics: Vercel Web Analytics (cookieless). Revisit only if funnels are needed. | default | consent banner added late | 16 |
| D10 | Transactional email: Resend. Before it exists, admin notification is a database row plus dashboard badge. | default | enquiry notifications delayed | 11 |
| D11 | Authored content is stored as restricted markdown-lite, rendered through an allowlisted renderer. No raw HTML. | approved | XSS through article content | 10 |
| D12 | Admin content management is limited to projects, testimonials and articles. Not a general CMS. | approved | scope creep | 13 |
| D13 | British English spelling and date format throughout. | approved | inconsistent voice | all |
| D14 | Currency and price display | pending | cannot publish pricing | 9 |
| D15 | NOC Voting Platform ownership framing (owned product vs client work) | pending | inaccurate case study | 7 |
| D16 | Domain name | pending | deployment | 17 |
| D17 | Founder photograph and testimonial author photographs | pending | weaker trust signals | 10 |
| D18 | Logo lockup | supplied (24 Dec 2026) | the lockup ships in the pill, the footer, the drawer, the admin header, the icons and `/og`; the typographic fallback is gone | 3 |
| D19 | Business problem assessment ships only if Stage 15 is reached after everything else passes | approved (shipped in Stage 15) | none, it is droppable | 15 |

## Resolved contradictions from the blueprint

| Blueprint tension | Resolution |
|---|---|
| Avoid unnecessary animation libraries vs a cinematic 3D hero | One stack (GSAP) plus one scroll driver (Lenis) plus one 3D library used in exactly one place |
| Premium corporate trust vs playful reference styling | Osmo contributes interaction craft only; palette, handwriting and tilt are refused |
| Ten homepage sections vs no placeholder content | Sections hide themselves when content is unverified |
| Pricing required on solutions pages vs unvalidated pricing | Approach only, no figures |
| Eight-step form vs mobile conversion | Five steps, conditional branches |
| Neon Auth recommended vs beta status | Spike at Stage 11, Better Auth default |

## Platform facts discovered during Stage 1 (Next.js 16.5.2)

These are not preferences; they are how this version behaves. Recorded so later stages do not fight the framework.

| ID | Fact | Consequence |
|---|---|---|
| D20 | Middleware is now `proxy.ts`; the `middleware` convention is deprecated. | Admin route protection goes in `proxy.ts` at Stage 11/12. |
| D21 | `next lint` is gone; ESLint runs through the CLI. | Already wired as `npm run lint`. |
| D22 | `cacheComponents: true` is on in this scaffold and the `dynamic` route export is not supported with it. | Request-time work uses `connection()`; caching uses `use cache` and cache lifetimes, not `revalidate` exports. Stage 6 adapts. |
| D23 | `params`, `searchParams`, `cookies()` and `headers()` are asynchronous. | Every page and route awaits them; no synchronous access anywhere. |
| D24 | Route Handlers are request-time by default and prerendered only when they touch no runtime data. | `/api/health` calls `connection()` so it reflects the deployment, not the build machine. |
| D25 | Next ships version-matched docs in `node_modules/next/dist/docs/` and regenerates `AGENTS.md` pointing at them. | Read those before new routing or data code. |

## Implementation rules learned in Stage 2

| ID | Rule | Why |
|---|---|---|
| D26 | Tailwind utilities cannot be overridden by class order, so surface-specific styles get their own variant (`inverse`, `inverse-secondary`) instead of className overrides. | An override produced an invisible label on the ink surface. |
| D27 | `SectionLabel` must wrap below 480px: the label shrinks, the hairline keeps a 24px minimum. | A non-shrinking label caused 38px of horizontal overflow at 360px. |
| D28 | No `clsx` or `tailwind-merge`; `cn` is a plain join and conflicts are solved by design. | One less dependency, and conflicts are visible rather than silently resolved. |

## Implementation rules learned in Stage 3

| ID | Rule | Why |
|---|---|---|
| D29 | Primary route map: `/`, `/solutions`, `/work`, `/about`, `/insights` and `/start-a-project`, with `/start-a-project` as the single header CTA. The blueprint names the six navigation items but never the enquiry URL. | The route model lives in one file (`src/lib/nav.ts`) and is unit-tested, so navigation, footer and later stages cannot drift apart. |
| D30 | The mobile menu is a native `<dialog>` opened with `showModal()`, plus an explicit Tab loop. The platform supplies the inert background, Escape and focus return; we add the scroll lock, the backdrop, the close affordances and the wrap. | Chromium lets Tab leave the panel into browser chrome after the last item, so "native modal alone" is not a reliable focus trap. |
| D31 | The footer wordmark is sized `18.8vw`, not the `22vw` in DESIGN_DIRECTION section 12, and is cropped at the bottom only. | At 22vw the word was 12% wider than the viewport and cut the final letter; the smaller size keeps the deliberate vertical crop without losing glyphs. |
| D32 | The root layout owns the single `<main id="main-content">`; pages render sections, never their own `<main>`. | Guarantees one main landmark per page and one universal skip-link target instead of an id each page must remember. |
| D33 | The legal row year is a constant in `src/lib/site.ts`, not `new Date()`. | Reading the clock in a server component makes every page request-time under `cacheComponents`; the year is reviewed at launch and each January. |

## Implementation rules learned in Stage 4

| ID | Rule | Why |
|---|---|---|
| D34 | Selected-work cards render only verified fields (name, completed status) and link to `/work` while `published` is false. Industry, category, imagery and outcome stay absent until Stage 7 verifies them. | A card with an invented category, or a link to an unwritten case study, is a lie or a 404. `projectHref()` is unit-tested. |
| D35 | The credibility strip lists the five confirmed project names in mono type, with "Case studies in preparation". No logos, industries, technologies or partnerships appear. | Blueprint 3.1 allows those only when genuine; none are verified yet, and NOC's ownership framing is still pending (D15). |
| D36 | The homepage ships eight of the ten blueprint sections. Testimonials and insights are absent until Stage 8 and three published articles (D6). | An empty testimonial or article shell reads as a broken site; the gates stay in place until real content exists. |
| D37 | The hero poster is a static inline SVG with `aria-hidden`, and the H1 is plain server-rendered text. | The Stage 14 3D layer must fade in over a poster that already works; keeping the headline outside any client component keeps it the LCP element. |

## Implementation rules learned in Stage 5

| ID | Rule | Why |
|---|---|---|
| D38 | The seed writes only verified fields: name, slug, `status = draft`, `displayOrder`, `featured = false`. Client, industry, category, write-up, imagery, stack, outcomes and year stay null. Re-running is a no-op because the conflict target is the unique slug. | A seed that fills plausible-looking content becomes the source of invented copy the moment someone publishes it. |
| D39 | `enquiry_status_event` ships in the initial migration even though blueprint 9.2 does not list it. | Stage 12 acceptance requires status history with who and when; adding the table now avoids a migration halfway through admin work. |
| D40 | Dev-only tooling: `tsx` runs `scripts/db-migrate.ts` and `scripts/db-seed.ts` outside Next; `server-only` guards `src/db/index.ts`; a 40-line `src/lib/env-file.ts` loads `.env.local` instead of adding `dotenv`. | Next loads `.env.local` itself but the CLI scripts do not. `server-only` turns "connection string in the client bundle" into a build error rather than a review habit. |
| D41 | `/api/health` returns 503 only when `DATABASE_URL` is configured but unreachable. A missing URL reports `not-configured` with 200. | A deployment that has not been given a database yet is a known state, not an outage; an unreachable database is an outage. Neither response includes error text, hosts or credentials. |
| D42 | Migrations are applied with `npm run db:migrate` (Neon HTTP driver), not `drizzle-kit migrate`. drizzle-kit only generates SQL. | One driver and one env loader for every path, so the migration cannot succeed through a code path that production never uses. |
| D43 | `parseEnvFile` strips a leading byte order mark. `.env.local` was written by a Windows editor and began with a BOM, which silently breaks the first key. | The symptom is "DATABASE_URL is not set" while the file visibly contains it; the fix belongs in the parser, not in a README note. |
| D44 | `npm run db:check` is the read-only database report (tables, project states, migrations recorded). `db:seed` prints inserted and total counts. | Stage 5 verification and the Stage 17 runbook need the same evidence twice, so it is a script rather than a one-off query. |

## Implementation rules learned in Stage 6

| ID | Rule | Why |
|---|---|---|
| D45 | Published content is read only through `src/content/repository.ts`. It returns typed view models, never schema rows, and the gate columns (`status`, `permission_status`) are stripped before a component can see them. The rules themselves live in `src/content/visibility.ts` and are unit-tested. | A component that cannot receive `status` cannot render a draft, and a tested predicate is harder to weaken than a `where` clause copied into a second route. |
| D46 | Every repository query carries both the SQL clause and the matching predicate. The clause keeps excluded rows out of the cache entry; the predicate is the tested rule and the final gate before mapping. | If the two ever drift, the executable rule wins and the leak is impossible, rather than the filter silently becoming a comment. |
| D47 | Caching is `use cache` + `cacheLife` ('hours' for collections, 'days' for one project) + `cacheTag('content:…')`. `revalidateContent()` is the on-demand path for the Stage 13 publish actions. There is no `revalidate` route export (D22). | `cacheComponents` replaced route-level revalidation with cache lifetimes and tags; naming the tags once stops the admin from inventing a second convention. |
| D48 | `/work/[slug]` waits for `params` before the response starts (`instant = false`), so a draft, archived or unknown slug answers a real 404. Until Stage 7 it renders only the verified fields it has: name, summary and a route onward. | A `<Suspense>` boundary would stream a 200 and turn a draft URL into a soft 404, which is exactly the preview the acceptance forbids. |
| D49 | The homepage's selected-work cards still read `src/content/projects` (D34) rather than the repository, because all five seeded rows are `draft` and repointing now would hide five names the founder has confirmed. Stage 7 repoints once case studies exist. | Reading the database must not silently regress an approved section; the repository gate is proven on `/work/[slug]` instead. |
## Implementation rules learned in Stage 7

| ID | Rule | Why |
|---|---|---|
| D50 | `project.aga_role` is a nullable column added by migration `0001`. Blueprint 9.2 omitted it, but 4.3 part 5 asks for AGA's role and the content checklist asks for it per project; a nullable column is the only way to render the section honestly when the answer exists and omit it when it does not. | Adding it in Stage 7 avoids a second migration during the Stage 13 editor, and a missing role stays absent rather than guessed. |
| D51 | Card variant is decided by content, not position: real imagery → `large`, a summary or verified facts → `row`, a name-only record → `list`. No laptop mockups and no empty media frames on cards. | "Every project on the same laptop mockup" is banned, and a card must not imply imagery that does not exist. |
| D52 | `/work` filters are plain links to `?category=…`; the categories are derived from published rows only, in first-appearance order. An unknown filter resolves to a designed empty state, never an empty page. | Server-side filtering keeps the list usable without JavaScript, every state has a URL, and no taxonomy is invented before Stage 9. |
| D53 | The case-study template is blueprint 4.3 with `caseStudySections()` deciding which parts exist. Section labels carry no numeric index, and next-project navigation renders even when there are no related projects. | Optional parts used to leave gaps in a numbered sequence and to hide the next-project link; both read as broken rather than sparse. |
| D54 | Project imagery is published only when `media_type = image` with a path, non-empty alt text and positive width and height. The case-study media grid uses `next/image` with those dimensions, `sizes` and lazy loading. | An image without alt text or dimensions shifts the layout and tells a screen reader nothing; until real files exist the section stays absent. |
| D55 | Published rendering was proven with three temporary `verification-*` rows, screenshotted and then deleted; the database is back to five drafts. The harness was not committed. | Content is missing, not code; the honest way to verify the template is a reversible fixture, not leaving invented projects in the dev branch. |

## Implementation rules learned in Stage 7–8 preview build

| ID | Rule | Why |
|---|---|---|
| D56 | Preview content is allowed on the `dev` branch only, and only through `npm run db:demo` (script `scripts/db-demo.ts`, copy in `src/db/demo-data.ts`). `npm run db:demo:clear` restores five drafts and deletes the sample quotes. The copy is fictional, names use "Sample Reviewer", and nothing here is seed data. | The founder asked to see the finished output before supplying real write-ups (17 Dec 2026). A reversible, loudly named preview is the only way to honour that without letting invented claims drift into production; **launch is blocked until `db:demo:clear` has run on the production branch.** |
| D57 | `testimonial.service_id` is a nullable FK added by migration `0002`. Both attribution joins (project, service) are filtered on the joined row being `published`, so a quote can never reveal a draft case study or service through its attribution line. | Blueprint 4.5 allows a quote to belong to a project, a service or the brand; scoping the join to published rows keeps the Stage 6 gate intact without extra logic in the component. |
| D58 | The testimonial component has two variants: `card` (bordered, quote at `text-h3`) and `inline` (hairline left, quote at `body-lg`). Quote first, attribution second, portrait only when a file path exists, project link only when the related project is published. | One object, two placements; no avatar frame is invented for a missing photograph. |
| D59 | Placements: homepage shows up to two quotes, featured first, and the whole section is absent when none is publishable; a case study shows one quote linked to that project; solution placements wait for Stage 9. | A section that cannot be filled hides itself (D36); solution pages do not exist yet. |
| D60 | The Stage 8 gate was proven live: setting a quote to `permission_status = pending` removed it from the homepage, and setting another to `status = draft` removed it from both the homepage and the NOC case study while the project page still rendered. Both rows were then restored. | The predicate tests prove the rule; this proves the repository and the component actually use it. |

## Implementation rules learned in Stage 9

| ID | Rule | Why |
|---|---|---|
| D61 | The four category pages come from one template at `/solutions/[slug]`, prerendered from `generateStaticParams()` over the catalog; any other slug answers 404. The catalog lives in `src/content/services.ts` with the nine answers per category. | Four strong pages, not dozens of thin ones (blueprint 5); a single template keeps the answers comparable and the copy in one reviewable file. |
| D62 | A category with no published project still renders its "Relevant projects" section with a plain sentence instead of hiding it. | The nine questions are the page contract; "none published yet" is an honest answer, and a hidden section reads as a missing part of the page. Everywhere else the hide-the-section rule stands. |
| D63 | `pricingApproach` is prose only. A unit test asserts it contains no digit and no currency symbol, and the live check confirmed the pricing block is figure-free. | D4 says approach only until pricing is approved; a test is the difference between a rule and a hope. |
| D64 | `db:seed` also inserts the four categories into `service` as published rows (idempotent on slug), and demo testimonials reference them. The catalog, not the table, is the source of page copy. | The table exists so quotes can attach to a service (D57) and Stage 13 can manage records; duplicating marketing copy in two places would create two truths. |
| D65 | Solution pages link onward to `/work`, the relevant case studies and `/start-a-project`, plus the other three categories; the live link list was checked on each page. | The acceptance asks for links to work and enquiry; category-to-category navigation keeps the index unnecessary on every page. |

## Implementation rules learned in Stage 10

| ID | Rule | Why |
|---|---|---|
| D66 | `/insights/[slug]` resolves before the response starts (`instant = false`) and returns 404 for a draft, archived, scheduled, unknown or closed article. The repository filter is `status = published`, a non-null `published_at` and `published_at <= now`. | A future-dated draft is a draft; the same gate as a case study keeps the status truthful. |
| D67 | Article bodies are parsed by an allowlist: `##`/`###` headings, `-` bullets, `1.` ordered items, paragraphs, `**bold**` and `code`. There is no HTML branch and no link syntax; every string renders as React text. Unit tests feed five payloads (script tag, `img onerror`, `javascript:` link, heading payload, markdown link) and a live attempt was loaded in Playwright: zero injected `script`/`img` nodes, all payloads visible as characters. | D11 demands an allowlisted renderer; the test and the live attempt are the evidence, not the intention. |
| D68 | `/about` ships philosophy, approach to technology and the founder-led operation from blueprint 1.4/1.5/15.7. Founder story, portrait, experience and values stay null in `src/content/about.ts` and their sections are absent. | The blueprint forbids pretending there is a large team; filling those sections with invented copy would break the same rule the section exists to satisfy. |
| D69 | `/insights` always exists with a designed empty state; the homepage Insights section appears only at three published articles (D6). Navigation keeps its Stage 3 route model. | The acceptance explicitly asks for a designed empty index, so hiding the route would fail it; the homepage is where an empty section would read as a finished programme. |
| D70 | Three sample articles live in `db:demo` alongside the projects and quotes; `db:demo:clear` removes them. The XSS and gate harnesses were temporary and are not committed. | Preview content stays reversible and confined to the demo script; verification leaves no invented article or payload behind. |





## Implementation rules learned in Stage 11

| ID | Rule | Why |
|---|---|---|
| D71 | Auth spike outcome: Better Auth 1.7.30 (self-hosted, Drizzle adapter) stays; D7 is approved. Cookies are HttpOnly, SameSite=Lax, Secure under HTTPS (forceable), `getSessionCookie` is a plain function for `proxy.ts`, and `disableSignUp` closes public registration. | Neon Auth 0.7.0-beta is hosted, owns its schema, needs a base URL plus cookie secret, and its published Next integration still uses `middleware.ts` and a route-segment `dynamic` export, both friction under Next 16 (`cacheComponents` rejects route config). Better Auth wins on schema ownership, upgrade risk and Next 16 fit. Stage 12 installs it. |
| D72 | The form is five steps (D3) and one Zod schema (`src/lib/enquiry-schema.ts`) validates a step in the browser and the whole payload on the server. Conditional questions are required where they are the point of the branch; budget is free text and optional. | Fixed budget bands would publish price ranges the business has not approved, and D14 still leaves currency undecided. Free text keeps the question useful without inventing a price list. |
| D73 | The Server Action and `POST /api/enquiry` call the same `submitEnquiry` pipeline. The route returns the real status code; the action maps the same result to a form state. Both return our own fixed messages, never a database message or a submitted value. | A Server Action cannot set an HTTP status, so the route exists to satisfy the “sixth request returns 429” acceptance literally without duplicating validation. |
| D74 | Rate limiting is 5 per 60 seconds per source IP and per email identity (`src/lib/enquiry-rate-limit.ts`). The IP is checked before parsing; the email after validation. The client IP is the first `x-forwarded-for` hop, with `x-real-ip` as fallback. | Invalid payloads must be limited too, which requires the pre-parse check. Counts are in-process, so several serverless instances count separately; the platform WAF is the shared backstop at Stage 17. |
| D75 | References are `AGA-YYMM-XXXX`, with YYMM in UTC and four symbols from a 32-character alphabet that omits 0/O/1/I (1,048,576 values per month). Clock and randomness are injected for tests; production uses `crypto.randomInt`. The insert retries only on a `23505` naming `enquiry_reference`. | A sequential number would leak volume and give an attacker a working guess. Retrying only the reference index means any other constraint failure surfaces instead of being hidden by retries. |
| D76 | The enquiry, its answers and the admin notification are written in one `db.batch` transaction on the Neon HTTP driver. `enquiry_answer` stores supplementary answers only, the need list as a `multi_choice` JSON array, and conditional answers only while their branch is active. `enquiry_type` is the first selected need. `admin_notification` was added by migration `0003`. | One transaction means a half-written enquiry cannot exist. Storing a deselected branch answer would put words in the visitor’s mouth, and the notification row is D10’s pre-email path for the Stage 12 badge. |
| D77 | The form requires JavaScript for step navigation; the server assumes nothing from the browser. The submission is one hidden JSON payload; the honeypot is off-screen, untabbable and `aria-hidden`. Honeypot and too-fast submissions return the same generic failure as a server error. | A bot cannot learn which guard fired, and a human never sees a trap-specific message. Server validation remains the only gate that matters. |
| D78 | `npm run db:enquiry` is the read-only assertion (counts, latest reference, answer keys, notification count, budget set/unset) and prints no names, emails or values. `npm run db:enquiry:clear` removes enquiries addressed to `@example.test`, cascading answers and notifications. | The Stage 11 evidence has to be reproducible in the Stage 12/17 runbooks, and an end-to-end test must leave no invented enquiry behind. |

## Implementation rules learned in Stage 12

| ID | Rule | Why |
|---|---|---|
| D79 | Better Auth owns four tables (`auth_user`, `auth_session`, `auth_account`, `auth_verification`), mapped through the Drizzle adapter with `transaction: false`. They are separate from `admin_user`, which stays the business record of who may enter. | The Neon HTTP driver has no interactive transaction, so the adapter must not attempt one. Keeping credentials apart from the business record means creating an auth account can never grant access on its own. |
| D80 | A request is an admin request only when a Better Auth session exists **and** its email matches an `admin_user` row, case-insensitively. The decision is the pure function `toAdminViewer` and is unit-tested. | One rule, one place: the layout, the pages, the Server Actions and the route handlers cannot drift, and "signed in but not an admin" is a tested state rather than an assumption. |
| D81 | Admin mutations live in `src/lib/admin/enquiry-mutations.ts`. Server Actions and `/api/admin/enquiries/[id]/{status,notes}` both call it; the actions return fixed form states, the routes return 401/400/404/500. | A Server Action cannot set an HTTP status, and the acceptance asks for a 401 on a forged POST. Sharing the mutation means one set of rules and one place to audit (same reasoning as D73). |
| D82 | Public pages moved into the `(site)` route group with their own layout; the root layout is now the document shell only, and the global `not-found` carries its own chrome. | A private area that inherits the marketing header and footer is a defect, and CSS cannot remove an ancestor layout. Route groups keep every public URL unchanged. |
| D83 | `proxy.ts` performs a cookie-only check with `getSessionCookie(request, { cookiePrefix })`, reading the prefix from `src/lib/auth-cookie.ts`. The real gate is `requireAdmin()` in the admin layout, and `children` render only after it resolves, inside a `Suspense` boundary. | A cookie proves nothing, but it redirects before any admin HTML exists. `getSessionCookie` looks for `better-auth.session_token` unless told otherwise, which silently broke every request until both sides shared the constant. |
| D84 | Sign-in rate-limits per source and per email (8 per 10 minutes), lets Better Auth verify the password, then requires an `admin_user` row for that email, records `last_login_at`, and returns one fixed failure sentence. The `nextCookies()` plugin is last in the plugin list. | The action is a public POST. The same sentence means a guesser cannot learn whether an address exists, and a valid non-admin account is signed out again instead of holding a session. Without `nextCookies` the session is created but the browser never receives the cookie. |
| D85 | Accounts are provisioned only by `npm run db:admin`, which reads `ADMIN_EMAIL`, `ADMIN_NAME` and `ADMIN_PASSWORD` from the environment, hashes with `better-auth/crypto`, and never prints the password. Public sign-up stays disabled. | A password on the command line ends up in shell history and process listings. An operator with database access is the only account creator, which is what "a single administrator account is sufficient" means in practice. |
| D86 | Sessions last eight hours, refresh hourly, and cookie caching is off; cookies are HttpOnly, SameSite=Lax, Secure in production. | A revoked session must stop working immediately, not at the next cookie-cache refresh. |
| D87 | Admin reads are never cached. Status changes write the enquiry and its history row in one `db.batch`; an unchanged status writes nothing. Archive is the `archived` status behind a disclosure and a confirm button. | A stale dashboard is a wrong dashboard, history must not claim that something happened when nothing did, and a destructive action is never one click. |
| D88 | The dashboard counts published projects and published-and-permitted testimonials, and unread `admin_notification` rows. Any status change or note clears the badge for that enquiry; "Mark all read" clears it globally. | The counter must match what the public site actually renders, and the badge must be clearable without opening every record. |

## Implementation rules learned in Stage 13

| ID | Rule | Why |
|---|---|---|
| D89 | Storage decision: a filesystem driver under `public/uploads` (git-ignored) for development and single-instance self-hosting, behind two functions (`writeUpload`, `removeUpload`) in `src/lib/media/storage.ts`. Vercel Blob or S3 replaces it in Stage 17, when credentials exist. | No storage account exists yet, and the filesystem is the only option that can be verified end to end now. The two-function interface keeps the swap to one file. Limitation: a Vercel deployment has a read-only filesystem, so this driver must not ship there. |
| D90 | Content is never hard-deleted. Archiving sets `status = archived` and keeps the row; only imagery is hard-deleted, behind a disclosure and a confirm button. | "Destructive actions are never one-click irrecoverable": an archived case study can be restored, a deleted one cannot. |
| D91 | Publish, unpublish and archive call `updateTag` for every content tag plus `revalidatePath` of the affected public segments (`/work` layout, `/insights` layout, `/`). `revalidateTag(tag, "max")` is not used for these. | `"max"` marks the entry stale and can serve one more stale response. The acceptance says the public page changes after revalidation, so the entry must expire immediately. |
| D92 | Uploads are validated on the bytes: allowlist `image/png`, `image/jpeg`, `image/webp`, 5MB cap, signature sniff, and dimensions parsed from the PNG IHDR, the JPEG start-of-frame marker or the WebP VP8X/VP8L/VP8 headers. Alt text is required. Video and SVG are refused. | The browser's declared type and the file extension are both attacker-controlled, and the public media gate needs real dimensions. SVG is refused because it is a script vector, and video because the public renderer only shows measured images. |
| D93 | Upload order is validate → write the file → insert the asset and its owner in one `db.batch` → delete the file again if the insert fails. `npm run db:media` is the read-only assertion: files on disk, asset rows, project media rows, orphan files, missing files. | The compensating delete covers the only window in which a file can exist without a row, and the script turns "no orphaned files" into a check that fails loudly. |
| D94 | Publish blockers live in `content-schema.ts`: a project needs a name, a slug, a summary and at least one write-up section; a testimonial needs a quote, an author and `permission = approved`; an article needs a title, a slug, an excerpt and a body. Publishing re-reads the stored row before applying them. | The rules are content rules, so they are pure and unit-tested. Re-reading means a stale form cannot publish something the database would refuse. |
| D95 | A blank slug is derived from the name or title, normalised to lowercase hyphenated words, and a duplicate is reported as "that slug is already used" rather than a database error. | Creating a record should not require inventing a URL, and the unique index is the real guard; the message just says what happened. |
| D96 | Detail routes pass the `params` promise into the `Suspense` child, which awaits it. They are not awaited in the page component. | Under `cacheComponents`, Next flags URL data read outside a boundary as blocking Instant Navigation. Awaiting inside the boundary is the fix the framework asks for. |



## Implementation rules learned in Stage 14

| ID | Rule | Why |
|---|---|---|
| D97 | The hero's 3D layer is hand-written WebGL2 (`hero-scene.tsx` plus `src/lib/motion/{lattice,mat4}.ts`), not Three.js or React Three Fiber. D2 is superseded. Measured on the 18 Dec 2026 production build: React Three Fiber 236.3KB gzipped, three's own renderer 129.8KB with the scene reduced to three line draws, the WebGL2 module 2.3KB. The gate is 120KB. | The acceptance is a number, and no 3D library fits inside it. The subject is a wireframe lattice with one accent line — three buffers, one program, three draw calls — so a library was paying for features the hero does not use. Removing it also removed the "which library version" upgrade risk. |
| D98 | Hover metadata on a project card is a transform treatment, not an opacity fade: the accent rule scales in, the facts line lifts 2px, and the facts keep full contrast and stay in the document. | DESIGN_DIRECTION asks for "metadata fades in", but `muted` at 70% over `paper` measures about 3:1, below the 4.5:1 body-text floor. Dimming to satisfy the letter of the motion spec would break the contrast rule that outranks it, and hidden-on-hover facts are banned on touch. |
| D99 | Every motion layer reads one pure function, `motionCapability` (`src/lib/motion/capability.ts`, 11 boundary tests). An unreported `deviceMemory` or `hardwareConcurrency` passes the gate; the hero's frame monitor (below 45fps over 120 frames after a 1.5s warm-up) removes the canvas at runtime. The hero gate re-runs on the 1024px and reduced-motion media queries. | Unknown is not the same as slow: Safari and Firefox expose neither value, and excluding them would make the hero a Chrome-only feature. The resize listener was added after a live check found a desktop window dragged to 360px kept its canvas. |
| D100 | Lenis is imported as its own chunk inside `startScrollSystem`, so only a desktop pointer device that asked for smoothing downloads it. Navigation keys are mapped by the tested pure function `keyboardScrollDestination` and applied through Lenis with `immediate`, and a `scrollend` listener adopts native scrollbar and find-in-page jumps. | Verification found Home/PageUp pinned at the bottom with Lenis active: its stored target won over the browser's jump. A keyboard user must never be unable to scroll, and re-implementing the distances without a test would have been the same bug with extra steps. |
| D101 | `npm run check:bundle` (`scripts/bundle-budget.ts`) is the Stage 14 gate: it classifies built chunks by content marker, gzips them, fails above 120KB for the hero, and fails if any hero or motion chunk is referenced by the prerendered homepage HTML. | The acceptance is bytes and first paint, both invisible in source review. The script turns "gated so it never costs the sale" into a command that exits non-zero. |
| D102 | The hero headline is never animated. The poster is the first visual and the 3D layer fades in over it 300ms after paint; the reveal system starts below the hero. | DESIGN_DIRECTION lists a masked line reveal for the hero, but the H1 is the LCP element (D37). Animating it from opacity 0 would delay the largest paint on the page to protect a decoration. |

## Implementation rules learned in Stage 16

| ID | Rule | Why |
|---|---|---|
| D103 | Security headers ship from `next.config.ts`: a CSP with frame-ancestors 'none', object-src 'none', base-uri 'self', form-action 'self', frame-src 'none' and upgrade-insecure-requests, plus nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, HSTS in production and `poweredByHeader: false`. The CSP is nonce-less, so script-src allows 'unsafe-inline'. | A nonce has to be minted per request and injected during rendering, which forces every page to render dynamically and rules out the prerendered shells this site is built on. The residual risk is inline script execution; framing, objects, plugins, cross-origin scripts and cross-origin form posts stay blocked. |
| D104 | The Open Graph image is generated at `/og` from site constants, cached for a year, and referenced from `pageMetadata`; no image file is committed. | A file-convention image applied to the homepage segment only, and nested pages lost it once their own metadata set an `openGraph` object. One stable URL is inherited everywhere, and the card cannot drift from the wordmark or the tagline. |
| D105 | `npm run check:site` (`scripts/site-audit.mts`) is the Stage 16 gate. It checks a running server, not the configuration: titles, descriptions, canonicals, Open Graph, share image, the header set, robots.txt, sitemap.xml and every server-rendered internal link. | The acceptance asks for headers verified on a real response. A config-only check passes while the server sends nothing, and a broken link is only broken once it is requested. |
| D106 | The sitemap is read per request (`connection()`), always contains the static routes, and adds published case studies and articles when the read path answers. A database failure degrades it to the static set instead of failing the route. | Slugs change when content is published, so a build-time list would need a redeploy. The static pages must never be missing, so the database cannot be a hard dependency for the route to answer. |
| D107 | Vercel Web Analytics (D9) renders only when `VERCEL=1`, so no other host contacts a third party. | On Vercel the script and beacon are same-origin and the CSP allows them. Locally the component is absent, which keeps the console clean; the deployed behaviour is verified in Stage 17. |

## Implementation rules learned in Stage 17

| ID | Rule | Why |
|---|---|---|
| D108 | `npm run check:prod` (`scripts/prod-check.ts`, rules in the tested `src/lib/prod-env.ts`) is the production environment gate. It names the key that is wrong and never prints a value; blocking issues exit non-zero, warnings are launch decisions. | A missing `NEXT_PUBLIC_SITE_URL` or a localhost auth URL is invisible until canonicals point at the wrong origin, and a build can pass with a secret that will not survive a real deploy. The rules are pure and table-tested, so the gate cannot drift from the prose. |
| D109 | Stage 17 ships without a blob store: uploads stay on the filesystem driver and are recorded as a known gap. Vercel Blob is not implemented behind the two-function interface (D8, D89). | Public pages and enquiries do not depend on uploads. A blob driver that cannot be exercised without a Vercel account would be unverified code, which is worse than a documented, visible gap; the interface is ready for it. |

## Implementation rules learned in Stage 18

| ID | Rule | Why |
|---|---|---|
| D110 | The public design direction is D: the Osmo/Mobbin composition (floating pill nav, giant centred display, radial deck, soft frame, cropped wordmark) with AGA Media copy and blue. This supersedes the refusals in DESIGN_DIRECTION section 3 for the public site; `docs/DESIGN_DIRECTION_V2.md` is the governing document. | The owner judged the Stage 2 direction too quiet to sell the work. The references are now a deliberate composition target, not just a craft benchmark. The cost is originality: D will read as part of the same family as Osmo and Mobbin. |
| D111 | Content is visible by default on every page. Scroll reveals are an enhancement, never a gate: a section must never render at opacity 0 until JavaScript or scrolling releases it. | The live audit found eight homepage sections at opacity 0 and a full-page capture showing a blank page between hero and footer. A screenshot, a crawler or a fast scroll must see the content. |
| D112 | `SoftFrame` is the one D media primitive (sand shell, 20px inner clip, metadata over the image). A listing card renders a frame only when the project has a published image; with no image the card is typographic and the frame's skeleton branch is not shown on `/work`. On a case study the first image is the hero and the rest become the gallery, so an image never prints twice. | No project imagery exists yet, so a frame on every card would be five empty shells on a live page. The content rule is "a frame without a real screenshot shows a labelled skeleton" — the honest way to honour it while nothing exists is to omit the frame and keep the metadata visible, not to ship placeholders that look like work. |
| D113 | The site shell paints `bg-d-paper` on `main` rather than changing the `body` token. | `body` is shared with `/admin`, which is out of scope for D until after launch. Scoping the fix keeps the admin area byte-identical while header, content and footer share one surface. |
| D114 | A project cover may be a video: MP4 only, dimensions read from the `tkhd` box, and a poster still is mandatory. The listing, the deck and any card show the poster with a mono "Video" chip; anywhere a video renders it plays muted on loop with `playsInline`, `preload="metadata"` and no native controls, pausing when it leaves the viewport. `project_media.poster_path` holds the still (migration 0005). | Two of the five supplied covers are screen recordings. A player without a poster is a black box until it loads. The cover is a moving still, not something a visitor scrubs, so it only ever runs muted, looping and in view, and falls back to the poster for reduced-motion and data-saver visitors; a still keeps the index as cheap as it was. The `tkhd` reader was checked against Chromium's own decode of both real files (1898x940, 1894x940). |
| D115 | Video covers are compressed before they ship: `npm run media:compress` re-encodes to 1280px wide H.264, CRF 26, no audio, `+faststart`, keeping the original under `assets-inbox/originals/`. Covers then autoplay: muted, looped, inline, only while on screen, and never for `prefers-reduced-motion` or a data-saver connection, where the poster stays. | 9.13MB and 8.52MB for ten seconds is unusable on a phone. Compressed they are 0.91MB and 0.24MB, so two autoplaying covers cost less than one photograph and the first frame is always instant. Muting is not a preference — it is the condition every browser sets for autoplay. |
| D116 | The public canvas is white. `d-paper` is `#ffffff`, bands use `d-wash` `#f6f5f2`, cards `d-surface` `#fbfaf8`, frames `d-sand` `#eceae5`. Blue is now a surface, not only a link: primary buttons, the active filter, the CTA panels, focus rings, bullets and hover borders. | The owner asked for Mobbin's predominantly white page with more of AGA's blue. Keeping white cards on a white page with hairlines alone read as flat, so cards carry the faintest warm tint instead of a shadow, and each section still has one clear edge. |
| D117 | Reveals are scroll-driven CSS (`animation-timeline: view()`), translating 24px and never fading; card hover lifts 4px with a blue border; the footer wordmark keeps its GSAP parallax. GSAP does not animate reveals, and no reveal writes a class or style onto an element. | A fade drops text to low contrast for the length of the animation — axe flagged six nodes mid-reveal — and both GSAP's inline styles and an observer's attribute produced a hydration mismatch on `/work`, where the list streams inside Suspense. Scroll-driven CSS has neither problem, and where it is unsupported the content is simply already in place. |
| D118 | The enquiry's "Industry or sector" is a dropdown of fifteen curated sectors, validated server-side against the same list; free text is refused. | Sector is the field that makes enquiries comparable and routable, and free text produced an unsearchable column. The list is drawn from the studio's own vocabulary, including every industry on a published project, and "Something else" keeps the door open. |
| D119 | The WebGL hero is retired with direction D. `src/components/home/` (13 files), `lib/motion/lattice.ts`, `mat4.ts`, `pulse.ts` and the two test files that covered them are deleted, and `check:bundle` now gates the motion chunk's size and Lenis's separation instead of a hero that no longer ships. | The D homepage answers the first screen with a statement and a radial deck (D110/D111), so nothing imported the hero and the gate failed on a chunk that could not exist. Dead code that still has tests is the most convincing kind of lie: the suite stays green while the feature is unreachable. The gate now fails if the motion chunk disappears, so it cannot pass by measuring nothing. |
| D120 | Every public route is direction D. Stage 18C restyles the solutions index and its four category pages, about, and the insights index and article; 18D restyles the assessment. Admin keeps the Stage-4 primitives until after launch. | The D shell already wrapped those pages, so the last four routes were D chrome around Stage-4 bodies: the same words, two systems of spacing, type and blue. The article body was restyled with them, so a published article reads as one page rather than a D header over an old template. |
| D121 | The seven project media files are force-added to git even though `public/uploads/` is ignored, and the ignore rule stays for future runtime uploads. | Production has no blob store yet, so a build that ships without those files serves seven broken image paths, and the case studies are the site's main proof. Force-adding today's imported covers makes the deploy honest now; the blob store is still required before an admin upload in production can persist. |

