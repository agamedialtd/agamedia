/**
 * Stage 16 site audit.
 *
 * Checks a running server (preferably `npm run build && npm run start`) for the
 * things the stage promises, on real responses rather than in configuration:
 *
 *   1. security headers on every public page, including the CSP and nosniff;
 *   2. a title, description, canonical, Open Graph object and share image;
 *   3. robots.txt and sitemap.xml, and that every sitemap URL answers 200;
 *   4. a broken-link crawl of every internal link the public HTML contains;
 *   5. the private routes: the admin gate redirects, the style guide is not
 *      indexable, and an unknown path is a real 404;
 *   6. with `--enquiry`, one real submission through `/api/enquiry`, so a
 *      production walkthrough proves the form writes to the database.
 *
 * This is a smoke audit, not a crawler: it reads the server-rendered HTML, so
 * links that only exist after hydration are out of scope. Exit code 1 on any
 * failure. Usage: `npm run check:site [baseUrl] [--enquiry]`.
 */

const args = process.argv.slice(2);
const enquiryRequested = args.includes("--enquiry");
const baseArg = args.find((value) => /^https?:\/\//.test(value));
const base = (baseArg ?? process.env.SITE_AUDIT_URL ?? "http://localhost:3000").replace(
  /\/+$/,
  "",
);

const publicRoutes = [
  "/",
  "/solutions",
  "/work",
  "/about",
  "/insights",
  "/start-a-project",
  "/assessment",
  "/solutions/market-entry",
  "/solutions/digital-products",
  "/solutions/business-systems",
  "/solutions/market-visibility",
];

const internalLinkPrefixes = ["/admin", "/api", "/_next"];

const failures: string[] = [];
const notes: string[] = [];

function fail(message: string): void {
  failures.push(message);
}

async function get(path: string, redirect: RequestRedirect = "follow"): Promise<Response> {
  return fetch(`${base}${path}`, {
    redirect,
    headers: { "user-agent": "aga-media-site-audit" },
    signal: AbortSignal.timeout(20_000),
  });
}

function metaName(html: string, name: string): string | null {
  const patterns = [
    new RegExp(`<meta[^>]*name="${name}"[^>]*content="([^"]*)"`, "i"),
    new RegExp(`<meta[^>]*content="([^"]*)"[^>]*name="${name}"`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function metaProperty(html: string, property: string): string | null {
  const patterns = [
    new RegExp(`<meta[^>]*property="${property}"[^>]*content="([^"]*)"`, "i"),
    new RegExp(`<meta[^>]*content="([^"]*)"[^>]*property="${property}"`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function canonical(html: string): string | null {
  return html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1] ?? null;
}

function title(html: string): string | null {
  return html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? null;
}

function internalLinks(html: string): string[] {
  const links = new Set<string>();
  for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)) {
    const href = match[1];
    if (!href.startsWith("/") || href.startsWith("//")) continue;

    let path: string;
    try {
      path = new URL(href, base).pathname;
    } catch {
      fail(`unparseable link: ${href}`);
      continue;
    }

    if (internalLinkPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
      continue;
    }
    links.add(path);
  }
  return [...links];
}

const requiredHeaders: Array<{
  name: string;
  test: (value: string) => boolean;
  expected: string;
}> = [
  {
    name: "content-security-policy",
    test: (value) => value.includes("frame-ancestors 'none'"),
    expected: "frame-ancestors 'none'",
  },
  {
    name: "content-security-policy",
    test: (value) => value.includes("object-src 'none'"),
    expected: "object-src 'none'",
  },
  { name: "x-content-type-options", test: (value) => value === "nosniff", expected: "nosniff" },
  { name: "x-frame-options", test: (value) => value === "DENY", expected: "DENY" },
  {
    name: "referrer-policy",
    test: (value) => value === "strict-origin-when-cross-origin",
    expected: "strict-origin-when-cross-origin",
  },
  {
    name: "permissions-policy",
    test: (value) => value.includes("camera=()") && value.includes("geolocation=()"),
    expected: "camera=() and geolocation=()",
  },
];

console.log(`Stage 16 site audit · ${base}`);
console.log("");

if (base.startsWith("https://")) {
  requiredHeaders.push({
    name: "strict-transport-security",
    test: (value) => /max-age=\d+/.test(value),
    expected: "max-age",
  });
}

const linkTargets = new Set<string>();

for (const route of publicRoutes) {
  const response = await get(route);
  if (response.status !== 200) {
    fail(`${route} answered ${response.status}, expected 200`);
    continue;
  }

  const html = await response.text();
  const pageTitle = title(html);
  const description = metaName(html, "description");
  const canonicalUrl = canonical(html);
  const expectedCanonical = `${base}${route}`;
  /* The metadata serializer drops the root path's trailing slash. */
  const acceptedCanonicals =
    route === "/" ? [base, `${base}/`] : [expectedCanonical, `${expectedCanonical}/`];
  const robots = metaName(html, "robots");
  const ogTitle = metaProperty(html, "og:title");
  const ogUrl = metaProperty(html, "og:url");
  const ogImage = metaProperty(html, "og:image");
  const twitterCard = metaName(html, "twitter:card");

  if (!pageTitle || pageTitle.trim().length === 0) fail(`${route} has no <title>`);
  else if (!pageTitle.includes("AGA Media")) fail(`${route} title does not name the site: ${pageTitle}`);

  if (!description || description.trim().length === 0) fail(`${route} has no meta description`);
  if (!canonicalUrl || !acceptedCanonicals.includes(canonicalUrl)) {
    fail(`${route} canonical is ${canonicalUrl ?? "missing"}, expected ${expectedCanonical}`);
  }
  if (!ogTitle) fail(`${route} has no og:title`);
  if (!ogUrl || !acceptedCanonicals.includes(ogUrl)) {
    fail(`${route} og:url is ${ogUrl ?? "missing"}, expected ${expectedCanonical}`);
  }
  if (!ogImage || !ogImage.startsWith(base)) fail(`${route} has no share image under this origin`);
  if (twitterCard !== "summary_large_image") {
    fail(`${route} twitter:card is ${twitterCard ?? "missing"}`);
  }
  if (robots && /noindex/i.test(robots)) fail(`${route} is marked noindex`);
  if (!/<html[^>]*lang="en-GB"/i.test(html)) fail(`${route} <html> is not lang="en-GB"`);

  for (const header of requiredHeaders) {
    const value = response.headers.get(header.name);
    if (!value) fail(`${route} is missing the ${header.name} header`);
    else if (!header.test(value)) fail(`${route} ${header.name} lacks ${header.expected}: ${value}`);
  }
  if (response.headers.get("x-powered-by")) fail(`${route} exposes x-powered-by`);

  for (const link of internalLinks(html)) linkTargets.add(link);
}

const robotsResponse = await get("/robots.txt");
if (robotsResponse.status !== 200) {
  fail(`/robots.txt answered ${robotsResponse.status}`);
} else {
  const body = await robotsResponse.text();
  if (!body.includes("Disallow: /admin")) fail("/robots.txt does not disallow /admin");
  if (!body.includes(`Sitemap: ${base}/sitemap.xml`)) fail("/robots.txt does not point at the sitemap");
}

const sitemapResponse = await get("/sitemap.xml");
if (sitemapResponse.status !== 200) {
  fail(`/sitemap.xml answered ${sitemapResponse.status}`);
} else {
  const body = await sitemapResponse.text();
  const locations = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (locations.length === 0) fail("/sitemap.xml contains no <loc> entries");

  for (const route of publicRoutes) {
    if (!locations.includes(`${base}${route}`)) fail(`/sitemap.xml is missing ${route}`);
  }

  for (const location of locations) {
    let path: string;
    try {
      const url = new URL(location);
      if (url.origin !== new URL(base).origin) {
        fail(`sitemap URL ${location} is not on ${base}; check NEXT_PUBLIC_SITE_URL`);
        continue;
      }
      path = `${url.pathname}${url.search}`;
    } catch {
      fail(`sitemap URL ${location} is not a valid absolute URL`);
      continue;
    }

    const response = await get(path);
    if (response.status !== 200) fail(`sitemap URL ${location} answered ${response.status}`);
  }
  notes.push(`sitemap: ${locations.length} URLs, all 200`);
}

for (const link of linkTargets) {
  const response = await get(link);
  if (response.status >= 400) fail(`broken internal link ${link} (${response.status})`);
}
notes.push(`link crawl: ${linkTargets.size} internal links checked`);

if (enquiryRequested) {
  /* The reserved @example.test address is what `npm run db:enquiry:clear`
     deletes, so this check leaves no real enquiry behind. The startedAt value
     is older than the three-second time trap on purpose. */
  const startedAt = Date.now() - 10_000;
  const response = await fetch(`${base}/api/enquiry`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      payload: {
        name: "Stage 17 walkthrough",
        email: "stage17@example.test",
        businessName: "Walkthrough Ltd",
        challenge: "Checking that the deployed enquiry path writes to the database.",
        needs: ["website"],
        websitePurpose: "A production smoke test.",
        goal: "Confirm the enquiry reaches the dashboard.",
        timeline: "Within 1–3 months",
        engagement: "One-time project",
      },
      honeypot: "",
      startedAt,
    }),
    signal: AbortSignal.timeout(20_000),
  });

  const body = (await response.json().catch(() => null)) as {
    reference?: string;
    error?: string;
  } | null;

  if (response.status !== 200 || !body?.reference) {
    fail(
      `enquiry POST answered ${response.status}${body?.error ? ` (${body.error})` : ""}, expected 200 and a reference`,
    );
  } else {
    notes.push(`enquiry written: ${body.reference} (remove with npm run db:enquiry:clear)`);
  }
}

const adminResponse = await get("/admin", "manual");
if (adminResponse.status < 300 || adminResponse.status >= 400) {
  fail(`/admin answered ${adminResponse.status}, expected a redirect to sign in`);
} else if (!(adminResponse.headers.get("location") ?? "").includes("/admin/login")) {
  fail(`/admin redirects to ${adminResponse.headers.get("location") ?? "nowhere"}`);
}

const styleGuide = await get("/design-system");
if (styleGuide.status === 200) {
  const html = await styleGuide.text();
  if (!/noindex/i.test(metaName(html, "robots") ?? "")) {
    fail("/design-system is public and indexable");
  }
} else if (styleGuide.status !== 404) {
  fail(`/design-system answered ${styleGuide.status}, expected 404 or a noindex page`);
}

const missing = await get("/stage-16-audit-missing-page");
if (missing.status !== 404) fail(`an unknown path answered ${missing.status}, expected 404`);

console.log("");
for (const note of notes) console.log(`  ok    ${note}`);
for (const failure of failures) console.log(`  FAIL  ${failure}`);
console.log("");

if (failures.length > 0) {
  console.log(`${failures.length} check(s) failed.`);
  process.exit(1);
}

console.log(`All checks passed across ${publicRoutes.length} public routes.`);

export {};
