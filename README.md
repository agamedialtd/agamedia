# AGA Media — corporate website and business enquiry platform

Business technology studio website, portfolio, native enquiry system and private administration area.

**Status:** Stage 8 complete — testimonial permission gate proven live, homepage and case-study placements shipped. The site is currently displaying **preview content**: `npm run db:demo` filled the five projects and added three approved sample testimonials. Run `npm run db:demo:clear` to return to five drafts before any real launch.

## Documentation

| File | Purpose |
|---|---|
| `docs/PRODUCT_BLUEPRINT.md` | approved product specification |
| `docs/IMPLEMENTATION_PLAN.md` | stage-by-stage plan, acceptance criteria, verification |
| `docs/DESIGN_DIRECTION.md` | visual direction, tokens, components, motion, accessibility |
| `docs/DECISIONS.md` | decision register, including resolved blueprint contradictions |
| `docs/ASSETS.md` | where to drop assets and what is still missing |
| `docs/design-references/` | supplied screenshots |

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Neon Postgres · Drizzle ORM · GSAP with ScrollTrigger · Lenis · React Three Fiber (hero only) · Vercel.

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
```

Database, against the `dev` branch in `DATABASE_URL`:

```
npm run db:generate   # schema change -> new SQL in drizzle/
npm run db:migrate    # apply pending migrations (Neon HTTP driver)
npm run db:seed       # idempotent: five confirmed projects, all draft
npm run db:check      # read-only: tables, project states, migrations recorded
npm run db:demo       # PREVIEW ONLY: publishes sample projects + testimonials
npm run db:demo:clear # undo the preview: five drafts, sample quotes removed
```

> `db:demo` writes fictional copy. Never deploy with it applied. It exists so the templates can be reviewed before real write-ups are supplied (DECISIONS D56).

`GET /api/health` reports `ok`, `error` or `not-configured` for the database, never a host or credential.

## Security rules

- Secrets only in `.env.local` and Vercel environment variables.
- `.env*` files are git-ignored and must never be committed.
- Public routes never read unpublished or unapproved content.
- Admin routes re-check the session server-side on every mutation.

## Repository rule

This repository lives inside the project folder only, never in Desktop, Documents or a shared projects folder.