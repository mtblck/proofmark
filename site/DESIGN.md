# Proofmark site: design

The three pages at `/skills/proofmark/` (overview, skills, how it runs). The values live in
`design/tokens.json`; `generated/tokens.css` is made from it with Showpiece's `tokens.mjs`
(see the header of that file). This document says why they are what they are.

## Brief

- **What it is:** Proofmark, a Claude Code plugin that reviews pull requests and audits whole
  projects, in eight review areas, with a verifier that drops findings that don't hold up.
- **Who it's for:** developers who already use Claude Code and want reviews they can trust, in a
  session, on every PR in CI, or before Claude readies its own PR.
- **What the page has to do:** say what it checks and why it can be trusted, then get the
  plugin installed. Install is the one action.
- **Feel:** precise, trustworthy, crafted; serious, classic, quiet, engineered (the brand's
  `direction`, weirdness 3 of 5).
- **Brand:** the Proofmark kit in mtblck/proofmark `brand/`: the P whose bowl is a punch ring
  with a proof-red point, Rethink Sans 600, ink #1c2130, proof red #d23f2a, paper #f6f3ec,
  steel #dfe2e6.

## Assumptions

- No reference brands were given; the precedents were the sister skill pages on this site.
- Every finding, file name and repo on the pages is made up to show the format. None comes
  from a real review.

## Concepts

| | Concept | Idea | Verdict |
|---|---|---|---|
| A | **Hallmark row** | Each review area is a punch on a die. A mark is struck once that area has passed; a skipped area stays a blank ring. | **Picked by Matt.** |
| B | Galley proof | The page as a marked-up proof, with corrections in the margin. | Charming, but it reads as an editor, not a reviewer. |
| C | Verdict ledger | Findings as ledger lines; the verifier strikes the ones that fail. | Kept as one section: the "Nothing posted until it holds up" ledger. |

## Concept card

- **Idea:** a review area counts once it has been struck, like a hallmark on silver.
- **Hero:** the eight-die plate on an ink stage. The marks strike in turn on load; pointing at,
  focusing or tapping a die shows what that area checks.
- **Motion verb:** *struck*. A press of 2 px and a proof-red ring on hover; the red point lands
  last.
- **Carries:**
  - overview: the plate (lead), the area index with a punch per row, the struck findings ledger
    (lead), the limits table marked against the 431-line example;
  - skills: a mini hallmark row on every skill card showing the areas it runs;
  - how it runs: the three places as three marks, the summary comment drawn as the real row;
  - footer on every page: all eight areas struck beside the version.

## System

### Palette

Ink on paper in light mode, paper on ink in dark. Proof red is spent only on the point, the
struck line and the hover ring. The accent for text and links is a darker red (#b5321f) in
light mode and a lighter one (#ff7a63) in dark, so both pass AA. The hero stage stays ink in
both modes.

### Type

Rethink Sans Variable for display and text, IBM Plex Mono for marks, labels and code. Display
runs 44 to 120 px with tight tracking; body text is 17 to 18 px. Every size is a token role
(display, title, subtitle, heading, lead, body, small, label, mark, code, nav).

### Grid and rhythm

A 12-column wrap with Showpiece's spacing scale. Sections alternate paper, steel tint and ink.

### Shape

Plates have a 6 px radius, tags 4 px, buttons are pills. Rings are drawn, never filled.

### Motion

Strike and point keyframes, a slow glint across the plate, once, cross-document view
transitions between the three pages. Reduced motion turns all of it off and shows the marks
already struck.

## Platforms

### Desktop web

The plate is one row of eight dies beside nothing: the headline sits over it.

### Mobile web

The plate goes 4 by 2, tables restack into cards, code scrolls sideways instead of breaking
mid-token, and the header and footer respect safe-area insets. Tap targets are 44 px or more.

## Genericness test

Swap the name and the plate still says "an area passes when it's struck": the marks, the
struck findings and the blank rings for skipped areas only make sense for this product.

## Decisions

- 2026-12-27: Matt picked concept A, Hallmark row.
- C's ledger is borrowed for the verifier section, since the verifier is what makes the
  reviews trustworthy.
- JSON-LD comes from the portfolio's prerender, through Proofmark's `content/projects.json` entry.
- First blind critic score 7.25 (Design 7, Usability 7.5, Creativity 7, Content 8). Its top fixes
  (carrying the row into the inner pages, a lighter skills grid, the how-it-runs diagram, the
  plate hint above the fold, phone code wrapping, footer ending) were made in a second pass.
