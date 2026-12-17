# AGA Media — corporate website and business enquiry platform

Business technology studio website, portfolio, native enquiry system and private administration area.

**Status:** Stage 5 in progress — schema, migration, seed and health check committed; live apply pending the Neon connection string.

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

Not applicable yet — the application is scaffolded in Stage 1. Once it exists:

```
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run test
npm run build
```

## Security rules

- Secrets only in `.env.local` and Vercel environment variables.
- `.env*` files are git-ignored and must never be committed.
- Public routes never read unpublished or unapproved content.
- Admin routes re-check the session server-side on every mutation.

## Repository rule

This repository lives inside the project folder only, never in Desktop, Documents or a shared projects folder.