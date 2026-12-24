# AGA Media — Design direction v2 (Stage 18, direction D)

**Status:** adopted 23 Dec 2026 · supersedes `DESIGN_DIRECTION.md` §3–6 for the public site. The original document stays as the Stage 0 audit and record; where the two disagree, this file wins.

**Direction D — reference-led editorial.** The composition comes from the two captures in `docs/design-references/` (Osmo Supply, Mobbin MCP). The copy, the blue and the facts remain AGA Media's.

---

## 1. What is taken, what is not

| Taken from Osmo | Taken from Mobbin | Refused |
|---|---|---|
| Floating black pill navigation with the wordmark inside it | Restrained white/grey sections | Osmo's violet and neon green |
| Giant centred display headline with an inline asterisk | Soft grey rounded frame around one product shot | Their handwritten annotations, footprint, custom cursor |
| Radial deck of tilted app frames on dashed orbits | Big centred statements; quiet bordered cards | Their copy, illustrations, exact spacing |
| Oversized cropped wordmark in the footer | Mono metadata under titles | Mobbin's ghosted footer wordmark |

Two rules keep it honest: **AGA's blue is the only accent**, and **no frame ships without a real screenshot inside it**.

## 2. Tokens

| Token | Value | Use |
|---|---|---|
| `d-paper` | `#ffffff` | page surface |
| `d-surface` | `#fbfaf8` | cards on paper |
| `d-wash` | `#f6f5f2` | banded sections |
| `d-sand` | `#eceae5` | soft frame around media |
| `d-ink` | `#101114` | text, pill nav |
| `d-muted` | `#5d5f66` | secondary copy |
| `d-line` | `rgba(16,17,20,0.12)` | hairlines, card borders |
| `signal` | `#2337ff` | the one accent: links, primary buttons, active filter, CTA panels, focus rings, bullets, arrows |
| `d-display` | `clamp(2.75rem, 7.2vw, 6.4rem)` / 0.95 / −0.04em / 500 | hero and section statements |
| Frame radius | 28px outer, 20px inner | product frames |
| Card radius | 16px | cards, deck frames |
| Card shadow | `0 18px 40px rgba(15,15,20,0.14)` | deck cards only |

Type: Instrument Sans for everything; Geist Mono for labels, metadata and chips. No serif.

Spacing: 5/6 px gutters on mobile, 8 on desktop; sections 64–96px apart; the page breathes, the type carries it.

## 3. Components

- **Pill nav** — floating, max 560px, black, rounded-full. Wordmark centre-left, links inside on desktop, `Start a project` as the one blue pill, menu button on mobile. Not sticky over content on small screens.
- **Hero** — centred display, one sentence at a time, inline blue asterisk, chip boxes for two nouns, one solid and one quiet button, then the radial deck.
- **Radial deck** — five tilted frames (one per completed project) on two dashed orbits. Cards are real screenshots once supplied; until then they are skeleton frames, labelled.
- **Soft frame** — sand-coloured rounded shell holding one 16:9 product shot with metadata and title over the image.
- **Cards** — white, 16px radius, hairline border, mono meta above the title, blue text link below.
- **Rows** — solutions accordion and approach steps stay as rows, but with the D spacing and the blue arrow.
- **Footer** — CTA line, three link columns, then the supplied lockup (ink, 420px, centred) as the sign-off (D18).

## 4. Rules

1. **Content is visible by default.** Scroll reveals are enhancement only; a screenshot or a crawler must never meet an empty section (D111).
2. **One accent.** Blue only, never as body copy.
3. **No fake imagery.** A frame without a real screenshot shows a labelled skeleton, never a stock or generated project shot.
4. **No invented facts.** Numbers, clients, outcomes and testimonials stay unpublished until verified.
5. **Motion** — transform/opacity, ≤300ms, one reduced-motion branch. The deck does not auto-spin; hover lifts a card 4px. Reveals are scroll-driven CSS and never fade (D117).
6. **Sections hide themselves** when their content is missing (D6), as before.
7. **Contrast** — body text on paper ≥ 4.5:1; the blue is used for links and display accents.

## 5. How D applies to every page

| Page | Treatment |
|---|---|
| Home | Hero + deck, completed-project strip, pattern cards, four solution cards, soft work frame, quote, approach rows, studio statement, insights, CTA |
| Work index | centred statement, filter pills, soft frames per project in a 2-column grid |
| Case study | full-width hero frame, centred title, facts row, editorial body, next project |
| Solutions index | four large cards; category page keeps the nine answers in D type |
| About | centred statement, portrait inside a soft frame once supplied, values as cards |
| Insights | index as rows; article in a narrow measure with a centred header |
| Start a project | one column, card-framed form, progress as a thin blue line |
| Assessment | card-framed questions, result as a soft frame |
| Admin | unchanged until after launch (out of scope for D) |

## 6. Rollout

| Stage | Scope | Gate |
|---|---|---|
| **18A** | this document, tokens, shell, homepage | screenshots at 360/1440, checks |
| 18B | work index + case study | approval |
| 18C | solutions + about + insights | approval |
| 18D | start-a-project + assessment | approval |
| 18E | QA: axe, overflow, reduced motion, audit, deploy | green |
