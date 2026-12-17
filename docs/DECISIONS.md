# Decision register

One row per decision that changes the build. A decision changes here first, with a date and a reason, then in the code.

**Status values:** approved (build against it) · default (accepted proposed default, revisit if evidence changes) · pending (blocks the named stage) · superseded.

| ID | Decision | Status | Impact if wrong | Stage |
|---|---|---|---|---|
| D1 | One motion stack: GSAP plus ScrollTrigger, Lenis for smoothing. No Framer Motion, Motion One or Vanta. | approved | two libraries competing for the same scroll | 14 |
| D2 | Three.js and React Three Fiber only in the hero, gated by device capability, never on mobile. | approved | mobile performance regression | 14 |
| D3 | Discovery form is five steps instead of eight, with conditional branches inside steps. | default | longer form, more drop-off on mobile | 11 |
| D4 | No prices published at launch. Solutions pages state pricing approach only. | default | publishing unvalidated numbers | 9 |
| D5 | No 24-hour response promise until delivery capacity is confirmed. | default | broken service promise | 11, 16 |
| D6 | Insights section renders only when at least three articles are published. | approved | an empty section presented as finished | 4, 10 |
| D7 | Better Auth (self-hosted, Drizzle adapter) is the default auth choice; Neon Auth 0.7.0-beta must beat it in the Stage 11 spike to be used. | default | schema ownership and upgrade risk | 11 |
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
| D18 | Logo lockup | pending | temporary typographic wordmark | 3 |
| D19 | Business problem assessment ships only if Stage 15 is reached after everything else passes | default | none, it is droppable | 15 |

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




