# AGA Media — corporate website and business enquiry platform

Business technology studio website, portfolio, native enquiry system and private administration area.

**Status:** Stage 16 complete — SEO, security and quality. Every public route carries a title, description, canonical, Open Graph object and generated share card (`/og`), plus Organization/WebSite JSON-LD and Article JSON-LD where an article exists; `sitemap.xml` and `robots.txt` ship; the CSP, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy and HSTS headers are verified on real responses with `npm run check:site`; axe-core reports zero violations across the public routes at 1440 and 360. Stage 17 is in progress: the runbook, the handover document, the production preflight and an end-to-end enquiry check exist; the deployment itself waits on a Vercel project, a production Neon branch and the domain (D16). Stage 14 motion numbers still hold: hero 2.3KB gzipped, motion system 44.0KB and Lenis 6.1KB in its own desktop-only chunk (`npm run check:bundle`).

## Documentation

| File | Purpose |
|---|---|
| `docs/PRODUCT_BLUEPRINT.md` | approved product specification |
| `docs/IMPLEMENTATION_PLAN.md` | stage-by-stage plan, acceptance criteria, verification |
| `docs/DESIGN_DIRECTION.md` | Stage 0 visual audit and the original direction (superseded for the public site) |
| `docs/DESIGN_DIRECTION_V2.md` | direction D, the governing visual system for the public site |
| `docs/DECISIONS.md` | decision register, including resolved blueprint contradictions |
| `docs/ASSETS.md` | where to drop assets and what is still missing |
| `docs/design-references/` | supplied screenshots |

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Neon Postgres · Drizzle ORM · GSAP with ScrollTrigger · Lenis · hand-written WebGL2 (hero only, D97) · Vercel.

Exact versions are pinned in `docs/IMPLEMENTATION_PLAN.md` section 2.

## Assets

Raw files go in `assets-inbox/` (git-ignored, not served). Publishable, optimised files will live in `public/images/`. See `docs/ASSETS.md`.

## Local setup

```
npm install
cp .env.example .env.local   # then add DATABASE_URL from your Neon branch
npm run dev                  # http://localhost:3000
npm run lint
npm run typecheck
npm run test
npm run build
npm run check:bundle          # Stage 14 gates: hero JS gzipped, motion chunks, first paint
npm run check:site            # Stage 16: real responses - headers, metadata, robots, sitemap, links
```

Database, against the `dev` branch in `DATABASE_URL`:

```
npm run db:generate   # schema change -> new SQL in drizzle/
npm run db:migrate    # apply pending migrations (Neon HTTP driver)
npm run db:seed       # idempotent: five projects (draft) + four service categories
npm run db:check      # read-only: tables, project states, migrations recorded
npm run db:demo       # PREVIEW ONLY: sample projects, testimonials, articles
npm run db:demo:clear # undo the preview: five drafts, sample quotes and articles removed
```

> If `db:check` or `next build` fails with `password authentication failed for user 'neondb_owner'`, the stored `DATABASE_URL` is stale — copy the current connection string from the Neon console into `.env.local`. Pages that read published content are prerendered, so a bad credential fails the build, not just the admin area.

> `db:demo` writes fictional copy. Never deploy with it applied. It exists so the templates can be reviewed before real write-ups are supplied (DECISIONS D56). It does not revalidate a site that is already built: the public collections are cached at build time, so run `npm run build` again, or publish through `/admin` (D91), before the preview appears.

## Admin area

`/admin` is private. Public sign-up is disabled (DECISIONS D71, D85); the first administrator is created by the provisioning script, which reads its credentials from the environment and never prints the password:

```powershell
$env:ADMIN_EMAIL="you@example.com"
$env:ADMIN_NAME="Your name"
$env:ADMIN_PASSWORD="a long passphrase (12+ characters)"
npm run db:admin            # creates the account, or resets its password
```

Sign in at `/admin/login`. Sessions last eight hours. Re-running the script with the same email resets the password and keeps the account.

`BETTER_AUTH_SECRET` must be set in `.env.local` (32 random bytes, `openssl rand -base64 32`); the admin area will not work without it. `BETTER_AUTH_URL` is the origin the auth endpoints are served from.

## Content

Projects, testimonials and articles are edited at `/admin/projects`, `/admin/testimonials` and `/admin/insights`. Saving never publishes: publishing is a separate control, and it is refused while the record cannot support the page it claims to be (no write-up, no excerpt, or a quote without recorded permission).

Images are validated on the server — PNG, JPEG or WebP, up to 5MB, with the signature and the dimensions read from the bytes rather than trusted from the browser. Alt text is required. Uploads are written under `public/uploads/` by the development filesystem driver (DECISIONS D89); that directory is git-ignored, and a Vercel deployment needs a blob store before uploads will work there.

```
npm run db:media   # read-only: files on disk, asset rows, orphan files, missing files
npm run db:media:import   # assets-inbox/work/<slug>/ -> public/uploads + media rows (--dry, --force)

```

`db:media` exits non-zero when a file has no row or a row has no file.

`GET /api/health` reports `ok`, `error` or `not-configured` for the database, never a host or credential.

## Deployment

Deployment is written down rather than remembered. `docs/RUNBOOK.md` covers the Vercel project, the production Neon branch, environment variables, domain and HTTPS, migrations, administrator provisioning, backups, the restore rehearsal, secret rotation and rollback. `docs/HANDOVER.md` is the map of what exists and what is still open.

```
npm run check:prod                                 # with the four values exported in this shell
npm run check:site -- https://<domain> --enquiry   # deployed walkthrough, one enquiry
```

The deployment itself is pending a Vercel project, a production Neon branch and the domain (DECISIONS D16).

## Security rules

- Secrets only in `.env.local` and Vercel environment variables.
- `.env*` files are git-ignored and must never be committed.
- Public routes never read unpublished or unapproved content.
- Admin routes re-check the session server-side on every mutation.

## Repository rule

This repository lives inside the project folder only, never in Desktop, Documents or a shared projects folder.