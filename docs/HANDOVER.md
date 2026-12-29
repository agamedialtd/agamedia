# AGA Media — handover

**Written:** 22 Dec 2026, updated 29 Dec 2026 · **Build state:** stages 0–18 complete and committed, plus the 29 Dec refinement (D128–D136). Stage 17's external half is partly executed: the site is deployed on Vercel (project `agamedia-21as`, https://agamedia-21as.vercel.app) with the development Neon branch behind it; the domain (D16), a production Neon branch and a blob store for admin uploads (D109) are still open. `docs/RUNBOOK.md` is the operating manual; this file is the map.

---

## 1. What was built

A Next.js 16 site (App Router, TypeScript, Tailwind 4, Neon Postgres, Drizzle) with:

- **Public pages**: home, solutions index and four category pages, work index and case studies, about, insights index and article template, start-a-project, and the optional business assessment. Every page is server-rendered, with published-only reads and self-hiding sections when content is missing (D6).
- **Enquiry system**: an eight-screen guided questionnaire, one question per screen with pills for every choice (D128), a shared Zod schema on client and server, honeypot and time-trap guards, per-IP and per-email rate limiting, a reference code, and a Server Action plus a JSON route that can answer HTTP 429.
- **Private admin** at `/admin`: Better Auth credentials, an optimistic cookie gate plus a server-side session check on every page, action and API route; enquiry pipeline with status history and notes; project, testimonial and article CRUD with publish blockers and media validation; and the homepage switches (testimonial band, insights row) stored in `site_setting` (D146, migration `0006`), both off by default.
- **Motion**: GSAP reveals behind one tested capability gate, desktop-only Lenis, a CSS marquee and the project fan deck (transform and opacity only), and a static site everywhere else. The 3D hero was retired (D119); the footer wordmark parallax was retired with the oversized lockup (D135).
- **Assessment**: a client-only weighted map from seven problems to the four categories, 25 tests over every answer combination, results before any contact capture, optional hand-off into the enquiry form.
- **SEO and security**: one metadata helper for canonical/Open Graph/Twitter, a generated share card at `/og`, Organization/WebSite/Article JSON-LD, sitemap and robots, the full security header set, and `npm run check:site` as a repeatable audit (D103–D107).

---

## 2. Repository map

```
src/app/(site)/        public routes, metadata, sitemap, robots
src/app/admin/         login and the private dashboard
src/app/api/           enquiry route, auth handler, health
src/components/        ui primitives, sections, admin, enquiry, assessment, seo
src/content/           approved copy and data modules, visibility rules, repository
src/db/                Drizzle schema, seed data, demo data
src/lib/               pure logic: enquiry, auth, media, motion, metadata, structured data, prod-env
scripts/               db-*, bundle budget, site audit, prod check
drizzle/               committed SQL migrations
docs/                  blueprint, plan, design direction, decisions, assets, runbook, handover
```

The rules that shaped it are in `docs/DECISIONS.md`. The stage acceptance and verification records are in `docs/IMPLEMENTATION_PLAN.md`.

---

## 3. Running it locally

```
npm install
# .env.local: DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL (see .env.example)
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npm run check:bundle      # motion/hero JS budget
npm run check:site        # against a running server
npm run check:prod -- .env.production.local
```

Database scripts: `db:generate`, `db:migrate`, `db:seed`, `db:check`, `db:admin`, `db:media`, `db:enquiry`, `db:enquiry:clear`. Preview content: `db:demo` / `db:demo:clear` — never on production.

---

## 4. Environment variables

| Key | Where | Note |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Vercel + `.env.local` | the production origin; without it canonicals fall back to localhost |
| `BETTER_AUTH_URL` | Vercel + `.env.local` | same origin as above |
| `BETTER_AUTH_SECRET` | Vercel + `.env.local` | 32+ random bytes; rotating signs admins out |
| `DATABASE_URL` | Vercel + `.env.local` | production branch; `sslmode=require` |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | shell only, once | for `db:admin`; remove afterwards |

`npm run check:prod` fails on missing keys, non-HTTPS or local origins, a short or placeholder secret and a non-postgres database URL.

---

## 5. What only the owner can supply

| Item | Why it is needed | Where it is recorded |
|---|---|---|
| A Vercel account and project | there is no deployment yet; no Vercel CLI or token exists in this environment | runbook §3 |
| A Neon production branch | the database in use is the `dev` branch | runbook §3, §5 |
| The domain name | D16 is still pending, so canonicals and auth URLs cannot be finalised | runbook §4 |
| Ownership of every account | Neon, Vercel, registrar and repository should be the client's, with 2FA | runbook §1, §10 |
| A blob store (if uploads are wanted in production) | uploads use the filesystem driver today (D8, D89) | runbook §13 |

None of these can be invented. The site is complete and verified locally; the deployment checklist is written and the preflight script exists so the deploy itself is a short, exact sequence.

---

## 6. Verification evidence (snapshots)

| Date | Check | Result |
|---|---|---|
| 22 Dec 2026 | `lint`, `typecheck`, `test`, `build` | clean; 292 tests in 32 files |
| 22 Dec 2026 | `check:site` against the production build | 11 public routes pass; 19 sitemap URLs all 200; 19 internal links resolve; admin gate, style-guide 404 and unknown-path 404 pass |
| 22 Dec 2026 | `check:site --enquiry` | one enquiry written (reference printed, then removed); `db:enquiry:clear` removed 1; counts back to 0 |
| 22 Dec 2026 | `check:prod` without production values | refused with 4 blocking issues |
| 22 Dec 2026 | `check:prod` with a production-shaped environment | no blocking issues, 1 warning (media storage) |
| 22 Dec 2026 | axe-core 4.14.1 in the browser | zero violations on all public routes, admin sign-in, a case study and an article at 1440; home, assessment and enquiry at 360 |
| 22 Dec 2026 | 360 / 768 / 1440 sweep | no horizontal overflow, no console errors across eight routes |
| 29 Dec 2026 | `lint`, `typecheck`, `test`, `build` | clean; 312 tests in 33 files; 44 static pages |
| 29 Dec 2026 | `check:bundle` | motion stack 43.8 KB gzip (budget 120 KB), Lenis 6.1 KB in its own chunk |
| 29 Dec 2026 | `check:site` and `check:site --enquiry` | 11 public routes pass; 19 sitemap URLs all 200; 18 internal links resolve; one enquiry written through `/api/enquiry` with the new payload, then removed |
| 29 Dec 2026 | 360 / 1440 sweep, nine routes | no horizontal overflow, no console errors |
| 29 Dec 2026 | Enquiry walkthrough in the browser | eight screens, back-and-forward keeps every answer, review screen does not self-send, submission persisted and then deleted (`db:enquiry:clear`) |
| 29 Dec 2026 | `prefers-reduced-motion: reduce` | deck autoplay stopped, transform transitions off, marquee static and scrollable |

Not recorded: Lighthouse scores, real-device testing, a deployed HTTPS response, and a restore rehearsal. Each is named in the runbook or the plan, not quietly assumed.

---

## 7. What is not finished

1. **Deployment itself** — Vercel project, production database, domain and certificate (section 5).
2. **Media uploads on Vercel** — the filesystem driver does not survive a serverless deploy. Public pages and enquiries are unaffected.
3. **Transactional email** — notifications are database rows with a dashboard badge (D10).
4. **Analytics data** — the component is wired but only renders on Vercel.
5. **Restore rehearsal** — procedure written, not yet performed (runbook §9).
6. **WAF rules** — to be added in the Vercel firewall; the application limiters are already in place.
7. **Content and assets** — the logo (D18), the project covers and galleries, and the founder portrait, story and experience are supplied; still open: **the five client logo files** (`public/brand/clients/`, see `docs/ASSETS.md` §2b — names show in type until they arrive), company values, testimonial text with permission and portraits, and the final domain (D16–D18). The site hides those sections rather than showing placeholders.
8. **Demo content still in the development database** — the sample testimonials from `npm run db:demo` ("Sample Reviewer", one visible on the homepage) must be cleared with `npm run db:demo:clear` before launch, as D56 requires.

---

## 8. Decisions a maintainer must not silently reverse

- **No 3D or animation library** beyond GSAP: the hero is hand-written WebGL2 because no library fit the 120KB gate (D97).
- **Lenis loads on desktop pointer devices only** and the key handling is tested (D100). Removing the gate costs mobile performance.
- **The CSP is nonce-less** (D103). Introducing a nonce means every page renders dynamically; that is an architecture change, not a header change.
- **Article content is restricted markdown-lite through an allowlist** (D11). Raw HTML is not an option.
- **No price is published** (D4, D130) and sections with no verified content disappear (D6). Do not fill them with sample copy. The homepage explains how a figure is reached; it does not print one.
- **The client marquee shows a name in type when no logo file exists** (D134). Do not draw, trace or approximate a client's mark to fill the gap.
- **The questionnaire asks for choices, not paragraphs** (D128). Adding a required prose question to a screen undoes the reason it converts.
- **Public reads are published-only** and re-checked in the repository (D22, D45, D48, D91).
- **British English** everywhere (D13), including error messages and admin copy.

---

## 9. First week after launch

1. Deploy, attach the domain, run `check:site --enquiry` on the real origin, then remove the test enquiry.
2. Sign in to `/admin`, confirm the dashboard, move the test enquiry through one status, then delete it if it is the only one.
3. Configure the Vercel firewall rules for `/admin/login` and `/api/enquiry`, then run the rate-limit probe.
4. Confirm `/api/health` is watched by an uptime monitor and that the alerts reach the owner.
5. Take the first logical export and store it encrypted; run the restore rehearsal.
6. Check the first real enquiries: they should appear in the dashboard immediately, with a reference the visitor can quote back.
7. Look at the site on an actual phone: nav, enquiry form, assessment.

---

## 10. Accounts and ownership

The client owns: the domain, the Neon project, the Vercel project, the repository, and any monitoring account. The operator needs access, not ownership. At handover, confirm each account has 2FA, that no personal email is the sole recovery route, and that the secret inventory (four keys in section 4) is stored in the owner's password manager — not in this repository.

**Secrets are never written here.** If a credential appears in a screenshot, a log or a chat, rotate it in the same day and record the rotation in runbook §10.
