# Assets: where things go and what is needed

## 1. Where to put files

Drop every raw file into `assets-inbox/`. Do not rename, move or optimise anything first. That folder is ignored by git and never served by the website.

```
assets-inbox/
  brand/            logo files, favicon source, any brand notes
  work/
    noc-voting-platform/
    okoiya/
    goshbeth/
    rccg-rehoboth-centre/
    lush-hairs/
  team/             founder photograph
  testimonials/     author photographs
  documents/        testimonial text, project notes, anything written
```

When files are in place, tell Cline. Cline resizes, converts to WebP, strips metadata and writes the publishable versions into `public/images/...`, then records alt text and dimensions.

File naming: lower case, hyphens, no spaces. `vote-confirmation.jpg`, not `IMG_4821 (1).JPG`.

## 2. Specification

| Asset | Format | Size | Notes |
|---|---|---|---|
| Primary logo | SVG | any | vector, transparent background, no baked-in shadow |
| Logo fallback | PNG | 1200px wide, transparent | only if no SVG exists |
| Favicon source | SVG or PNG | 512x512 | simplified mark, must read at 16px |
| Project images | JPG or PNG | longest side 2400px | originals can be larger, they will be resized |
| Founder photograph | JPG | longest side 2000px | natural light, real workspace, no stock imagery |
| Testimonial portraits | JPG | 800x800 | face centred, square crop |
| Social preview | JPG | 1200x630 | can be produced by us from the logo plus a project image |

Images with text baked in (screenshots) are welcome. Do not apply filters, borders or phone frames.

## 2b. Client logos (homepage marquee)

Drop one file per client into `public/brand/clients/`. Matching is done on a
normalised key (lower case, letters and digits only), so the filename's case and
spacing do not matter — `Verse-telecom.svg`, `verse-telecom.svg` and
`Verse_Telecom.svg` all resolve to the same client, and the real filename is used
in the URL so a case-sensitive host still serves it. No code change is needed
when a file is added or replaced.

| File as supplied | Client shown | Case study |
|---|---|---|
| `Verse-telecom.svg` | Verse Telecom | `/work/noc-voting-platform` (NOC Voting Platform was built for them) |
| `okoiya.svg` | Okoiya | `/work/okoiya` |
| `Goshbeth.svg` | Goshbeth Limited | `/work/goshbeth` |
| `rccg-rehoboth-centre.svg` | RCCG Rehoboth Centre | `/work/rccg-rehoboth-centre` |
| `lush_hairs..svg` | Lush Hairs | `/work/lush-hairs` |

Past clients with no case study yet are shown after the five above, named from
their filename: `E18.svg` → E18, `foursquare.svg` → Foursquare,
`Just-Fit-Couture.svg` → Just Fit Couture, `Neema_ Farms .svg` → Neema Farms,
`rite-dough.svg` → Rite Dough. Overrides live in `pastClientNames` in
`src/content/clients.ts`; delete the entry (or the file) and the company leaves
the strip. When one of them gets a project page, move it into `portfolioClients`
with its `projectSlug`.

- Format: SVG preferred; `.png` and `.webp` also work. A vector file wins when
  both are supplied.
- Transparent background, no baked-in shadow, no white card behind the mark.
- Rendered height is 32 px (36 px on desktop) and capped at 168 px wide, so a
  mark should read at that size and be mostly dark ink (the strip is light).
- Keep each file under ~100 KB; these are served as supplied.
- The strip's speed is fixed per mark (9 s each), so adding logos lengthens the
  loop rather than making it faster.

The list and the resolution rule live in `src/content/clients.ts` and are tested
in `src/content/clients.test.ts`.

## 3. What is still missing (checklist)

**Brand**
- [ ] Logo, vector
- [ ] Favicon source
- [ ] Any existing brand notes or colour references

**Identity and contact**
- [ ] Business email address used for enquiries
- [ ] WhatsApp number to display
- [ ] Business location to display (city and country is enough)
- [ ] Social profile URLs
- [ ] Final domain name

**Portfolio, one block per project**
- [ ] Your role on the project (owner, sole developer, designer, contributor)
- [ ] Client or organisation name as it may be published
- [ ] Industry
- [ ] Completion year
- [ ] Technology used
- [ ] What the client needed before you started
- [ ] What you built, in plain language
- [ ] Deliverables list
- [ ] Any verified outcome (numbers only if you can evidence them)
- [x] 2 to 5 images: interface screens, before and after, or real photography — supplied 24 Dec 2026: one cover per project plus 2–4 more captures each, two of them phone recordings with poster stills (`npm run db:media:import`, 18F)

**Testimonials**
- [ ] Exact quote text, unedited
- [ ] Author name, role, organisation
- [ ] Written permission to publish
- [ ] Optional portrait

**About**
- [x] Founder photograph — supplied 24 Dec 2026 as a 451x451 PNG, placed at `public/images/team/founder-portrait.png`; the About section still hides until the story, role and experience below are supplied
- [x] Short founder story in your own words — supplied 24 Dec 2026: role, the line "Building beyond the brief." and four paragraphs, in `src/content/about.ts`
- [x] Years of relevant experience and in what — supplied as four experience lines (telecommunications and network operations, digital design, product development, AGA Media founded 2021)
- [ ] Company values, three to five

**Insights**
- [ ] Three article drafts, or none at all and the section stays hidden

## 4. Per-project intake (the folder names the site actually uses)

The five project folders under `assets-inbox/work/` are already created and match the
slugs in the database. Drop files into the named folder; do not rename, crop or
compress them first.

```
assets-inbox/work/noc-voting-platform/
  01-cover.jpg        the one image that carries the project
  02-ui.jpg           a second screen, a flow, a detail
  03-mobile.jpg       a phone screen, uncropped
  ...
```

| File | What it becomes | Required |
|---|---|---|
| `01-cover.*` | the work card, the case-study hero, the home deck frame | one per project, before any frame can ship |
| `02-…`, `03-…` | the case-study gallery, two-up 4:3 frames | 1–4 per project |
| `NN-mobile.*` | the phone treatment | optional |
| `logo-*` | favicon and the `/og` share card; the footer mark if it survives at small sizes | vector preferred; the JPG we have is not enough for the pill |

Two more rules for the folder:

- **`alt.json`** — a small JSON file mapping each file name to its alt text. The public
  gate refuses media without alt text, so the importer will not guess. Example:
  `{ "01-cover.png": "Goshbeth Limited homepage: …" }`.
- **A video needs a poster.** An MP4 cover is stored with a still beside it named
  `<name>-poster.png` (so `01-cover.mp4` + `01-cover-poster.png`). The index, the deck
  and the cards show the still with a mono "Video" chip; the case study plays the file
  in place, muted and looping with no native controls (D114). Without the poster the
  video is refused.

Import with `npm run db:media:import` (`--dry` to preview, `--force` to replace a
project's existing media, or name one slug). It validates every file from its bytes with
the same rules the admin uploader uses, copies it to `public/uploads/YYYY/MM/`, and
writes the asset and project rows together.

**Brand.** `assets-inbox/brand/logo-1024.png` is the artwork: black lockup on a white
square with a wide margin. `logo.svg` is a CorelDRAW export that draws its lettering with
SVG fonts, which Chromium no longer renders, so it is not shipped. `npm run brand:export`
measures the artwork's real bounding box and writes `public/brand/aga-media-logo.png`
(ink, transparent), `public/brand/aga-media-logo-light.png` (paper, transparent) and the
`favicon.ico`, `icon.png` and `apple-icon.png` app files. Re-run it whenever the source
changes; nothing else generates those six files.

What happens to them: the format is sniffed from the bytes rather than trusted from the
browser, the real dimensions are read, and alt text is required. The file is then copied
as supplied to `public/uploads/YYYY/MM/<id>.<ext>` and attached to the project; it is not
re-encoded here — `next/image` resizes and re-encodes per request at the width the page
renders. The public gate refuses any image without alt text and measured dimensions, so
nothing half-finished can reach a page.

Limits the uploader enforces: PNG, JPEG or WebP only, 5 MB per file, signature
checked against the bytes rather than the browser's claim (Stage 13 rules). The
filesystem driver writes locally only; on Vercel uploads need a blob store (D109).
