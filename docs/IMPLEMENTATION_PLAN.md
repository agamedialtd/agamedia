# AGA Media — Implementation Plan

**Status:** approved 16 Dec 2026 · Stage 0–13 complete · Stage 14 complete: the hero's 3D lattice is hand-written WebGL2 (D97), the reveal system is GSAP + ScrollTrigger with Lenis smoothed only on desktop pointer devices (D100), and every layer sits behind one tested capability gate. Measured on the 18 Dec 2026 build: hero layer 2.3KB gzipped against a 120KB budget, motion system 44.0KB, Lenis 6.1KB in its own chunk, and none of them in the homepage's first paint. Stage 15 complete: the business assessment is a client-only weighted map over the four published categories, with every answer combination unit-tested and results shown before any contact request (D19 satisfied). Stage 16 complete: every public route carries a title, description, canonical, Open Graph object and generated share card, JSON-LD describes the studio and its articles, sitemap.xml and robots.txt ship, the security header set is verified on real responses, and axe reports zero violations. Stage 17 in progress: the runbook, handover, production preflight and an end-to-end enquiry check exist and are verified against the production build; the deployment itself waits on a Vercel project, a production Neon branch and the domain (D16). Preview content is inserted only by `npm run db:demo` and must be cleared with `npm run db:demo:clear` before launch
**Companion docs:** `PRODUCT_BLUEPRINT.md` (product spec) · `DESIGN_DIRECTION.md` (visual system) · `DECISIONS.md` (decision register) · `ASSETS.md` (content drop-off)

---

## 1. How we work

Every stage follows the same loop and nothing else:

1. Read the stage scope.
2. Implement only that scope.
3. Run the repo checks: `npm run lint` -> `npm run typecheck` -> `npm run test` -> `npm run build`.
4. Pass the stage acceptance criteria and the browser check at **360px and 1440px** (console errors, horizontal overflow, focus visible, reduced motion).
5. `git commit` with a scoped message.
6. Write a short handover: completed, files touched, decisions made, open issues, next stage.

Rules that are not negotiable:

- One stage per task. No stage starts until the previous stage passes.
- Never publish invented numbers, outcomes, testimonials, team members or prices.
- Anything that cannot be verified stays unpublished, and the section hides itself rather than showing a placeholder.
- Every animation has a reduced-motion branch. Every interactive element is keyboard reachable.
- Secrets live in `.env.local` and Vercel env only. Never in code, never in git, never in a screenshot.
- If a decision in `DECISIONS.md` needs to change, it changes there first, with the reason.

---

## 2. Technical baseline

Verified against npm on 16 Dec 2026 (snapshot, re-check before scaffolding):

| Area | Choice | Version | Note |
|---|---|---|---|
| Framework | Next.js App Router | 16.5.2 | Server Components + Server Actions |
| Language | TypeScript | 5.x | strict mode |
| UI runtime | React | 19.3.1 | ships with Next 16 |
| Styling | Tailwind CSS | 4.3.5 | CSS-first tokens via `@theme`, no JS config |
| Database | Neon Postgres | - | dev branch + production branch |
| ORM | Drizzle ORM / Kit | 0.45.4 / 0.31.11 | migrations committed to git |
| DB driver | @neondatabase/serverless | 1.2.2 | pooled HTTP driver |
| Validation | Zod | 4.6.7 | one schema shared by client and server |
| Animation | GSAP + ScrollTrigger | 3.15.1 | the only motion library |
| Smooth scroll | Lenis | 1.3.31 | own chunk, desktop pointer devices only (D100) |
| 3D | WebGL2, hand-written | - | hero only, lazily loaded (D97: no 3D library fits the budget) |
| Auth | decided at Stage 11 spike | - | Better Auth (stable) is the default proposal |
| Hosting | Vercel | - | preview + production |

Deliberately absent: Framer Motion, Motion One, Vanta, Swiper, a component-kit dependency, a general-purpose CMS, and any 3D or animation library beyond GSAP (D97, D100).

Node: local machine has v26.15.0. `engines` will be pinned to `>=22 <27` and the first production build is validated before UI work begins.

---

## 3. Stage map

| Stage | Name | Blueprint phase | Ships |
|---|---|---|---|
| 0 | Foundation | 0 | repo, docs, decision register, asset inbox |
| 1 | Scaffold | 1 | Next.js + TS + Tailwind, checks wired, health route |
| 2 | Design system | 2 | tokens + primitives + internal style guide route |
| 3 | Shell | 3 | header, mobile nav, footer, skip link |
| 4 | Homepage | 3 | all 10 sections, real copy, no 3D yet |
| 5 | Data layer | 1 | Neon schema, migrations, seed |
| 6 | Content read path | 4 | published-only repositories + caching |
| 7 | Portfolio | 4 | /work + 5 case studies |
| 8 | Testimonials | 5 | reusable, permission-gated |
| 9 | Solutions | 5 | /solutions + 4 categories |
| 10 | About + Insights | 3 | founder page, article index/template |
| 11 | Auth spike + discovery form | 6, 7 | native enquiry system |
| 12 | Admin dashboard + enquiries | 7 | protected pipeline management |
| 13 | Content management | 8 | project/testimonial/article CRUD |
| 14 | Visual experience | 9 | 3D hero, GSAP scroll, Lenis, cursor |
| 15 | Business assessment | 10 | optional diagnostic |
| 16 | SEO, security, QA | 11 | launch hygiene |
| 17 | Deploy + handover | 12 | live site + runbook |
---

## 4. Stages

### Stage 0 — Foundation

**Objective:** a trustworthy repository and a written contract before any code.

Scope: `git init` inside the project folder only · `.gitignore` (dependencies, build, env, asset inbox, tool output) · `README.md` · this plan · design direction · decision register · asset drop-off guide · `assets-inbox/` folder skeleton.

Acceptance
- [ ] Git repository root is the project folder, not Desktop or a parent folder.
- [ ] `node_modules`, `.next`, `.env*` and `assets-inbox/` are ignored; a test file in `.env.local` does not appear in `git status`.
- [ ] Docs describe the approved direction, the decisions and the stage order.
- [ ] No application code, no dependencies, no configuration invented yet.

Verification: `git status --short`, `git check-ignore -v .env.local node_modules assets-inbox`, manual read of the docs.

---

### Stage 1 — Scaffold

**Objective:** a running, buildable Next.js application with checks wired.

Scope: `create-next-app` (TypeScript, App Router, Tailwind 4, ESLint, `src/`, `@/*`) · scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test` · Vitest · `engines` pin · root `layout.tsx` with fonts wired (no visual design yet) · `/api/health` returning app + db status (dev only) · error, not-found, loading routes.

Acceptance
- [ ] `npm run dev` serves 200 at `localhost:3000` with a clean console.
- [ ] `npm run build` completes with no errors and no TypeScript errors.
- [ ] `npm run lint` and `npm run typecheck` are clean.
- [ ] No secret is present in any committed file.

Verification: run all four scripts, Playwright load at 1440 and 360, confirm console is clean.

---

### Stage 2 — Design system

**Objective:** the reusable visual foundation from `DESIGN_DIRECTION.md`.

Scope: `@theme` tokens (colour, type scale, spacing, radii, motion, breakpoints) · fonts via `next/font` (Instrument Sans + Geist Mono) · primitives: Container, Grid, Section, SectionLabel, Button (3 variants x 4 states), ArrowLink, Tag, MediaFrame, Accordion, Field/Input/Textarea/Select/Checkbox/RadioCard · internal `/design-system` route (noindex, `no-store`) rendering every token and state.

Acceptance
- [ ] Every token and component state is visible on `/design-system`.
- [ ] Focus is visible on every interactive element; contrast is 4.5:1 for text and 3:1 for large text.
- [ ] 360 / 768 / 1440 render without horizontal overflow or overlap.
- [ ] No animation beyond hover and focus feedback in this stage.

Verification: Playwright screenshots at three widths, keyboard tab pass, recorded contrast values, axe scan on the style guide.

---

### Stage 3 — Shell

**Objective:** navigation and footer that never break.

Scope: sticky hairline header with logo slot + desktop nav + single CTA · mobile dialog nav (focus trap, background inert, scroll lock, Escape, focus return) · footer with sitemap columns, legal row, oversized wordmark slot · skip link · active-route state.

Acceptance
- [x] All six primary routes reachable from desktop and mobile navigation.
- [x] Mobile menu fully operable by keyboard and screen reader.
- [x] Touch targets >= 44px; no layout shift on load; header does not trap or cover focus.
- [x] Reduced-motion: no open/close animation, state still changes.

Verification: Playwright at 360 and 1440, keyboard walk, axe scan, scroll-to-bottom check for a hidden contact affordance.

---

### Stage 4 — Homepage

**Objective:** the full conversion story, motion-free and content-real.

Scope: all ten blueprint sections · hero text + static poster only · credibility strip · three business challenges · four solutions · selected work grid (from the seed content module) · testimonials slot (hidden until Stage 8) · approach (Discover / Strategise / Build / Optimise) · about excerpt · insights (hidden until three articles are published) · final CTA.

Acceptance
- [x] Hero headline is server-rendered and is the largest contentful paint element.
- [x] Every section has one clear purpose; no invented statistics, logos or claims.
- [x] Sections with no verified content are absent, not empty.
- [x] No horizontal overflow at 360; typography hierarchy is legible at 320.
- [x] Copy passes the brand-voice rules in the blueprint section 1.5.

Verification: build, Playwright at 360 and 1440, content checklist, Lighthouse mobile run recorded as a snapshot.

---

### Stage 5 — Data layer

**Objective:** the schema from blueprint section 9.2, applied and reproducible.

Scope: Neon project + `dev` branch (owner: user, Cline supplies exact steps) · Drizzle schema for `admin_user`, `project`, `project_media`, `testimonial`, `service`, `enquiry`, `enquiry_answer`, `enquiry_note`, `article`, `media_asset` · foreign keys, indexes, `created_at` / `updated_at` · migration files committed · idempotent seed for the five confirmed projects, all with `status = draft`.

Acceptance
- [x] Migration applies cleanly to a fresh branch and is re-runnable.
- [x] Seed can run twice without duplicating rows.
- [x] Connection uses the pooled serverless driver and never reaches the client bundle.
- [x] `/api/health` reports database connectivity without leaking connection details.

Verification: `drizzle-kit generate` + `migrate`, seed twice, health check, `grep` the client bundle for connection strings.

---

### Stage 6 — Content read path

**Objective:** public pages read content through one server-side layer that cannot leak drafts.

Scope: repository functions (`getPublishedProjects`, `getProjectBySlug`, `getPublishedTestimonials`, `getPublishedArticles`) · published-and-permitted filters baked in · `revalidateTag` caching · typed view models.

Acceptance
- [x] No repository returns a draft, archived or unapproved record to a public route.
- [x] Requesting a draft slug returns 404, not a preview.
- [x] Unit tests cover the filters.

Verification: unit tests, manual draft-slug request, `npm run build` output review.

---

### Stage 7 — Portfolio and case studies

**Objective:** the trust engine of the site.

Scope: `/work` listing with category filter · card variants (large media, compact row, list row) · `/work/[slug]` with the sixteen-part template, optional sections omitted when data is absent · related projects · next-project navigation · `notFound()` for unpublished · optimised images with explicit dimensions.

Acceptance
- [x] All five confirmed projects have a unique URL and correct metadata.
- [x] Only verified fields render; missing sections disappear rather than showing empty headings.
- [x] Projects are not all presented as the same laptop mockup.
- [ ] Images are responsive, lazily loaded and sized near their rendered dimension.

Verification: link crawl, screenshots of each case study at 360 and 1440, Lighthouse on two projects.

---

### Stage 8 — Testimonials

**Objective:** social proof that cannot be published without permission.

Scope: testimonial component (single-object layout) · association to project, service or brand · permission and publication gate · homepage / case-study / solution placements.

Acceptance
- [x] A testimonial with `permission_status != approved` or unpublished never renders anywhere.
- [x] Author name, role, organisation and related project display correctly when present.
- [x] Layout holds with a long quote and with no photograph.

Verification: seeded unapproved record must not appear; unit test on the gate; visual check with extreme content.

---

### Stage 9 — Solutions

**Objective:** four strong category pages, not twenty thin ones.

Scope: `/solutions` index · `/solutions/market-entry`, `/digital-products`, `/business-systems`, `/market-visibility` from one template · problem, audience, deliverables, process, what the client receives, related projects, related testimonial, pricing approach, CTA.

Acceptance
- [x] Every page answers the nine blueprint questions.
- [x] No price figures are published; only the pricing approach.
- [x] Internal links to work and enquiry are present and correct.

Verification: content checklist per page, screenshots, link crawl.

---

### Stage 10 — About and Insights

**Objective:** make the business feel real and start the evidence engine.

Scope: `/about` (philosophy, approach to technology, founder, genuine photograph, experience, values) · `/insights` index + `/insights/[slug]` article template with safe content rendering · honest empty state.

Acceptance
- [x] Nothing implies a large internal team or an invented history.
- [x] Empty insights index is designed, not broken.
- [x] Article content renders from a restricted subset (no raw HTML injection).

Verification: screenshots, seeded article render, XSS attempt through the content field.
---

### Stage 11 — Auth spike, then discovery form

**Objective:** replace the Google Form with a native enquiry system behind a validated auth choice.

Part A, auth spike (time-boxed): compare Better Auth (self-hosted, Drizzle adapter, stable) against Neon Auth (0.7.0-beta). Criteria: session cookie hardening, middleware/proxy support on Next 16, schema ownership, upgrade risk, admin-only login. Record the outcome in `DECISIONS.md` before writing the form.

Part B, the form: five steps (Contact, Business, Situation, Need, Outcome and budget) · conditional branches inside steps · one Zod schema shared by client and server · review before submit · Server Action with honeypot, submission time-trap, per-IP and per-identity rate limit · reference generator `AGA-YYMM-XXXX` · confirmation state · admin notification row.

Acceptance
- [x] Completable one-handed on a 360px screen; progress and back-navigation always available.
- [x] Invalid payloads rejected server-side; error messages are specific and announced via `aria-live`.
- [x] A valid submission writes the enquiry, its answers and a reference, then shows confirmation.
- [x] The sixth request in a minute returns 429.
- [x] No personal data appears in logs or client-visible errors.
- [x] Budget questions are optional and never block submission.

Verification: unit tests for schema, branch logic and reference generation with injected clock and randomness; Playwright happy path and two invalid paths; direct database assertion.

---

### Stage 12 — Admin dashboard and enquiry management

Scope: `/admin` behind server-side session checks · dashboard counters (total, new, reviewing, qualified, published projects, published testimonials) · enquiry table with search, service and date filters, pagination · detail view · eight-state pipeline with timestamped transitions · private notes · archive.

Acceptance
- [x] Unauthenticated requests redirect with no data rendered or flashed.
- [x] Every mutation re-checks the session server-side, not just the layout.
- [x] Status history records who and when.
- [x] Notes never appear in a public payload.
- [x] Tables remain usable at 360 (stacked rows, no horizontal scroll trap).

Verification: unauthenticated request returns a redirect; forged POST without a session returns 401; Playwright auth flow; database assertions.

---

### Stage 13 — Content management

Scope: project, testimonial and article CRUD · media upload with type and size validation · publish and unpublish · display order · featured flags · storage decision from the spike recorded in `DECISIONS.md`.

Acceptance
- [x] Publishing in admin changes the public page after revalidation.
- [x] Unpublished content stays private.
- [x] Uploads are validated by MIME type and size server-side; no orphaned files.
- [x] Destructive actions require confirmation and are never one-click irrecoverable.

Verification: end-to-end create-publish-view-unpublish cycle; invalid upload rejection; orphan check.

---

### Stage 14 — Visual experience

**Objective:** the approved creative layer, gated so it never costs the sale.

Scope: WebGL2 hero (structure arranged in space, scroll-scrubbed) · GSAP scroll system (one context per page, reveal batching) · Lenis smoothing · project card hover metadata · footer wordmark parallax · optional cursor affordance on portfolio only.

Gates: no WebGL under 1024px, when `prefers-reduced-motion: reduce`, when `navigator.deviceMemory < 4`, or when `saveData` is set. Poster fallback always present.

Acceptance
- [x] Hero adds no more than 120KB gzipped JavaScript on desktop and 0KB on gated devices.
- [x] Largest contentful paint is unchanged from Stage 4.
- [x] `prefers-reduced-motion: reduce` produces identical content with zero animation and no smooth scrolling.
- [x] No scroll hijacking; scrollbar position stays truthful; keyboard navigation unaffected.
- [x] Motion uses transform and opacity only, at or under 300ms except the ceremonial hero.

Verification: Playwright with `reducedMotion: reduce`, bundle report, frame timing during scroll, screenshots before and after.

Shipped: `MotionRoot` (site layout) runs the gate and imports `scroll-system` only when it opens; `HeroVisual` keeps the poster as the base layer and imports `HeroScene` 300ms after paint; the lattice geometry lives in `src/lib/motion/lattice.ts`, the projection in `mat4.ts`. `Section`/`SectionLabel` carry `data-reveal`/`data-rule`, the footer wordmark carries `data-wordmark`, and `PortfolioCursor` mounts on `/work` only. `npm run check:bundle` is the repeatable budget report.

Verified 18 Dec 2026 on the production build: 243 tests pass; `check:bundle` reports 2.3KB hero, 44.0KB motion, 6.1KB Lenis, and no motion or WebGL chunk in the homepage's first paint; Playwright at 1440 and 360 with `reducedMotion: reduce` — no console errors, no horizontal overflow, focus rings visible, canvas absent at 360 and under reduced motion, Home/End/PageUp/PageDown/Arrow keys move the page with Lenis active, and space or arrows typed in a form field stay in the field. Not verified: real-device frame timing (the automation window renders at roughly 1fps, so the frame-budget collapse was code-reviewed rather than observed) and Lighthouse.

---

### Stage 15 — Business problem assessment (optional, droppable)

Scope: problem selection · two or three follow-ups · deterministic recommendation map to the four categories · results without contact capture · optional hand-off into the enquiry form.

Acceptance
- [x] Recommendations derive from answers and are unit-tested.
- [x] No audit or diagnostic claims; language stays preliminary.
- [x] Results visible before any contact request.

Verification: table-driven tests over every answer combination; Playwright run.

Shipped: `/assessment` renders `Assessment`, a client-only flow (problem → three follow-ups → result) with no Server Action, no storage and no contact capture. The questions and their weights live in `src/content/assessment.ts`, the deterministic scorer and its reasons in `src/lib/assessment.ts`, and ties resolve to the order the categories are published. The optional hand-off links to `/start-a-project?focus=<category>`; the discovery form reads that value only when the visitor reaches the need step and only fills empty selections, so it can never overwrite answers already given. Entry points sit on the homepage challenge section and the solutions index.

Verified 22 Dec 2026 on the production build: `lint`, `typecheck` and `build` clean; 268 tests pass in 29 files, 25 of them new, including an exhaustive walk of every answer combination of every problem (determinism, score ordering, all four categories reachable, and reasons that quote only a selected answer). Playwright at 1440 and 360 with `reducedMotion: reduce`: clean console after a fresh load, no horizontal overflow (a 345px document in a 360px window), focus moves to each new question and to the result, the `?focus=market-entry` hand-off checks Brand identity and Website, and the same form without a query starts with nothing selected. Not verified: Lighthouse (Stage 16) and real-device rendering; the automation window is the only browser used.

---

### Stage 16 — SEO, security, quality

Scope: titles, descriptions, canonical, Open Graph, JSON-LD, sitemap, robots · security headers (CSP with `frame-ancestors none`, nosniff, Referrer-Policy, Permissions-Policy, no powered-by) · analytics choice · accessibility audit · broken-link crawl · 360 / 768 / 1440 pass.

Acceptance
- [x] No route missing a title or description.
- [x] Headers verified on a real response, not just in config.
- [x] Zero critical axe findings; no horizontal overflow anywhere.
- [x] Every primary route reachable within two taps from the homepage on mobile.

Verification: curl for headers, axe run per route, link crawl, Lighthouse snapshot recorded with a date.

Shipped: `src/lib/metadata.ts` gives every public page one canonical, Open Graph and Twitter shape, with a generated share card at `/og`; `src/lib/structured-data.ts` adds Organization and WebSite to the public layout and Article JSON-LD to every article; `src/app/sitemap.ts` is read per request, always contains the static routes and adds published case studies and articles; `src/app/robots.ts` ships the crawl rules; `next.config.ts` sends the header set with `poweredByHeader: false`; `npm run check:site` (`scripts/site-audit.mts`) audits a running server. Vercel Web Analytics (D9) renders only on Vercel.

Verified 22 Dec 2026 on the production build (`npm run build` then `npm run start`): lint, typecheck and build clean; 283 tests pass in 31 files. `npm run check:site` passes across 11 public routes: 19 sitemap URLs all answer 200, 19 server-rendered internal links resolve, the admin gate redirects to sign-in, the style guide is a 404 in production, an unknown path is a 404, and every response carries the CSP, nosniff, X-Frame-Options, Referrer-Policy and Permissions-Policy with no `X-Powered-By` (confirmed with `curl -I`, which also shows HSTS). axe-core 4.14.1, run in the browser, reports zero violations on all 11 public routes, the admin sign-in page, a case study and an article at 1440, and on the homepage, the assessment and the enquiry form at 360. At 360, 768 and 1440 there is no horizontal overflow and no console error across eight routes; focus rings are visible on the skip link and the wordmark; reduced motion leaves no canvas, no motion attribute and a static page. Two accessibility defects were found and fixed: the wordmark aria-label did not contain its visible text (the lockup now carries a real space), and project card headings went from H1 to H3 on the work index (cards are H2 now, valid under the section headings that also contain them). Not verified: Lighthouse is not installed here, and HSTS is configured but cannot be observed over a local HTTP origin, which is Stage 17 work. One build attempt failed on a transient Neon fetch error and the immediate retry passed, which is the documented build-time dependency on the database.

---

### Stage 17 — Deploy and handover

Scope: Vercel project · production Neon branch · environment variables · admin account creation · domain and HTTPS · runbook (deploy, migrate, backup, restore, rotate secrets) · handover document.

Acceptance
- [ ] Domain serves over HTTPS; form writes to production.
- [ ] Admin login works and is rate-limited.
- [ ] No development credentials exist in production.
- [ ] Backup and restore procedure is written and has been tested once.

Verification: production walkthrough of every primary route and one full enquiry; restore rehearsal on a branch.

Blocked on external access (22 Dec 2026): there is no Vercel project or CLI session, no production Neon branch, no domain (D16) and no blob store in this environment. None of these can be produced by code, and none has been faked: the four acceptance items stay unchecked.

Prepared: `docs/RUNBOOK.md` (deploy, migrations, administrator provisioning, release checklist, backups, restore rehearsal, rotation, rollback, monitoring, known gaps) and `docs/HANDOVER.md`; `npm run check:prod` (`scripts/prod-check.ts` plus the tested `src/lib/prod-env.ts`) fails a production environment that is missing a key, uses a local or non-HTTPS origin, a short or placeholder secret, or a local database; `check:site --enquiry` posts one real enquiry through `/api/enquiry` and prints the reference, with `db:enquiry:clear` removing it. Verified 22 Dec 2026 against the production build: the preflight refused a development environment with 4 blocking issues and passed a production-shaped one with 1 warning; `check:site --enquiry` wrote one enquiry and `db:enquiry:clear` removed it, leaving 0 rows; 292 tests pass in 32 files.

Not performed: the deployment itself, a real HTTPS response, an admin login on production, the WAF rules, and the restore rehearsal. The procedure for each is written down; each is unverified until the accounts exist.
---

### Stage 18 — Direction D restyle (public site)

**Objective:** replace the Stage 2 visual layer with direction D (Osmo/Mobbin composition, AGA copy and blue), keeping the backend, content rules and tests untouched. Governing document: `DESIGN_DIRECTION_V2.md`; decisions D110 and D111.

Scope: token layer · shell (pill nav, footer wordmark) · every public page · reveal made additive, never a gate · admin left as-is until after launch.

Acceptance
- [x] 18A — direction recorded, D tokens added, pill-nav shell and homepage rebuilt, section content visible without scrolling.
- [x] 18B — work index and case-study template.
- [x] 18C — solutions index and four category pages, about, insights index and article.
- [x] 18D — start-a-project and assessment.
- [x] 18E — axe, overflow, reduced motion, `check:site`, build and deploy.

Verified 23 Dec 2026 (18A): homepage at 360 and 1440 — no horizontal overflow, no section below 0.9 opacity, axe 0 violations; lint, typecheck and build clean. The homepage now shows the pill nav, the radial deck of the five completed projects, the four solution cards, the completed-project rows, the quote (when a testimonial is published), the approach rows, the studio statement, the insights (once three articles exist) and the CTA. Not yet converted: solutions, about, insights, start, assessment — they keep their Stage 4 layouts under the new shell until 18C–18D.

Verified 23 Dec 2026 (18B): lint, typecheck, 292 tests in 32 files and `next build` clean; `check:site` passed 11 public routes, 19 sitemap URLs and 19 internal links against the production build; `/work` and `/work/noc-voting-platform` at 1440 and 360 — no horizontal overflow (1425 ≤ 1440, 345 ≤ 360), 0 console errors, axe 0 violations on both widths, focus ring visible on the filter pills, and no element below 0.9 opacity under `prefers-reduced-motion`. The index now reads as pills, a published count and a two-column card grid; the case study as a centred title, a facts card, an editorial body, scope, outcomes, quote, next project and the D CTA panel. The five projects on `/work` are the sample records written by `npm run db:demo` (D56) — the development database is in preview state, so the grid renders cards, not frames: no project imagery exists in `public/`, and the frame path waits on real screenshots (D112).

Not verified: the empty-state branch of `/work` against a seeded database, a gallery beyond the cover image, and any published record that carries verified outcomes, a testimonial and related work at once. The `.playwright-mcp` captures are local artefacts, not committed.

Verified 23 Dec 2026 (18B cover intake): the five supplied covers are imported with `npm run db:media:import` — three PNG/JPEG stills and two MP4 screen recordings with poster stills (`project_media.poster_path`, migration 0005, D114). `db:media` reports 7 files on disk, 7 asset rows, 5 project media rows, 7 referenced, 0 orphans, 0 missing. On the production build: `/work` renders 5 cards, 5 stills and 2 "Video" chips; `/work/noc-voting-platform` and `/work/rccg-rehoboth-centre` play in place with native controls, no autoplay, and advanced 0.5s and 0.6s respectively during the check; `/work/goshbeth` shows its still at 1075x605; 33 test files and 311 tests pass; `check:site` passes 11 routes, 19 sitemap URLs and 19 links; axe reports 0 violations at 1440 and 360; no horizontal overflow at 360 (345 <= 360).

Four intake facts worth keeping: `okoiya/01-cover.png` is a JPEG whose name says `.png` — the importer trusts the bytes, stores it as `.jpg` and prints the rename; the two MP4s are 9.13MB and 8.52MB at 1898x940 and 1894x940, so a 16:9 frame crops about 11% of their width; the NOC poster (taken at 0.25s) still shows the recording's mouse pointer; the Lush Hairs still is a Christmas campaign and will date. The posters were extracted from the files themselves with Chromium (seek, capture) because no encoder is installed.

Verified 24 Dec 2026 (18B visual pass): canvas set to white with `d-wash` bands and `d-surface` cards, blue promoted to primary buttons, the active filter, both CTA panels, focus rings, bullets and hover borders (D116); scroll reveals, card hover lift, image zoom and the wordmark parallax are on every D page, with reveals driven by scroll-driven CSS and never fading (D117); video covers compressed from 9.13MB and 8.52MB to 0.91MB and 0.24MB and now autoplay muted, looped and in view only (D115); the enquiry's sector is a fifteen-option dropdown validated server-side (D118). On the production build: axe 0 violations on `/`, `/work`, `/work/noc-voting-platform` and `/start-a-project` at 1440 and 360; no horizontal overflow (345 <= 360); 0 console errors after replacing the JS reveal (the GSAP and observer versions both logged a hydration mismatch on `/work`); both covers play in the index and the case study; 33 test files and 313 tests pass; `check:site` passes 11 routes, 19 sitemap URLs and 19 links.

Not verified: reveal motion in Firefox and Safari (both without `animation-timeline` today, so they show the final position), autoplay on a real phone, and the form's new sector list against a real submission.

Verified 24 Dec 2026 (18C–18E): the last four public routes are direction D — the solutions index and its four category pages, about, the insights index and article (with the article body restyled, D120), and the assessment. The WebGL hero is retired (D119), so `src/components/home/`, `lib/motion/lattice.ts`, `mat4.ts` and `pulse.ts` are gone and `check:bundle` now gates the motion chunk. On the production build: lint, typecheck and `next build` clean; **301 tests pass in 31 files** (12 fewer, because the lattice and matrix tests covered the deleted hero); `check:bundle` passes — motion 43.9KB gzip against a 120KB gate, Lenis 6.1KB in its own chunk, neither referenced by the prerendered homepage; `check:site` passes 11 routes, 19 sitemap URLs and 19 links; axe reports **0 violations** on `/solutions`, `/solutions/market-entry`, `/about`, `/insights`, `/start-a-project` and `/assessment` at 1440 and 360, with 0 horizontal overflow and 0 console errors at both widths; under `prefers-reduced-motion: reduce` no element renders below 0.9 opacity.

Not verified: the assessment's full answer path in a browser (its 25 tests cover every combination), and the article template against a published record — the development database is in preview state, so `/insights` shows its empty state.

Deployed 24 Dec 2026 (18E): pushed `af31cbe` to `origin/main`, which the Vercel Git integration built and promoted to production on project `agamedia-21as` (https://agamedia-21as.vercel.app). Checked live: `/`, `/work`, `/solutions/market-entry`, `/about`, `/assessment` and `/og` all 200; the seven project media files, both brand lockups, `favicon.ico` and `icon.png` all 200 (the force-add in D121 was necessary — nothing under `public/uploads/` ships otherwise); both video covers on `/work` reach `readyState` 4 with `controls` absent, one playing and one paused below the fold.

Still external: the domain itself (D16), the production Neon branch, and the blob store that an admin upload needs (RUNBOOK item 7). `npm run check:prod` has not been run because no `.env.production.local` exists in the working copy.

Verified 24 Dec 2026 (18F media intake): the founder portrait and a second round of project captures were supplied. `db:media:import --force` replaced the five covers and wrote 21 media rows from 25 files, so every project now carries its cover plus 2–4 more captures, including two phone recordings whose poster stills were extracted from the compressed files with `ffmpeg-static` (0.28MB and 0.79MB). `db:media` reports 25 files on disk, 25 asset rows, 21 project media rows, 0 orphans, 0 missing. The homepage deck now reads published projects and shows each cover, two of them as video (D122); a case-study gallery frame takes the capture's own shape (D123); the founder portrait is placed at `public/images/team/founder-portrait.png` (451x451) for the About page. On the production build: lint, typecheck and `next build` clean; 301 tests in 31 files; `check:bundle` motion 43.9KB gzip against the 120KB gate with Lenis 6.1KB in its own chunk, neither in the homepage's first paint; `check:site` 11 routes, 19 sitemap URLs and 19 links. In the browser: `/` and `/work/noc-voting-platform` at 1440 and 360 — 0 console errors, no horizontal overflow (1425 ≤ 1440, 345 ≤ 360), 5 deck cards all carrying media, gallery frames at the captures' own ratios (567x282 and 395x855 at 1440) and no element below 0.9 opacity under `prefers-reduced-motion`, where 0 videos render.

Verified 27 Dec 2026 (founder section): `src/content/about.ts` carries Ayomide Aladegbaye's own words — role, the line "Building beyond the brief.", four story paragraphs and four experience lines — with the supplied portrait at 451x451. On `/about` at 1440 and 360: name, role, motto, the story and all four experience lines render, the portrait is 434x434 and 303x303, 0 console errors, no horizontal overflow (1425 ≤ 1440, 345 ≤ 360). `values` is still empty, so that block stays hidden.

Not verified: `assets-inbox/work/rccg-rehoboth-centre/02-about-poster.png` has no video beside it, so the importer skipped it; the Lush Hairs cover is still the Christmas campaign (D114 note); the case-study copy above the images is still preview text; and the alt text for the two phone recordings describes the recording rather than naming its screens.

Verified 27 Dec 2026 (reduced-motion easing, D124): the global guard in `globals.css` now restricts `transition-property` to opacity, colour, background, border, shadow, outline, text-decoration, fill and stroke at 140ms instead of collapsing every transition to 0.01ms. In the browser with `prefers-reduced-motion: reduce` on `/work`: computed `transition-property` on a card is that list at `0.14s`, a hovered card reports `transform: none`, `data-motion` is absent so no reveal or Lenis runs, and 0 videos render; with no preference the rules do not apply at all. Lint and `next build` clean.

Verified 28 Dec 2026 (D125 motion pass): the deck, the case-study scrub and the nav compression all ship. With no preference, the five deck cards run `deck-settle` at 620ms with 70ms stagger outward from the centre card; on a case study the cover animates `scale` 1.0158 → 1.03 as it passes and returns to 1.0158 when scrolled back, while the facts card runs `translateY` 14px → 0 → 14px; the pill measures 48px at rest, 40px past 48px of scroll, stays at 40px at 20px and returns to 48px below 8px, and the wordmark reaches `scale: 0.94` on a `transform, translate, scale, rotate` transition. Under `prefers-reduced-motion: reduce` on `/` and the case study: all five cards report `animation-name: none`, both scrub targets report `none` and `transform: none`, 0 videos and 0 elements below 0.9 opacity, while the nav still compresses as an instant state change. At 360: no horizontal overflow (345 ≤ 360), 5 deck cards, nav 48 → 40. Lint, typecheck, `next build` clean; 301 tests in 31 files; `check:bundle` unchanged at 43.9KB gzip with Lenis separate and out of first paint; `check:site` 11 routes, 19 sitemap URLs, 19 links.

Verified 28 Dec 2026 (D126 second motion pass): display headings run `reveal-mask` with `clip-path` `inset(72% 0 0 0)` at the edge of the viewport and `inset(0)` once entered — all six homepage headings are unclipped when the viewport is as tall as the page (6695px), so a full-page capture sees every heading. On `/work` the active filter pill carries a blue fill that travels from the previous pill: after clicking Digital Products, `sessionStorage["work-filter-index"]` reads `1` and the fill reports one finished 220ms animation, and the grid remounts with `filter-grid` settling 6px. A hovered media frame reports the light at `opacity: 1` with `--light-x/--light-y` at the pointer (49.9% at centre, 20.8%/28.4% at 22%/30% of the frame). Under `prefers-reduced-motion: reduce`: no `data-motion`, headings report `clip-path: none` and `animation-name: none`, the grid reports `none`, the fill reports 0 animations, and `/work` at 360 shows 4 pills with no horizontal overflow (345 ≤ 360).

Verified 29 Dec 2026 (D127 finishing pass): five behaviours, all measured. The footer wordmark reports `footer-rise` as it enters. A listing renders 0 `<video>` elements at rest and one playing, muted, control-less video while the pointer is on a cover, then 0 again on leave — the case study still plays in view. The enquiry's form reports a `form-sweep` 1.1s pseudo-element when `data-submitting` is set and a `dot-pulse` 0.9s on its dots. A CTA arrow reports `translate(2.4px, 0)` when the pointer sits at 90% of the link. A hovered case-study frame reports `translate: 0 -6px`, a `box-shadow` bloom and `border-color` at `d-ink` 20%. Under `prefers-reduced-motion: reduce` on `/work` and `/start-a-project`: no `data-motion`, the hovered card reports `translate: 0px`, 0 videos, the footer reports no animation and `transform: none`, and both the sweep and the dots report `animation-name: none` while the line and dots still render. The assessment's progress bar (#11) needed no work: it already fills per answered question with a 300ms transform and its step body already animates in. At 360: no horizontal overflow (345 ≤ 360) with 8 optimised images and 0 videos under reduce.

---


## 5. Content order dependency

Several stages ship structure before content exists. The rule is: build the component, hide the section, publish when verified.

| Content | Needed by | If missing |
|---|---|---|
| Logo (SVG + mark) | Stage 3 | Supplied 24 Dec 2026 as a PNG; exported by `npm run brand:export`, shipped in the pill, footer, drawer, admin header, icons and `/og` (D18) |
| Five project write-ups | Stage 7 | Project pages stay `draft`, cards hidden |
| Project imagery | Stage 7 | Supplied 24 Dec 2026: a cover per project, 2–4 more captures each and two phone recordings, imported with `db:media:import` (18B, 18F) |
| Testimonial text + permission | Stage 8 | Testimonial system hidden everywhere |
| Founder photograph | Stage 10 | Supplied 24 Dec 2026 at `public/images/team/founder-portrait.png`; the section still hides until name, role, story and experience exist (18F) |
| Pricing figures | Stage 9 | Approach only, no numbers |
| Three articles | Stage 10 | Insights absent from navigation and homepage |

---

## 6. Asset workflow

Raw files go to `assets-inbox/` and never leave it. That folder is git-ignored and not served.

```
assets-inbox/
  brand/          logo.svg, logo-mark.svg, favicon source, brand notes
  work/
    noc-voting-platform/
    okoiya/
    goshbeth/
    rccg-rehoboth-centre/
    lush-hairs/
  team/           founder photograph
  testimonials/   author photographs
  documents/      testimonial text, voice notes, anything written
```

Processing rule: originals are never published. Longest side is resized to 2400px maximum, converted to WebP at quality 80 with a JPEG fallback where required, stripped of EXIF, and written to `public/images/...` with a lower-case hyphenated name. Alt text is written by hand and stored beside the file reference in the database or the content module. See `ASSETS.md` for the exact checklist and dimension table.

---

## 7. Git workflow

- One repository, project root only.
- One commit per stage, message scoped to the stage: `feat(stage-07): portfolio listing and case study template`.
- Never force-push, never reset or discard changes without asking, never commit `.env*`.
- Before every commit: `git status` reviewed, checks green.
- Tag each approved milestone: `v0.1-foundation`, `v0.2-public-site`, `v0.3-enquiry`, `v0.4-admin`, `v1.0-launch`.

---

## 8. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Neon Auth beta churn | medium | high | Stage 11 spike, Better Auth fallback, auth isolated behind one module |
| Neon object storage unverified | medium | medium | Vercel Blob fallback, storage behind one interface |
| 3D hero hurts mobile performance | high if ungated | high | hard gates, poster fallback, JS budget in Stage 14 |
| Missing portfolio content blocks launch | high | high | draft-first data model, sections hide, content collected in parallel |
| Scope creep into a general CMS | medium | medium | CRUD limited to three entities |
| Node 26 toolchain edge cases | low | medium | engines pin, build validated in Stage 1 before UI |
| Copy drifting into agency clichés | medium | medium | brand-voice checklist applied at every content stage |

---

## 9. Definition of done for the whole project

Blueprint section 16, plus: every stage checkbox above is ticked, `docs/` contains a current decision register, and a restore from backup has been rehearsed at least once.

---

## 10. Change control

If a stage needs to deviate, stop, record the reason in `DECISIONS.md` with the date, get approval, then proceed. Silent deviations are the one thing that will make this plan worthless.