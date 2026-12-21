# Design notes

Read this before changing how the site looks. Earlier passes kept stacking effects (boot screen, status HUD, scanlines, canvas field, tilt, sheens, ghost numerals, gradient thumbnails). The Dec 2026 tidy removed them and kept the dark terminal identity. Add things only when they carry information or personality.

## What it should feel like

A sysadmin's own box: dark, plain, a bit dry. The homepage terminal is the centrepiece and the place for personality (`roll d20`, `music`, `theme`, `changelog`). The rest of the page reads normally for someone who never types a command.

## Colour schemes (`css/style.css`, picker in `js/theme.js`)

Phosphor is the default. Every scheme sets the same names:
`--bg --bg-elev --bg-elev-2 --text --text-dim --accent --border --danger --warning`.

| Scheme | bg | text | accent |
|---|---|---|---|
| phosphor | `#0c100f` | `#d9e6de` | `#62d394` |
| amber | `#110d08` | `#f1e2c6` | `#f6a930` |
| ice | `#0b1017` | `#dbe4f0` | `#7fc6ff` |
| blackout | `#000000` | `#f4f4f4` | `#ff4f5a` |
| paper (light) | `#eef1ef` | `#14191c` | `#136b45` |

To add one: add a `[data-theme="name"]` block in the CSS and an entry in `THEMES` in `js/theme.js`. The choice is stored in `localStorage`; a one-line script in each page's `<head>` applies it before paint.

## Type

Red Hat Mono for headings, navigation, labels and the terminal; Red Hat Text for reading. Self-hosted from `/fonts` (SIL OFL), no Google Fonts. Scale is 16px base, 1.2 ratio. Numbers in running text stay at text size.

## Rules of thumb

- Section headings are paths (`~/work`). The `~/` is decoration (`aria-hidden`).
- No numbered markers unless the content is a sequence.
- No gradient text, glows, icon tiles, traffic-light window dots or decorative motion.
- The terminal only prints things that are true, or obviously jokes. No invented system stats.
- Every number should match its case study.

## Live data

- **Last deploy** line under `~/homelab` comes from the public GitHub Actions API.
- **Service status** column stays hidden until an Uptime Kuma public status page is configured: set `data-kuma` (base URL reachable from the browser, e.g. an nginx proxy path) and `data-slug` on the `.lab` table. Row `data-monitor` values must match Kuma monitor names.
