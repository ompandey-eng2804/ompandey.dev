---
name: ui-craft-anti-slop
description: Enforces precision Swiss-grid, human-crafted tactical dark UI/UX design, disciplined single-accent color architecture, sharp technical geometry, and strict spatial rhythm. Eliminates generic AI-generated UI patterns.
---

# UI Craft & Anti-Slop Design System

Follow these rules strictly on every UI component, page layout, and visual refinement. `ARCHITECTURE.md` is the supreme source of truth for all tokens, fonts, and layout decisions. Never default to generic AI templates.

## 1. Anti-Slop Ban List (Strictly Forbidden)
- **Banned Colors:** Default neon purple/indigo-to-cyan gradients (`#7C3AED`, `#6366F1` glows), cliché Matrix-green neon, rainbow borders, harsh pure `#FFFFFF` text on pure `#000000` (use `--text-primary` on `--bg-void` instead), and uncalibrated default Tailwind grays.
- **Banned Clutter:** Heavy blurry drop-shadows everywhere, fake glassmorphism stacked on busy backgrounds, bouncy/gimmicky animations on static cards, and emojis inside UI labels, headings, or buttons (use clean `1.5px` stroke Lucide/SVG icons instead).
- **Banned Layouts & Metaphors:** Identical 3-column cookie-cutter cards, playful/fairytale metaphors (doors, notebooks, arches, scalloped dividers), and "Coming Soon" placeholder cards.

## 2. Color Architecture (60-30-10 Discipline)
- Define ALL colors as semantic CSS custom properties in `:root` strictly matching `ARCHITECTURE.md` (`--bg-void`, `--bg-surface`, `--bg-elevated`, `--border-hairline`, `--border-active`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--status-live`). Never scatter raw hex codes inside components.
- **60-30-10 Balance:**
  - `60%` calm matte obsidian canvas (`--bg-void`).
  - `30%` slightly shifted dark surfaces (`--bg-surface`, `--bg-elevated`) separated by `1px solid` hairline borders (`--border-hairline`) instead of muddy drop-shadows.
  - `10%` strictly ONE primary accent (`--accent`) reserved for CTAs, active indicators, and key focal highlights.
- **Contrast Floor:** Body text must meet at least **WCAG AA (4.5:1)** and large headings/UI elements at least **3:1**.

## 3. Typography & Google Fonts Mastery
- **Mandatory Google Fonts Setup:** Load fonts cleanly via `<link rel="preconnect" href="https://fonts.googleapis.com">`, `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`, and `&display=swap`. Import only used weights (`400;500;600;700`).
- **Locked Portfolio Type Stack (Do Not Substitute Serifs or Random Fonts):**
  - **Display Headings:** `Space Grotesk` (`600;700`) — tight tracking (`-0.03em` to `-0.04em`), tight line-height (`0.95`–`1.08`), fluid sizing via `clamp()`, `text-wrap: balance`.
  - **Body Copy:** `Inter` (`400;500`) — minimum `16px`, line-height `1.6`, `text-wrap: pretty`, capped measure (`max-width: 60ch`–`65ch`). Never use `Inter` for oversized display headings.
  - **Telemetry / Code / Terminal / Ledger:** `JetBrains Mono` (`400;500`) — `11px`–`12px` uppercase micro-labels with wide tracking (`0.08em`–`0.12em`), and `font-variant-numeric: tabular-nums` on all numbers, dates, and counters.
- Apply `-webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;` globally.

## 4. Precision Technical Geometry (No Soft/Playful Shapes)
- **One Signature Motif Rule:** Maintain sharp, engineered Swiss-grid geometry across the entire site. Strictly FORBID arch-top frames, organic blobs, or scalloped ticket edges.
- **Approved Shape Primitives:**
  - **Crisp Engineered Corners:** Tight `2px`–`6px` border-radius on cards, drawers, and buttons (full pills allowed ONLY for small status badges and `⌘K` triggers).
  - **Subtle Chamfered / Notched Accents:** Clean `10px`–`14px` angled cuts via CSS `clip-path: polygon(...)` sparingly on primary focal containers or CTAs.
  - **Technical Blueprint Details:** Hairline corner crosshairs (`+` marks), `1px` grid dividers, and ONE minimal rotating circular `JetBrains Mono` SVG ring for the flagship build spotlight.
  - **Asymmetric Bento Proportions:** Vary card spans (`col-span-7` + `col-span-5`, featured spotlight + stacked split) instead of rigid equal-height grids.
- **Concentric Border-Radius Rule (Mandatory):** For any nested rounded element inside a padded container, calculate `innerRadius = max(2px, outerRadius - padding)`.

## 5. Spatial Rhythm & Spacing System
- **Strict 4px/8px Grid:** Use consistent scale steps (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128`). Zero arbitrary pixel values like `p-[13px]` or `mt-[27px]`.
- **Law of Proximity (Inner < Outer):**
  - Tight element pairs (heading + subtitle, icon + label): `8px`–`12px`.
  - Card internal padding: `20px`–`24px` mobile, `28px`–`32px` desktop.
  - Between sibling cards: `16px`–`24px`.
  - Between major sections: `80px`–`120px` desktop, `56px`–`72px` mobile.
- **Negative Space Mandate:** Keep at least **35–40% of every viewport open canvas**. Let whitespace group elements before adding extra boxes or borders.
- **Optical Alignment:** Align text baselines across columns; optically nudge icons inside buttons (`1px`) if needed.

## 6. Surface Craft & Restrained Motion
- **Tactile Depth Without Clutter:** Use subtle tonal surface steps, `1px` crisp top inner highlights (`inset 0 1px 0 rgba(255,255,255,0.06)`), and optional ultra-subtle CSS SVG noise texture (`opacity: 0.025`).
- **Refined Motion:** Snappy decelerating easing (`cubic-bezier(0.22, 1, 0.36, 1)`), `180ms`–`260ms` micro-interactions, `350ms`–`550ms` reveals. Animate ONLY GPU-composited properties (`transform`, `opacity`). Strictly respect `@media (prefers-reduced-motion: reduce)`.
- **Zero Harsh Flashes:** All drawers, command palettes, and certificate lightboxes MUST stay dark-themed over dimmed obsidian backdrops.

## 7. Pre-Output Visual Self-Audit
Before completing any UI task, verify:
1. Are all colors pulled strictly from `ARCHITECTURE.md` CSS variables with 60-30-10 discipline and zero AI-slop gradients?
2. Is `Space Grotesk` + `Inter` + `JetBrains Mono` properly linked and applied with tight display tracking and `tabular-nums`?
3. Does every component follow sharp tactical geometry (zero soft arches/blobs) and concentric border-radius?
4. Is the spacing grid clean with clear visual breathing room on both `1440px` desktop and `375px` mobile?