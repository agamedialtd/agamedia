# AGA Media — Design Direction and Design System

**Status:** approved 16 Dec 2026 · applies from Stage 2 onward
**Authority:** Universal Frontend Design principles outrank every reference and every supporting skill.

---

## 1. Reference material

**Primary reference websites**
- https://www.osmo.supply/ — interaction craft, radial composition, section rhythm
- https://mobbin.com/mcp — typographic discipline, restraint, component patterns
- https://premotio.com/ — cinematic motion, scroll-scrubbed 3D work presentation

**Supplied screenshots:** `docs/design-references/`

**Original instruction:** treat the reference websites as the primary visual reference and the screenshots as supplementary. Identify what to adopt, adapt or avoid for this product, its audience and its requirements. Build a cohesive system. Do not copy layouts or identity. If a reference cannot be inspected, say so rather than pretending.

---

## 2. Inspection log (what was actually looked at)

| Reference | Method | Coverage | Limitation |
|---|---|---|---|
| Osmo Supply screenshot | served locally, sliced into 10 viewports at 1440px | hero, reel, about card, platform, toolkit tabs, benefits, community, testimonial, pricing, showcase, demo vault, footer | static capture, hover and motion states not observed |
| Mobbin MCP screenshot | served locally, sliced into 13 viewports at 1440px | nav, hero, product frame, social proof, chat demo, feature accordion, prompt cards, testimonial, FAQ, final CTA, dark footer | static capture, carousel states not observed |
| Premotio | live visit in Playwright, preloader allowed to finish, three viewports plus computed styles | nav, loader, 3D card ring, section language | scroll-scrubbed sequence observed only partially |

Observed facts worth keeping: Osmo sits on a warm off-white `#f2f2f0` with black bands and a single violet; Mobbin is pure white and `#f5f5f5` with `#1d1d1f` ink and no accent colour at all; Premotio uses `#f5f5f7` with Inter Tight, 99px display type and a floating pill nav.

---

## 3. What we take, change and refuse

### Osmo Supply

| Take | Adapt | Refuse |
|---|---|---|
| Floating detached nav as a control surface | make it a light bar with a hairline base and one blue CTA | dark pill on a corporate site reads as a dev tool |
| Hairline dividers interrupted by a mono label | becomes the `SectionLabel` component used site-wide | ridiculously small 10px footer type |
| Circular and radial composition grammar | reduced to a single infrastructure diagram motif in the hero and approach section | arc-fanned card decks and kidney-shaped masks are an Osmo signature |
| Index numbers and mono metadata | keep, as the documentation voice of the brand | hand-written script annotations and arrows |
| Single-object testimonial (one card, quote first) | keep the concept, drop the violet fill | lime green anywhere in this brand |
| Oversized cropped footer wordmark | keep, in ink on paper | tilted sticker cards with 3D perspective |
| Pricing courage: one accent card, one neutral card | keep if pricing ever ships | two competing accent colours |

### Mobbin MCP

| Take | Adapt | Refuse |
|---|---|---|
| Extreme navigation restraint: logo left, three links, one action | keep for desktop, add the mobile dialog | zero accent colour, this brand needs a signal |
| Centred display headline plus one grey sentence, repeated as rhythm | keep for section openers | 1.5 screen of whitespace between sections |
| Product-in-a-soft-frame container | becomes `MediaFrame` for all project imagery | generic grey placeholder cards |
| Stacked list where one category is active and the rest recede | becomes the solutions accordion list | centred every section without variation |
| FAQ rows on light grey with chevrons | adopt verbatim as a behaviour, restyled to our tokens | rounded-pill everything |
| Giant centred quote with circular avatar | adopt for testimonials | full-width grey slabs with no edge treatment |
| Dark footer with rounded top and ghosted wordmark | adopt, in ink, with the cropped wordmark instead of a ghost | cookie bar overlapping the wordmark |

### Premotio

| Take | Adapt | Refuse |
|---|---|---|
| Real work arranged in space as the 3D subject | the hero shows AGA project surfaces in a spatial lattice, not abstract particles | a 0 to 100 preloader before any content |
| Scroll-scrubbed spatial sequence | one scrubbed section, gated and skippable | more than 2,000px of scroll before the first real section |
| Floating pill nav with a black CTA | rejected in favour of the hairline bar, kept as a fallback idea | 40 full-resolution images loading up front |
| Monochrome with a single accent | keep | Inter Tight as the display face, it is the reference's face, not ours |

---

## 4. Concept: Infrastructure, made visible

The site should read like a well-run system rather than a portfolio template. Three devices carry the identity.

1. **Hairline diagram language.** 1px rules, corner ticks, node dots, connecting paths, monospaced index numbers (`01 — 10`), a divider that is interrupted by a label. Technical, calm, and cheap to render.
2. **One accent used as a signal.** Electric royal blue appears only on: active navigation, focus rings, link underlines, one accent panel per page, and the single travelling pulse inside the hero diagram. Everything else is ink, paper and grey.
3. **Evidence over decoration.** The largest objects on any page are real project surfaces inside soft frames. Where no imagery exists, the card is typographic and the section hides itself; nothing is faked.

---

## 5. Design principles

1. Type does the work; decoration is a last resort.
2. Every section answers one question and then stops.
3. Hierarchy through weight, scale and space, never through colour alone.
4. Motion explains a change of state or it does not happen.
5. Mobile is a designed layout, not a compressed desktop one.
6. If a claim cannot be evidenced, it is not on the page.
7. The blue is a punctuation mark, not a paragraph.
---

## 6. Tokens

These are the concrete values Stage 2 implements in Tailwind `@theme`. Nothing outside this list gets invented mid-build.

### Colour

| Token | Value | Use | Contrast |
|---|---|---|---|
| `paper` | `#F6F5F2` | page background | base |
| `paper-2` | `#EDEBE6` | alternating band, quiet cards | base |
| `ink` | `#0A0A0B` | text, primary button, dark bands | 18.9:1 on paper |
| `ink-2` | `#16171A` | dark section surface | - |
| `muted` | `#5F6168` | secondary copy | 6.6:1 on paper |
| `line` | `rgba(10,10,11,0.12)` | hairlines, card borders | decorative |
| `line-strong` | `rgba(10,10,11,0.24)` | focus-adjacent borders, table rules | decorative |
| `signal` | `#2337FF` | accent: active, links, one panel | 6.3:1 on paper, 6.8:1 white on it |
| `signal-ink` | `#1B27C7` | small blue text, hover | 8.4:1 on paper |
| `signal-wash` | `#E7EAFF` | tinted surface, selected state | - |
| `danger` | `#C4231B` | form errors only | 5.4:1 on paper |
| `success` | `#1E6B3A` | confirmation only | 5.9:1 on paper |

Rules: text is `ink` or `muted`, never blue, except links. No gradient fills. No blue body copy. Dark bands use `ink` with `paper` text.

### Type

| Token | Value |
|---|---|
| `font-sans` | Instrument Sans, variable, weights 400-700 |
| `font-mono` | Geist Mono, variable, weights 400-600 |
| `text-display` | `clamp(2.6rem, 7vw, 6rem)` / 0.94 / -0.035em / 500 |
| `text-h1` | `clamp(2.25rem, 4.6vw, 3.6rem)` / 1.02 / -0.03em / 500 |
| `text-h2` | `clamp(1.8rem, 3.4vw, 2.6rem)` / 1.08 / -0.02em / 500 |
| `text-h3` | `1.375rem` / 1.25 / -0.01em / 600 |
| `text-body` | `1.0625rem` / 1.6 / 400 |
| `text-body-lg` | `1.1875rem` / 1.55 / 400 |
| `text-small` | `0.875rem` / 1.5 / 400 |
| `text-label` | `0.6875rem` / 1 / 0.14em uppercase / mono / 500 |

Body text never below 15px on mobile. Labels are the only sub-14px text.

### Space, radius, grid

| Token | Value |
|---|---|
| spacing base | 4px; used as 1,2,3,4,6,8,12,16,20,24,32 (x4px) |
| section rhythm | 80px mobile, 128px tablet, 144px desktop |
| container | 1280px max, 20px gutter at 360, 24px above 768, 32px above 1280 |
| grid | 12 column desktop, 6 column tablet, 4 column mobile |
| radius | `xs 2px` inputs and tags, `sm 6px` buttons, `md 10px` cards, `lg 24px` media frames, `full` pills only |
| border | always 1px; never 2px except focus rings |

### Motion

| Token | Value |
|---|---|
| `dur-fast` | 160ms |
| `dur-base` | 280ms |
| `dur-slow` | 480ms |
| `dur-ceremonial` | 900ms, hero only |
| `ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` |

Allowed properties: transform and opacity. Everything else is a bug. No animation blocks input, navigation or reading.

### Breakpoints

`sm 480` · `md 768` · `lg 1024` · `xl 1280` · `2xl 1536`

---

## 7. Components and their states

Every component ships with default, hover, focus-visible, active, disabled, loading and error where relevant. No component ships with only a default state.

| Component | Variants | Notes |
|---|---|---|
| `Header` | light, scrolled | hairline base appears after 8px scroll, never hides |
| `MobileNav` | dialog | focus trap, Escape, background inert, focus returns to trigger |
| `Button` | primary, secondary, ghost, inverse, inverse-secondary | primary ink fill, secondary hairline, ghost text, inverse pair for the ink surface. All 44px min height. Variants are explicit because a Tailwind utility cannot be overridden by class order. |
| `ArrowLink` | inline, block | underline offset 4px, arrow translates 4px on hover, none under reduced motion |
| `SectionLabel` | default | hairline with an interrupting mono label, the brand's signature divider |
| `ProjectCard` | large, row, list | metadata uses mono labels; hover reveals category and year, never hides the title |
| `MediaFrame` | paper, ink, signal | soft frame around real work, 24px radius, 1px border, no shadow |
| `SolutionsList` | accordion | one open at a time on desktop, all collapsed on mobile by default |
| `Testimonial` | card, inline | quote first, then avatar, name, role, organisation, project link |
| `ProcessSteps` | numbered rail | 01 Discover, 02 Strategise, 03 Build, 04 Optimise |
| `FAQRow` | accordion | native `details`/`summary` or a controlled list with correct ARIA |
| `Form` | stepper | numbered rail, one question group per step, review before submit |
| `Field` | text, textarea, select, checkbox, radio card | label always visible, hint and error wired with `aria-describedby` |
| `Table` | admin | stacked rows at 360, no horizontal scroll trap |
| `EmptyState` | default | used where content legitimately does not exist yet |
| `Footer` | default | columns, legal row, cropped wordmark |
---

## 8. Motion specification

One library only: GSAP with ScrollTrigger, and Lenis for scroll smoothing. The hero's lattice is hand-written WebGL2 with no 3D library (D97). No Framer Motion, no Motion One, no Vanta, no Three.js, no second 3D or animation library.

| Moment | Behaviour | Duration | Reduced motion |
|---|---|---|---|
| Hero entrance | the static poster renders first; the WebGL layer fades in over it once the gate allows | 900ms | poster only, no canvas |
| Section reveal | opacity 0 to 1, y 24 to 0, batched per section | 480ms | instant |
| Section label rule | width 0 to 100% | 480ms | instant |
| Project card hover | metadata fades in, frame border strengthens | 200ms | instant, metadata always visible |
| Work rail (desktop >= 1024) | horizontal scrub tied to scroll | scroll-linked | becomes a vertical grid |
| Footer wordmark | 8 percent parallax | scroll-linked | static |
| Cursor affordance (portfolio only) | small pill following the pointer over cards | 120ms follow | disabled entirely |
| Form step change | outgoing step opacity 0, incoming step opacity 1 with 8px rise | 280ms | instant |
| Button press | scale 0.98 | 120ms | instant |

Gates, all applied in one capability check that runs before any motion code loads:

```
motion allowed = NOT prefers-reduced-motion AND NOT saveData
webgl allowed  = motion allowed AND viewport >= 1024px AND deviceMemory >= 4 AND hardwareConcurrency >= 4
```

The hero always renders its static poster first; the 3D layer fades in over it and is removed again if the frame budget collapses.

---

## 9. Mobile behaviour

- Hero is a designed composition: headline, one sentence, two stacked actions, the diagram as a static SVG. No WebGL, no parallax, no cursor affordance.
- Sticky header collapses to logo, menu button and one action. The action is never inside the menu.
- A persistent `Start a project` pill appears after one viewport of scroll and disappears while a form is focused.
- Project cards become full-bleed stacked rows with the image above the title, not a squeezed grid.
- The solutions accordion becomes a set of cards that expand in place.
- The enquiry form is a single column, progress visible at all times, back always available, no horizontal step indicator.
- Admin tables stack into rows with labelled values, never a horizontally scrolled table.
- Tap targets 44px minimum, 8px minimum separation. No hover-only information anywhere.

---

## 10. Accessibility rules

- Target WCAG 2.2 AA. Focus visible on everything, 2px ink ring with 2px offset, blue only when the surface is ink.
- Skip link to main content on every page, first tab stop.
- One `h1` per page; heading levels never skip.
- Images: real alt text, empty alt for decoration, explicit width and height to prevent shift.
- Forms: visible labels, `aria-describedby` for hints and errors, errors announced by a live region, error summary at the top of the step.
- Colour is never the only signal: state changes carry text or shape.
- `prefers-reduced-motion` honoured at the CSS level as well as the JS gate, so a failure in JS never animates.
- Keyboard: every interactive element reachable, Escape closes overlays, focus returns to the trigger.
- Text over imagery always sits on a solid surface or a scrim of at least 60 percent ink.

---

## 11. Anti-patterns (explicitly banned)

- Generic floating particles, robot heads, AI brains, glowing wireframe globes.
- Blue gradients as a substitute for hierarchy.
- Every project presented on the same laptop mockup.
- Scroll hijacking, scroll-jacked timelines, or a preloader that gates content.
- Carousels that autoplay or hide content behind dots.
- Two accent colours, or a lime accent borrowed from a reference.
- Hand-written script annotations, tilted sticker cards, kidney-shaped section masks.
- Text below 15px in body copy, and hover-only information.
- Decorative charts in the admin dashboard.
- Invented statistics, testimonials, client logos or team members.

---

## 12. Open design decisions

| Decision | Blocked by | Default if unresolved |
|---|---|---|
| Logo lockup and placement | supplied 24 Dec 2026 | the exported lockup in the pill (light), the footer, the drawer, the admin header, the icons and `/og` (D18) |
| Hero 3D subject | portfolio imagery not supplied | abstract structural lattice (shipped as WebGL2, D97), replaced once real screens exist |
| Footer sign-off | none | the lockup in ink at 420px, centred, replacing the cropped `AGAMEDIA` type (D31, D18) |
| Accent panel per page | none | hero diagram tick marks and one CTA surface |
| Photography tone | founder and project imagery not supplied | paper-toned frames, no stock photography |