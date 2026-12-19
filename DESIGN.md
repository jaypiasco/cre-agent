# CRE-Agent AP Workbench — Design System (`DESIGN.md`)

> Architectural Limestone & Blueprint Navy — calm institutional authority tailored for commercial real estate accounts payable, distinct from OpsPilot's warm parchment & forest sage palette.

## Visual Philosophy
- **Architectural Clarity**: Crisp limestone paper canvas, drafting-stone secondary surfaces, and deep blueprint navy accents evoke structural drawings and institutional property ledgers.
- **Organic Technical UI**: Crisp `1px` hairline borders (`#D7DDE3`), uppercase tracked monospace micro-labels, and `tabular-nums` numerals anchor every invoice, GL allocation, and audit trace in verifiable precision.
- **Strict Flat Discipline**:
  - **Zero drop shadows** (`shadow-none`) across cards, modals, buttons, and headers.
  - **Zero gradients** — solid, flat tonal fills only.
  - **No decorative pastel icon badges** (no rounded-square or circular icon containers next to headings or cards). Use `lucide-react` strictly for functional UI icons (`ArrowRight`, upload, search, copy, key, status).

## Color Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Canvas (`--background`) | `#F6F7F8` | Cool limestone alabaster primary backdrop |
| Surface Stone (`--stone-surface` / `--card`) | `#ECEFF2` | Drafting-stone secondary panels, specimen cards, table headers, closing CTA band |
| Surface White | `#FFFFFF` | Inner crisp input/form wells where extra contrast is needed |
| Hairline Border (`--border`) | `#D7DDE3` | All structural `1px` borders, horizontal rules, and grid dividers |
| Primary Ink (`--foreground`) | `#14181F` | Graphite charcoal ink for headings, body copy, and financial figures |
| Muted Slate (`--muted-foreground`) | `#5B6573` | Secondary metadata, descriptions, timestamps, and micro-labels |
| Blueprint Navy (`--primary` / `--blueprint`) | `#1B435E` | Primary CTA accent, active indicators, focus borders (`#FFFFFF` ink on fill) |
| Blueprint Hover (`--blueprint-hover`) | `#143348` | Primary button hover state |
| Blueprint Tint (`--blueprint-tint`) | `#EBF1F6` | Subtle `VALID` / verified semantic status fill (`#BDD0DE` border) |
| Burnished Ochre (`--ochre`) | `#9A4D06` | `NEEDS_REVIEW` / variance warning semantic ink (`#FDF3E6` fill, `#E8CBA6` border) |
| Brick Crimson (`--destructive`) | `#A61C1C` | `ERROR` / out-of-balance alerts (`#FBECEC` fill, `#E5BABA` border) |

## Typography
- **Display & Section Headings**: `Newsreader` (`--font-newsreader`) — editorial serif with tight negative tracking (`-0.015em` to `-0.025em`) for calm, high-authority headlines.
- **UI & Body Text**: `Inter` (`--font-inter`) — crisp sans-serif for controls, body copy, and descriptions. Enforce `font-variant-numeric: tabular-nums` on all currency amounts, invoice numbers, GL codes, dates, and trace IDs.
- **Micro-Labels & Technical Codes**: `JetBrains Mono` (`--font-jetbrains-mono`) — uppercase `10px`–`11px` with `0.12em` letter-spacing for section indices (`01 / INGESTION`), status tags, trace IDs, and artifact badges.

## Shapes & Elevation
- **Elevation**: Strictly flat (`box-shadow: none`). Hierarchy comes solely from surface tone (`#F6F7F8` → `#ECEFF2`), `1px` hairline borders (`#D7DDE3`), type scale, and whitespace.
- **Corner Radius**: Drafting-table geometry — `4px` (`0.25rem`) for buttons, inputs, and status tags; `6px`–`8px` (`0.375rem`–`0.5rem`) for specimen and panel containers.

## Route Structure & Onboarding
- **`/`**: Editorial landing page (`frontend/src/app/page.tsx`) with scroll progress bar, interactive Invoice Validation Specimen, 4-column hairline capabilities grid, 3-step pipeline walkthrough, **Mock Demo vs. BYOK setup chooser**, and closing CTA.
- **`/workbench`**: Dedicated AP Workbench (`frontend/src/app/workbench/page.tsx`) with first-visit **Mock Demo vs. Bring Your Own Key** onboarding modal (re-openable from the header via **Setup Guide**, and pre-selectable via `?setup=mock` or `?setup=byok`).

## Motion
- Scroll-triggered reveals via CSS `@keyframes` + `"use client"` `<Reveal>` wrapper (`IntersectionObserver`, `threshold: 0.15`, trigger once, variants: `up`, `left`, `right`, `scale`, `line`).
- Continuous scroll-linked `2px` blueprint hairline progress bar on the sticky header (`transform: scaleX(...)`, passive scroll listener).
- Specimen tab switch transitions (`specimen-panel-enter`) and hairline/button micro-interactions.
- Animates `transform` and `opacity` only (compositor-friendly) and respects `prefers-reduced-motion: reduce`.
