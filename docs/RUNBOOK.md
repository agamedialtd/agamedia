# AGA Media — runbook

**Owner:** the AGA Media account holder · **Written:** 22 Dec 2026 · **Review:** each January and after any incident.

Nothing in this file is a credential. Connection strings, passwords and tokens live in `.env.local` and the Vercel project environment, never here, never in git, never in a screenshot.

Placeholders used below: `<production-domain>`, `<vercel-project>`, `<neon-project>`, `<production-branch>`. Fill them in when Stage 17's external accounts exist; this file deliberately does not invent a domain (DECISIONS D16).

---

## 1. What runs where

| Piece | Where | Notes |
|---|---|---|
| Website + admin | Vercel project `<vercel-project>` | Next.js 16, Node 22+, `npm run build` |
| Database | Neon project `<neon-project>`, branch `<production-branch>` | separate from the `dev` branch |
| Media uploads | local filesystem driver | **not durable on Vercel** — see section 12 |
| Analytics | Vercel Web Analytics | renders only when `VERCEL=1` (D107) |
| Enquiries | Postgres `enquiry` tables + admin dashboard | no transactional email yet (D10) |

Accounts must be owned by the client, not by an agency or a personal account: Neon, Vercel, the domain registrar, and the repository host. Handover includes transferring ownership, not just access.

---

## 2. Environment variables

Set these in Vercel (Production and Preview separately) and in `.env.local` for local work.

| Key | Required | Shape | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | `https://<production-domain>` | canonicals, sitemap, Open Graph URLs |
| `BETTER_AUTH_URL` | yes | `https://<production-domain>` | auth endpoints |
| `BETTER_AUTH_SECRET` | yes | 32+ random bytes, base64 | `openssl rand -base64 32`; rotating it signs admins out |
| `DATABASE_URL` | yes | `postgresql://…?sslmode=require` | production branch only |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | only while provisioning | — | remove after section 6 |

`NEXT_PUBLIC_SITE_URL` is the one that is easy to forget: without it the site falls back to `http://localhost:3000` in canonicals and shares.

Preflight before a deploy, against the values the deploy will use:

```powershell
# export the four values in this shell first (never echo them)
npm run check:prod
```

It fails on missing keys, non-HTTPS or local origins, a short or placeholder secret, and a non-postgres or local database URL. It warns when `ADMIN_*` are still set, when the origins disagree, when it is not running on Vercel, and that media uploads are not durable.

Do not leave a `vercel env pull` file in place during a build: variables stored as Secret are written as `[SENSITIVE]` placeholders, and Next loads `.env.production.local` during a production build, which breaks auth on an invalid URL. Pull only to inspect names, then delete the file.

---

## 3. First deployment

1. **Create the production database.** In Neon, create a branch from `main` named `<production-branch>`. Copy its pooled connection string.
2. **Create the Vercel project** from the repository. Framework preset: Next.js. Build command `npm run build`, install `npm install`.
3. **Add environment variables** (section 2) to Production, and to Preview with a preview database if previews should run.
4. **Deploy once without a domain.** Confirm the deployment URL answers and `/api/health` reports `ok` and `database: ok`.
5. **Run the migrations against production** (section 5), then the preflight and the walkthrough (section 7).
6. **Attach the domain** (section 4), then repeat the walkthrough on the real domain.

A build reads the database because published content is prerendered; a bad `DATABASE_URL` fails the build rather than the admin area. If a build fails with a credential error, fix the environment and redeploy — do not disable the read.

---

## 4. Domain and HTTPS

1. Add the apex and `www` in Vercel → Domains. Choose one as primary and redirect the other.
2. At the registrar, point the apex at Vercel's A record and `www` at the CNAME Vercel shows. Do not copy records from a blog post; use the values in the dashboard.
3. Wait for the certificate to show **Valid** in Vercel. HTTPS is automatic; `Strict-Transport-Security` is already sent by the app in production.
4. Set `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` to the primary origin and redeploy, or canonicals will keep pointing at the deployment URL.
5. Confirm: `curl -I https://<production-domain>/` shows `HTTP/2 200` and the security headers, and `https://<production-domain>/robots.txt` names the sitemap on the domain.

---

## 5. Migrations

Migrations are forward-only SQL committed in `drizzle/`. They run through the HTTP driver, so no psql client is needed.

```powershell
# shell only for this command; the script never writes the value anywhere
$env:DATABASE_URL="<production-branch connection string>"
npm run db:generate        # only when the schema changed; commit the new SQL
npm run db:migrate
npm run db:check           # tables, project states, migrations recorded
npm run db:seed            # once: the four service rows; idempotent
```

Rules:

- Run migrations **before** deploying code that needs them. Old code ignores new columns; new code against an old schema fails.
- `db:demo` writes fictional projects, quotes and articles. **Never run it against production.**
- There is no automatic rollback for a migration. Prefer a forward fix. If a migration corrupted data, restore a branch (section 9) and replay the day's enquiries from the export taken before the restore.
- Record the migration count from `db:check` in the release log.

---

## 6. Administrator account

Accounts are provisioned by script; public sign-up is disabled (D71, D85).

```powershell
$env:DATABASE_URL="<production-branch connection string>"
$env:ADMIN_EMAIL="<owner email>"
$env:ADMIN_NAME="<owner name>"
$env:ADMIN_PASSWORD="<12+ character passphrase>"
npm run db:admin            # creates the account, or resets its password
Remove-Item Env:ADMIN_EMAIL, Env:ADMIN_NAME, Env:ADMIN_PASSWORD
```

- The password is read from the environment and never printed. Better Auth's minimum is 12 characters.
- Re-running with the same email resets the password and keeps the account.
- If `ADMIN_*` were also added to the Vercel environment, delete them there after provisioning. `npm run check:prod` warns while they are present.
- Sign in at `/admin/login`. Sessions last eight hours.

**Rate limiting.** The login endpoint counts eight attempts per ten minutes, per source IP and per submitted email, before the password is checked. The enquiry endpoint counts five submissions per minute per source. Both are in-process and unit-tested; on serverless each instance counts separately, so the platform firewall is the shared backstop:

1. Vercel → Firewall → add a rate-limit rule for `POST /admin/login` and `POST /api/enquiry` (start at 10 requests per minute per IP, tune from the logs).
2. Do the probe at the end of the walkthrough (section 7): it blocks that IP for ten minutes.

---

## 7. Release checklist

Run from the repository, against the build being released:

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
npm run check:prod
```

Deploy. Then, against the deployed origin:

```powershell
npm run check:site -- https://<production-domain> --enquiry
```

That checks every public route (status, title, description, canonical, Open Graph, share image, headers, no `x-powered-by`), robots, the sitemap and every sitemap URL, the server-rendered internal links, the admin gate, the style-guide 404 and the unknown-path 404, and with `--enquiry` posts one real enquiry through `/api/enquiry` and prints its reference.

Finally, by hand:

1. Open `/start-a-project` on a phone, complete the five steps and note the reference (or rely on `--enquiry`, which exercises the same server path).
2. Open `/admin`, sign in, find that enquiry in the dashboard, open it, and move its status once.
3. Confirm `/api/health` reports `ok` with `database: ok`, `auth: configured`, `siteUrl: configured`.
4. Confirm `/robots.txt` and `/sitemap.xml` name the production domain, not a deployment URL.
5. Remove the smoke-test enquiry: set `DATABASE_URL` to production, run `npm run db:enquiry:clear` (deletes only `@example.test` rows), then `npm run db:enquiry` to confirm the real counts.
6. Rate-limit probe, last: eight failed sign-ins for a non-existent address, then confirm the ninth is refused. That IP stays blocked for ten minutes.

---

## 8. Backups

Two layers, both owned in Neon:

1. **Point-in-time restore.** Neon keeps a history window for the branch (the length shown in the console for the plan). This is the first response to a bad migration or deleted content.
2. **Logical export.** Once per day, with the PostgreSQL client installed on the operator machine:

```powershell
pg_dump "<production connection string>" --format=custom --no-owner `
  --file "backups/agamedia-<date>.dump"
```

Store exports encrypted, outside the repository and outside the Vercel project, for at least 30 days; agree the retention with the owner. A dump contains real enquiry data (names, emails, phone numbers), so it is personal data, not a build artefact.

Before any release that migrates or deletes data, take an export and note the branch's restore timestamp. No scheduled export is configured yet: until one is, the manual command is the second layer.

---

## 9. Restore rehearsal

The acceptance for Stage 17 requires this to have been performed once. **It has not been performed yet** — it needs Neon access, which this environment does not have. Procedure:

1. Note the current time. Pick a restore point a few minutes earlier, so there is a known difference to look for.
2. In Neon → Branches → create a branch from `<production-branch>` **at that timestamp**. Name it `restore-rehearsal-<date>`.
3. Point a shell at the new branch and read only:

```powershell
$env:DATABASE_URL="<restore-rehearsal connection string>"
npm run db:check        # tables and migration count match production
npm run db:enquiry      # counts and the latest reference
```

4. Confirm the branch answers: run a local production build against it (`NEXT_PUBLIC_SITE_URL` stays local) and `npm run check:site -- http://localhost:3000`. Reading a rehearsal branch does not touch production.
5. Delete the rehearsal branch in Neon.
6. Record the result below.

| Date | Rehearsed by | Restore point | Check | Branch deleted |
|---|---|---|---|---|
| — | — | — | — | — |

A restore is only proven when a page and a query have both read the restored branch.

---

## 10. Secret rotation

Rotate on suspicion, on staff change, and at least annually. Every rotation ends with a redeploy and the walkthrough.

| Secret | Steps | Consequence |
|---|---|---|
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` → update Vercel → redeploy → delete the old value | every admin session is invalidated; admins sign in again. No data loss. |
| `DATABASE_URL` | in Neon, reset the role password (or create a new role) → update Vercel and `.env.local` → redeploy → `npm run check:prod` | brief connection errors during the redeploy; enquiries submitted in that window fail and show the retry message. |
| Admin password | run section 6 again with a new `ADMIN_PASSWORD`; remove `ADMIN_*` afterwards | that admin's existing sessions stay valid until they expire (eight hours); rotate `BETTER_AUTH_SECRET` too if a session may be stolen. |
| Vercel / Neon / registrar / repository account | rotate in the provider, enable 2FA, transfer ownership to the client | none for the running site; this is account hygiene. |

Never rotate by editing a committed file. Never paste a new secret into chat, an issue, a screenshot or a commit message.

---

## 11. Rollback

- **Code only:** Vercel → Deployments → the last known-good deployment → Promote. This is instant and keeps the database as it is.
- **Code with a migration:** rolling back the code does not roll back the schema. If the old code cannot read the new schema, prefer a forward fix. If data was written wrongly, restore a branch and replay the enquiries created since the export.
- **Content:** publish and unpublish are reversible in `/admin`. A deleted record is recovered from a backup, not from the interface.
- **Domain or certificate:** Vercel keeps the previous certificate until the new one is valid; a DNS mistake is fixed at the registrar.

---

## 12. Monitoring and incident response

| Signal | Where | What it means |
|---|---|---|
| `/api/health` | uptime monitor, every 5 minutes | `503` when the database is unreachable; the body never contains a host or credential |
| Deployment logs | Vercel → Logs | build failures, server errors, rate-limit responses |
| Database | Neon console | connections, storage, slow queries |
| Enquiries | `/admin/enquiries` | a public failure usually shows as a gap in submissions, not an error |

Incident order: confirm the site loads → check `/api/health` → check the database branch → check the last deployment → roll back if the deploy caused it → restore a branch only if data is wrong → write down what happened in this file.

The enquiry form fails closed: a database error shows the visitor the retry message and keeps their answers. It never reports a false success.

---

## 13. Known gaps at handover

1. **Media uploads are not durable on Vercel.** `src/lib/media/storage.ts` writes to `public/uploads`, which is correct for local and single-instance self-hosting and is lost on a serverless deploy. Admin image uploads need a blob store behind the same two-function interface (D8, D89). Public pages and enquiries do not depend on it.
2. **No transactional email.** A new enquiry creates an `admin_notification` row that the dashboard badges (D10). Nothing is emailed to the owner or the visitor.
3. **Analytics is unverified.** The component renders only when `VERCEL=1`; confirm data appears in the Vercel dashboard after the first production visit.
4. **Lighthouse has not been run.** No score exists for any route; Stage 16 recorded that limitation.
5. **WAF rules are not configured.** The in-process limiters are the application floor; add the Vercel firewall rules in section 6.
6. **Domain and the founder photograph are still pending** (D16, D17). The logo is supplied (D18) and exported with `npm run brand:export`; the site ships without a portrait by design.
7. **Production has no blob store.** Uploads are written to `public/uploads/`, which is git-ignored; the seven imported project files are force-added so a deploy serves them (D121). An admin upload in production will not persist until a blob driver replaces the filesystem one.

---

## 14. Maintenance

| When | Task |
|---|---|
| Every release | section 7, plus a backup if the release migrates |
| Monthly | `npm run db:check`, `npm run db:media`, review `/admin/enquiries` for stuck items |
| Quarterly | `npm outdated`, upgrade Next.js and dependencies in a branch, run the full checklist |
| January | review `site.copyrightYear`, this runbook, the backup export schedule and secret ages |
| After an incident | add the cause and the fix to section 12, and change the process that allowed it |

