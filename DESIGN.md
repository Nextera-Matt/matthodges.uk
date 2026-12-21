# Design notes

Read this before changing how the site looks. Earlier passes kept adding effects (boot screen, status HUD, scanlines, canvas field, tilt, sheens, ghost numerals); the Dec 2026 redesign removed them. Add things only when they carry information.

## Who it is for

Hiring managers, engineering leads and recruiters deciding whether to talk to Matt. The page has two jobs: show measured results quickly, and make contact easy.

## The one loud thing

The **before/after ledger** on the homepage. Old value struck through, new value large in signal green. It is the only animated element: on load each old value is struck, then the new value lands. Everything else stays quiet. Don't add a second loud thing; if something new deserves attention, make it a ledger row.

## Tokens (`css/style.css`)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#eef1ef` | `#121618` | Page background (cool steel, not cream) |
| `--panel` | `#f8faf9` | `#1a1f22` | Form and call-to-action surfaces |
| `--ink` | `#14191c` | `#e3e8e5` | Text, section rules, primary buttons |
| `--graphite` | `#4d585e` | `#9aa5a1` | Secondary text, struck values |
| `--rule` | `#c6cfcb` | `#2e363a` | Hairlines between rows |
| `--signal` | `#136b45` | `#66c494` | "After" values, links, focus. Nothing else. |

Console blocks (real script output on tool pages) stay dark in both schemes and have no window chrome.

Older names (`--bg`, `--text-dim`, `--accent`, `--brand`, `--border` …) are aliases so inline styles in case-study pages keep working. Use the new names in new code.

## Type

Red Hat Display (headings), Red Hat Text (body), Red Hat Mono (ledger figures, consoles). One family, chosen because it is Red Hat's own and Matt works on RHEL and Rocky. Self-hosted from `/fonts` (SIL OFL); no Google Fonts request.

Scale: 17px base, 1.25 ratio (`--step--1` to `--step-5`), plus `--step-display` for the homepage name only. Body copy stays under ~66ch.

## Layout

- Left aligned throughout.
- Sections open with a 2px ink rule. Long sections use the **rail**: heading and one-line summary on the left (4/12), content on the right (8/12). Case studies use the same rail automatically (`.card > h2` sits in the left column).
- Indexes (projects, tools, principles) are entries with a top rule, not boxed cards, and have no thumbnails unless there is a real screenshot.

## Rules of thumb

- No numbered markers unless the content is a sequence (the four-step process on How I work is; homepage sections are not).
- No all-caps labels, gradient text, icon tiles, pills with glows, or decorative motion.
- Tags are plain facts: small text in a thin outline.
- Every number shown should match its case study. If a figure changes, change it in both places.
