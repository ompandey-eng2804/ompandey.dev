# ARCHITECTURE.md — Om Pandey Engineering Portfolio

> **Document Status:** Draft for Approval (Pre-Phase 1 Gate)  
> **Owner:** Om Pandey — B.Tech Cyber Security Undergraduate (Indore, India)  
> **Role:** Principal Frontend Architect & Creative Technologist  
> **Stack:** Vite · React · TypeScript (strict) · Tailwind CSS · Framer Motion · WebGL2/GLSL  
> **Target Aesthetic:** Obsidian Tactical Dark-First · Swiss Grid Precision · Awwwards Technical Restraint

---

## Table of Contents

1. [Product Identity & Non-Negotiable Design Guardrails](#1-product-identity--non-negotiable-design-guardrails)
2. [Design System Specification](#2-design-system-specification)
3. [Complete Page Structure & Interactive Sections](#3-complete-page-structure--interactive-sections)
4. [Technical Architecture & Folder Structure](#4-technical-architecture--folder-structure)
5. [Data-Driven Content Schemas](#5-data-driven-content-schemas)
6. [Custom WebGL2 ASCII-to-Photo Portrait Engine Spec](#6-custom-webgl2-ascii-to-photo-portrait-engine-spec)
7. [Performance Budget & Optimization Strategy](#7-performance-budget--optimization-strategy)
8. [Security Hardening (`vercel.json`)](#8-security-hardening-verceljson)
9. [Accessibility & Reduced Motion Standards](#9-accessibility--reduced-motion-standards)
10. [Phase-Gated Implementation Roadmap](#10-phase-gated-implementation-roadmap)

---

## 1. Product Identity & Non-Negotiable Design Guardrails

### 1.1 Product Identity
- **Subject:** Om Pandey (`OM.PANDEY`) — B.Tech Cyber Security Undergraduate based in Indore, India (`eng.ompandey@gmail.com`).
- **Engineering Focus:**
  - Offline-first desktop systems (`Rust`, `Tauri`, `TypeScript`)
  - Applied AI / Computer Vision pipelines (`Python`, `YOLOv11 Nano`, `BoT-SORT`, `EasyOCR`, explainable medical imaging)
  - Custom GPU web engines (`WebGL2`, `GLSL` fragment shaders, integer pixel-grid snapping, MediaPipe segmentation)
  - Offensive/defensive security fundamentals (CTFs, phishing/scam detection, server security seminars, Linux hardening)
- **Aesthetic Direction:** Obsidian Tactical Dark-First, Swiss grid precision, agency-grade restraint. High contrast through typography scale, hairline `1px` rules, and negative space rather than decorative effects.

### 1.2 Strict Anti-Patterns (Explicitly Forbidden)
Every PR, component, and design revision **must** reject the following:
- **No fairytale / playful metaphors:** Zero wooden doors, physical notebooks, pull-cord light switches, cartoon mascots, or `"Coming Soon"` placeholder cards.
- **No harsh light flashes:** Zero white/cream full-screen flashes during initial load, route/section jumps, or modal/drawer transitions. Canvas stays `#050507` at all times.
- **No heavy video or 3D bloat:** Zero pre-rendered scroll-scrubbed videos and zero `Three.js` / `R3F` runtime dependencies. All real-time visual craft uses a lean custom WebGL2 fragment shader + GPU CSS transforms.
- **No cliché hacker tropes:** Zero green Matrix rain, zero glowing neon rainbow gradients, zero CRT scanline overload.
- **No raw white document embeds:** Zero raw certificate carousels or bright white PDF/image rectangles pasted directly onto the dark page. Credentials live in a structured monospace ledger and open inside a dark frosted-glass verification lightbox.
- **No buzzword fluff:** Never use phrases like *"passionate tech enthusiast"*, *"lifelong learner"*, or *"innovative problem solver"*. Every claim must cite concrete systems, stacks, team roles, events, or measurable metrics.

---

## 2. Design System Specification

### 2.1 Color Palette (Strict 1-Accent Discipline)
Defined as CSS custom properties in `src/styles/tokens.css` and mapped directly into Tailwind theme utilities.

```css
:root {
  /* Surfaces */
  --bg-void: #050507;        /* Primary document canvas */
  --bg-surface: #0D0D12;     /* Cards, dossier drawer, mini-terminal, modals */
  --bg-elevated: #15151D;    /* Hover surfaces, interactive chips, command rows */

  /* Borders */
  --border-hairline: rgba(255, 255, 255, 0.08); /* Default 1px structural rules */
  --border-active: rgba(255, 255, 255, 0.22);   /* Focus, hover, active drawer/card edges */

  /* Typography */
  --text-primary: #F4F4F5;   /* Headings, primary data values */
  --text-secondary: #9494A3; /* Body copy, descriptions, metadata */
  --text-muted: #52525E;     /* Disabled states, subtle indices, structural captions */

  /* Single Primary Accent (<= 10% visual area per viewport) */
  --accent: #C8FF00;         /* Surgical Acid Lime */
  --accent-soft: rgba(200, 255, 0, 0.12);

  /* Semantic Status (availability pulse dot ONLY) */
  --status-live: #22C55E;

  /* Typography Families */
  --font-display: 'Space Grotesk', system-ui, -apple-system, sans-serif;
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Motion Physics */
  --ease-tactical: cubic-bezier(0.22, 1, 0.36, 1);
  --duration-fast: 200ms;
  --duration-base: 260ms;
  --duration-slow: 320ms;

  /* Layout Tokens */
  --header-height: 64px;
  --container-max: 1440px;
  --gutter-desktop: 48px;
  --gutter-mobile: 20px;
  --z-base: 1;
  --z-sticky: 20;
  --z-header: 40;
  --z-drawer: 60;
  --z-overlay: 80;
  --z-palette: 100;
  --z-toast: 120;
}
```

> **Accent Budget Rule:** `--accent` (`#C8FF00`) must occupy **<= 8%** of any rendered viewport. Reserved for active indices, hover highlights, cursor/status accents, terminal prompt carets, and subtle WebGL2 highlight tinting.

### 2.2 Typography Rules
Self-hosted `.woff2` subsets (preferred for zero third-party font flicker & strict CSP) or Google Fonts with `font-display: swap`:

| Role | Font Family | Weights | Size Scale (Desktop / Mobile) | Tracking | Line Height |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | `Space Grotesk` | `700` | `clamp(3.25rem, 8.5vw, 7.5rem)` | `-0.035em` | `0.95` |
| **Section Title** | `Space Grotesk` | `600 / 700` | `clamp(2rem, 4.5vw, 4rem)` | `-0.035em` | `1.0` |
| **Card / Dossier Title** | `Space Grotesk` | `600` | `clamp(1.25rem, 2vw, 1.875rem)` | `-0.025em` | `1.05` |
| **Body Copy** | `Inter` | `400 / 500` | `15px–16px` | `-0.005em` | `1.6` |
| **Telemetry / Micro-labels** | `JetBrains Mono` | `400 / 500` | `11px–12px` (uppercase) | `0.08em` | `1.4` |
| **Terminal / Code / Ledger** | `JetBrains Mono` | `400 / 500` | `12px–13px` | `0.02em` | `1.55` |

### 2.3 Motion Physics
- **Primary Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (snappy deceleration, zero overshoot bounce).
- **Duration Envelope:** `200ms–320ms` for all UI transitions (hover states, drawer slides, overlay toggles, command palette entrances).
- **GPU Compositing Only:** Animate exclusively `transform` and `opacity`. Never animate `width`, `height`, `top`, `left`, `margin`, or `filter: blur()` on scroll.
- **Reduced Motion:** Wrap Framer Motion in `<MotionConfig reducedMotion="user">` and provide `@media (prefers-reduced-motion: reduce)` CSS fallbacks that freeze marquee scrolling, disable cursor ripple physics, and switch transitions to instant/opacity fades.

---

## 3. Complete Page Structure & Interactive Sections

### Global State Model (React Context / Lightweight Hook Store)
No heavy external state manager (Redux/Zustand) is required. A single typed `AppUIContext` manages:
```ts
interface AppUIState {
  activeSection: SectionId;
  isIndexOpen: boolean;
  isCommandOpen: boolean;
  activeDossierId: string | null;
  activeCredentialId: string | null;
  portraitMode: 'ascii' | 'photo';
  toast: { message: string; visible: boolean } | null;
}
```
- Pressing `Cmd/Ctrl + K` toggles `isCommandOpen` (closes `isIndexOpen` if open).
- Pressing `Escape` dismisses the topmost active modal/overlay in strict z-order: `CommandPalette → CredentialLightbox → TechnicalDossier → IndexOverlay`.
- Background body scroll is locked (`overflow: hidden` + scrollbar width compensation to prevent `CLS`) whenever any overlay, drawer, or lightbox is open.

---

### 3.0 Global Chrome & Navigation

#### Minimal Sticky Top Header (`height: 64px`)
- **Surface:** `rgba(5, 5, 7, 0.78)` with `backdrop-filter: blur(12px)` and `1px solid var(--border-hairline)` bottom rule.
- **Left:** `OM.PANDEY` monogram (`Space Grotesk` 700, click scrolls to `#overview`) + subtle live dot (`--status-live`, subtle pulse animation).
- **Right:**
  - Desktop (`>= 768px`): `⌘K` Command Palette pill trigger (`border-hairline`, `JetBrains Mono` `11px`) + `INDEX ☰` button.
  - Mobile (`375px`): Compact icon/label `⌘K` trigger + `INDEX ☰` button.

#### Full-Screen Index Overlay
- **Backdrop:** `#050507` at `0.97` opacity with `1px` Swiss grid vertical dividers.
- **Left Column (60% Desktop / 100% Mobile):** Oversized stacked navigation links:
  - `01 OVERVIEW`
  - `02 CAPABILITIES`
  - `03 BUILDS`
  - `04 TERMINAL`
  - `05 LOG & CERTS`
  - `06 CONTACT`
- **Right Column (40% Desktop, hidden on Mobile):** Dynamic hover preview panel displaying a dark `#0D0D12` metadata card synced to the hovered link (section index, concise description, live artifact count, or quick action hint).
- **Keyboard Support:** Arrow keys / `Tab` focus cycling, `Enter` to navigate & close, `Escape` to close.

#### Global `Cmd/Ctrl + K` Command Palette
- Centered tactical modal (`max-width: 600px`, `#0D0D12`, `1px solid var(--border-active)`).
- Instant client-side fuzzy filtering across grouped command categories:
  1. **Navigate:** Jump to Sections `01–06`.
  2. **Open Dossier:** Open any of the 4 flagship builds directly in the Slide-Over Technical Dossier.
  3. **Terminal Actions:** Scroll to `#terminal` and pre-execute `whoami`, `ls builds`, `cat stack`, `ctf --log`, `cat certs`.
  4. **Quick Actions:** Copy `eng.ompandey@gmail.com` (with `"Copied!"` toast), Download Resume PDF (`/resume/Om_Pandey_Resume.pdf`), Toggle Portrait (`ASCII ↔ Studio Photo`), Open GitHub / LinkedIn.

---

### 3.1 Section 01 — Hero (`100svh` Asymmetric Split)
- **Layout:**
  - Desktop (`1440px`): 12-column Swiss grid, `min-height: 100svh` minus header padding. Left `7 cols`, Right `5 cols`. Full-bleed bottom hairline border.
  - Mobile (`375px`): Vertical stack — concise headline + CTAs above, compact square/4:5 WebGL2 portrait container below (so primary identity & CTAs remain above the fold).
- **Left Column:**
  - Status Badge: `● INDORE, IN · OPEN FOR INTERNSHIPS & HACKATHONS` (`--status-live` dot + `JetBrains Mono` `11px` uppercase).
  - Oversized Headline: `OM PANDEY` (`Space Grotesk` 700, tight leading `0.95`).
  - Technical Value Prop (max `52ch`): Concise 2-line statement referencing offline-first Rust/Tauri desktop tools, Python/YOLO computer vision pipelines, and custom WebGL2/GLSL shaders.
  - 2 Primary CTAs:
    1. `Explore Builds` (crisp off-white `#F4F4F5` fill with obsidian text — smooth scroll to `#builds`).
    2. `Launch Terminal ⌘K` (outlined `--border-hairline` ghost button opening Command Palette or focusing `#terminal`).
- **Right Column:**
  - **Interactive 4K WebGL2 ASCII-to-Photo Portrait Engine** inside a crisp `1px solid var(--border-hairline)` frame.
  - Corner telemetry micro-labels (`ENGINE: WEBGL2 / GLSL`, `GRID: INT-SNAPPED`, mode toggle pill `[ASCII / PHOTO]`).
  - Default renders monochrome + subtle `--accent` tinted ASCII glyph portrait; hovering/moving pointer creates a smooth GPU cursor ripple revealing the clean studio photo beneath.
  - Automatic `webglcontextlost` fallback to `<canvas>` 2D renderer or static `.webp` studio portrait.

---

### 3.2 Section 02 — Kinetic Outlined Marquee
- **Layout:** Full-width `#050507` divider band bounded top and bottom by `1px solid var(--border-hairline)`. Vertical padding `clamp(1.25rem, 2.5vw, 2.25rem)`.
- **Typography:** Hollow uppercase display text (`-webkit-text-stroke: 1px rgba(244, 244, 245, 0.28); color: transparent;`). Hovering gently lifts stroke opacity to `0.65` and pauses or slows track subtly.
- **Content Sequence:** `CYBER SECURITY · RUST & TAURI · WEBGL2 SHADERS · PYTHON AI · OFFLINE SYSTEMS · CTF ·`
- **Implementation:** Seamless dual-track CSS `@keyframes` using exclusively `transform: translate3d(-50%, 0, 0)`. Zero JS scroll listeners. Frozen automatically under `prefers-reduced-motion: reduce`.

---

### 3.3 Section 03 — Flagship Builds + Slide-Over Technical Dossier

#### Featured Hero Build Spotlight
- Placed at the top of `#builds` as a full-width editorial showcase:
  - Oversized subtle background display title (`SELECTED SYSTEMS` / active spotlight project title).
  - Circular aperture lens framed by a slow-rotating SVG `<textPath>` ring in `JetBrains Mono` (`OFFLINE FIRST · ZERO BLOAT · PRODUCTION SYSTEMS ·`).
  - Quick metadata strip (Index, Year, Domain, Stack count, `[OPEN DOSSIER →]`).

#### Asymmetric Bento Grid (4 Shipped Flagship Builds)
- **Desktop (`1440px`):** 12-column grid with intentional asymmetric spans:
  - Row 1: Card 1 (`col-span-7`) + Card 2 (`col-span-5`)
  - Row 2: Card 3 (`col-span-5`) + Card 4 (`col-span-7`)
- **Mobile (`375px`):** Single-column vertical stack with `1px` gaps or clean `16px` spacing.
- **Card Anatomy (`#0D0D12` surface, `--border-hairline` → `--border-active` on hover):**
  - Top row: Build index (`01–04`), status tag (`SHIPPED` / `ACTIVE`), domain label (`JetBrains Mono`).
  - Title (`Space Grotesk`), concise 1–2 line technical summary citing real stack/metrics.
  - Up to 4 compact stack badges.
  - Subtle bottom action row: `Inspect Dossier →`. Clicking anywhere on the card opens the Slide-Over Technical Dossier.

| # | Flagship Build | Domain | Core Stack & Highlights |
| :--- | :--- | :--- | :--- |
| `01` | **AI Sentinel** | Cyber Security / ML | Phishing URL, scam message & fake media detection pipeline (`Python ML`, `HTML/CSS/JS`). |
| `02` | **Universal Audio Separator (UAS)** | Desktop Systems / DSP | Offline-first desktop DSP tool (`Rust`, `Tauri`, `TypeScript`, `EverySaaSyouNeed-Org`). |
| `03` | **SIH 2026 Systems (NetraAI & IBVAP)** | AI / Computer Vision | **NetraAI (SIH26038):** Explainable AI for Diabetic Retinopathy Screening. **IBVAP (SIH26187):** Intelligent Border Video Analytics Platform (`YOLOv11 Nano`, `BoT-SORT`, `EasyOCR`, C4ISR tactical UI). |
| `04` | **4K WebGL2 ASCII & Segmentation Engine** | Graphics / WebGPU | Custom GLSL fragment shader, integer pixel-grid snapping (anti-Moiré), mipmapped glyph atlas, lazy-loaded MediaPipe `ImageSegmenter`. |

#### Slide-Over Technical Dossier Drawer
- **Trigger:** Clicking any build card, spotlight CTA, or Command Palette dossier shortcut.
- **Transition:** Slides from right (`transform: translate3d(100%, 0, 0) → translate3d(0, 0, 0)` in `320ms var(--ease-tactical)`) over a dark translucent backdrop (`rgba(5, 5, 7, 0.72)` with `backdrop-filter: blur(8px)`).
- **Dimensions:** `width: min(760px, 100vw)`, full viewport height, internal vertical scroll.
- **Sections Inside Drawer:**
  1. **Header Bar:** Build ID, Title, Year/Role, Close button (`ESC`).
  2. **Problem Context:** Real-world operational constraint and failure modes addressed.
  3. **System Architecture Schematic:** Crisp inline SVG diagram rendered declaratively from typed `architectureNodes` and `architectureEdges` in `src/data/builds.ts` (styled with `--bg-elevated`, `--border-active`, and `--accent` signal paths — zero raster blur).
  4. **Hard Engineering Challenge & Solution:** Concrete bottleneck + measured or architectural fix.
  5. **Stack Badges:** Categorized by layer (`CORE`, `RUNTIME`, `AI/DSP`, `SECURITY`).
  6. **Links Footer:** GitHub Repository CTA, Live Demo CTA (when available; omitted cleanly if offline/internal), Next/Previous Build stepper.

---

### 3.4 Section 04 — Interactive Cyber/Systems Mini-Terminal
- **Chrome:** Tactical dark window (`#0D0D12`), `1px solid var(--border-hairline)` frame, top bar with minimal macOS/Linux window controls (`#52525E` muted dots — no rainbow glow), session path label `om@indore:~/portfolio — zsh`.
- **Zero External Dependencies:** Pure React + TypeScript state machine (`src/data/terminalCommands.ts`).
- **Supported Commands:**
  - `whoami` — Identity, degree, location, and focus areas.
  - `ls builds` — Formatted table of the 4 flagship builds with clickable IDs that open their dossier.
  - `cat stack` — Structured breakdown by Systems, AI/CV, Security, and WebGL/Frontend.
  - `ctf --log` — Compact log of Hunt & Hack CTF, Samadhanam 2026 Hackathon, and security exercises.
  - `cat certs` — Quick reference list matching the Verified Credentials Ledger.
  - `resume` — Triggers download of `/resume/Om_Pandey_Resume.pdf` and prints confirmation.
  - `clear` — Clears output buffer.
  - `help` — Lists all available commands and flags.
- **UX Details:**
  - Clickable quick-command chips directly below or above the input bar (essential for mobile `375px` users).
  - Keyboard command history (`ArrowUp` / `ArrowDown`) and `Tab` autocomplete.
  - Output capped at 120 history entries to prevent unbounded DOM growth.
  - Clicking anywhere inside the terminal body focuses the hidden/styled command input.

---

### 3.5 Section 05 — Builder & Security Log + Verified Credentials Ledger

#### Desktop Two-Column Split (`1440px`)
- **Left Column (`col-span-3`, sticky `top: 96px`):**
  - Oversized rolling year counter (`2026` → `2025`) in `Space Grotesk` 700, smoothly transitioning via `IntersectionObserver` / scroll progress tied to log entry `data-year` attributes.
  - Subtle vertical progress tick rule indicating position inside the timeline.
- **Right Column (`col-span-9`):** Divided clearly into **Part A** and **Part B**.
- **Mobile (`375px`):** Year counter collapses into a compact sticky section sub-header pill above the stacked log entries.

#### Part A — High-Signal Milestones (Chronological, Newest First)
Each row includes `YEAR/DATE · CATEGORY TAG · TITLE · TECHNICAL SUMMARY · METADATA`:
1. **SIH 2026 — Team SYSTOS Leader** (NetraAI / SIH26038 & IBVAP / SIH26187)
2. **IIT Madras NPTEL — Cyber Security & Privacy**
3. **Google Cloud Gen AI Academy 2.0** (Verified Badges)
4. **AWS Academy Cloud Foundations & Red Hat Linux (RH104)**
5. **MSME HI-BI Incubation Project**
6. **Hunt & Hack CTF & Samadhanam 2026 Hackathon**

#### Part B — Verified Credentials Ledger
- Styled as a precision monospace table/ledger with `1px solid var(--border-hairline)` horizontal rules:
  `DATE · TITLE · ISSUER · [VERIFY ↗]`
- Initial Ledger Entries:
  - **Apr 2026** · CITRONICS 2K26 PAHAL Software Project Competition · CDGI Indore · `[VERIFY ↗]`
  - **Mar 2026** · Appin Technology Lab Server Hacking Seminar · Indore · `[VERIFY ↗]`
  - **2025/2026** · The Hack Track (Cyber Security Training) · The DROP Organization · `[VERIFY ↗]`
- **Desktop Row Enhancement:** Subtle floating thumbnail preview (`.webp`, pre-sized to prevent CLS) follows or anchors near the hovered row on pointer-capable devices.

#### Dark Frosted-Glass Verification Lightbox
- Triggered by clicking `[VERIFY ↗]` on any ledger row.
- Lazy-loads tightly cropped `.webp` image from `/credentials/<slug>.webp` only when opened.
- Surface: `#0D0D12` at `92%` opacity with `backdrop-filter: blur(18px)` and `1px solid var(--border-active)` border.
- Displays issuer metadata strip (`ISSUER`, `DATE`, `CREDENTIAL ID / EVENT`, `VERIFICATION STATUS`), zoom/fit toggle, and `ESC` / click-outside dismissal.

---

### 3.6 Section 06 — Closing Hero-Scale CTA & Footer
- **Top CTA Block:**
  - Stacked oversized display typography (`Space Grotesk` 700, leading `0.94`, tracking `-0.04em`):
    `LET'S BUILD`
    `SYSTEMS THAT`
    `DON'T BREAK.` (subtle `--accent` period `.` only)
- **Action Strip:**
  - **1-Click Copy Email:** `eng.ompandey@gmail.com` — writes to Clipboard API with fallback textarea copy, fires `"Copied!"` toast notification (bottom-center, `2.2s` auto-dismiss).
  - **Download Resume PDF:** `/resume/Om_Pandey_Resume.pdf` (opens/downloads cleanly with `download` attribute).
  - **External Links:** GitHub (`https://github.com/ompandey-eng2804`) and LinkedIn (with `target="_blank" rel="noopener noreferrer"`).
- **Minimal Footer Bar:** `1px solid var(--border-hairline)` top rule, `© 2026 OM PANDEY · INDORE, IN`, `BACK TO TOP ↑` button, and subtle `SYS.BUILD: STATIC / V1.0` monospace stamp.

---

## 4. Technical Architecture & Folder Structure

### 4.1 Technology Stack
| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Build Tool** | Vite | Fast HMR, optimal tree-shaking, native ES modules |
| **UI Library** | React 18/19 | Concurrent rendering, clean component isolation |
| **Language** | TypeScript (`strict: true`) | Zero `any`, enforced content schemas, refactor safety |
| **Styling** | Tailwind CSS + CSS Custom Properties | Token-locked dark theme, zero runtime CSS-in-JS cost |
| **Motion** | Framer Motion | Used selectively for Drawer, Index Overlay, Command Palette, and reduced-motion compliance |
| **Graphics** | Custom WebGL2 + GLSL | Lean portrait engine (< 15 KB uncompressed), zero Three.js bloat |
| **Deployment** | Vercel | Static edge hosting + declarative `vercel.json` CSP/security headers |

### 4.2 Modular Directory Tree

```text
/
├── ARCHITECTURE.md                  # Approved architectural blueprint
├── index.html                       # Document shell, dark background inline (#050507), metadata
├── package.json
├── tsconfig.json                    # strict: true, noUnusedLocals, noUnusedParameters
├── vite.config.ts                   # Build chunking & asset limits
├── tailwind.config.ts               # Maps CSS vars from src/styles/tokens.css
├── vercel.json                      # CSP & HTTP security headers
│
├── public/
│   ├── credentials/                 # Tightly cropped .webp certificates (<= 120 KB each)
│   │   ├── citronics-2k26.webp
│   │   ├── appin-server-hacking.webp
│   │   └── drop-hack-track.webp
│   ├── portrait/
│   │   └── om-studio.webp           # Clean studio portrait (<= 120 KB)
│   ├── resume/
│   │   └── Om_Pandey_Resume.pdf     # Single downloadable resume asset
│   └── favicon.svg                  # Minimal geometric monogram on #050507
│
└── src/
    ├── main.tsx                     # Root mount + <MotionConfig reducedMotion="user">
    ├── App.tsx                      # AppUIProvider + section composition + global overlays
    ├── styles/
    │   ├── tokens.css               # Exact locked CSS custom properties
    │   ├── globals.css              # Reset, Swiss grid utilities, marquee keyframes, scrollbar
    │   └── fonts.css                # Self-hosted .woff2 declarations (or fallback Google import)
    │
    ├── context/
    │   └── AppUIContext.tsx         # Global UI state (overlays, dossier, lightbox, toast, mode)
    │
    ├── data/                        # Single source of truth (typed, zero component edits to add items)
    │   ├── types.ts                 # Shared interfaces (Build, ArchitectureNode, LogEntry, etc.)
    │   ├── profile.ts               # Identity, social URLs, status copy, hero metadata
    │   ├── builds.ts                # 4 flagship builds + SVG architecture graph definitions
    │   ├── logs.ts                  # Part A: High-signal builder & security milestones
    │   ├── credentials.ts           # Part B: Verified credentials ledger rows & image paths
    │   └── terminalCommands.ts      # Pure command handlers & help manifest
    │
    ├── engines/
    │   ├── webglAsciiPortrait.ts    # Custom WebGL2/GLSL ASCII-to-Photo renderer + mipmapped atlas
    │   └── portraitFallback.ts      # 2D canvas / static fallback on webglcontextlost or low-end GPU
    │
    ├── hooks/
    │   ├── useActiveSection.ts      # IntersectionObserver scroll spy for sticky nav & year counter
    │   ├── useKeyboardShortcuts.ts  # Cmd/Ctrl+K, Escape z-order dismissal
    │   ├── useCopyToClipboard.ts    # Clipboard API + fallback + toast trigger
    │   └── useBodyScrollLock.ts     # Scrollbar-width-safe scroll lock (CLS = 0)
    │
    └── components/
        ├── layout/
        │   ├── Navbar.tsx           # Sticky minimal header
        │   ├── IndexOverlay.tsx     # Full-screen 01–06 nav + hover metadata panel
        │   ├── CommandPalette.tsx   # Global Cmd/Ctrl+K quick launcher
        │   └── Footer.tsx           # Closing hero CTA + copy email + resume + links
        │
        ├── sections/
        │   ├── HeroSection.tsx      # 100svh asymmetric split + portrait container
        │   ├── MarqueeSection.tsx   # GPU-composited hollow-stroke kinetic band
        │   ├── BuildsSection.tsx    # Spotlight rotating ring + asymmetric Bento Grid
        │   ├── TerminalSection.tsx  # Interactive keyboard + chip CLI
        │   └── LogSection.tsx       # Sticky rolling year + milestones + credentials ledger
        │
        └── ui/
            ├── PortraitCanvas.tsx   # React wrapper mounting webglAsciiPortrait.ts
            ├── DossierDrawer.tsx    # Slide-over technical dossier panel
            ├── ArchitectureDiagram.tsx # Declarative inline SVG schematic renderer
            ├── CredentialLightbox.tsx  # Dark frosted-glass lazy image verifier
            ├── RotatingRing.tsx     # Slow-rotating JetBrains Mono SVG ring
            ├── StackBadge.tsx       # Monospace badge primitive
            └── Toast.tsx            # Bottom-center notification toast
```

---

## 5. Data-Driven Content Schemas

Adding a new flagship build, milestone, or certificate requires **only** appending an object to the relevant file in `src/data/` — zero component rewrites.

```ts
// src/data/types.ts

export type SectionId =
  | 'overview'
  | 'capabilities'
  | 'builds'
  | 'terminal'
  | 'log'
  | 'contact';

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number; // Normalized SVG coordinate (0–640)
  y: number; // Normalized SVG coordinate (0–280)
  accent?: boolean;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface BuildItem {
  id: string;
  index: string; // '01' | '02' | ...
  title: string;
  shortTitle: string;
  year: string;
  domain: string;
  status: 'SHIPPED' | 'ACTIVE' | 'PROTOTYPE';
  summary: string;
  spotlight?: boolean;
  bentoSpan: 'wide' | 'narrow';
  stack: Array<{ label: string; category: 'CORE' | 'RUNTIME' | 'AI/DSP' | 'SECURITY' }>;
  dossier: {
    problemContext: string;
    challenge: string;
    solution: string;
    metrics?: string[];
    architectureNodes: ArchitectureNode[];
    architectureEdges: ArchitectureEdge[];
    githubUrl?: string;
    liveUrl?: string;
  };
}

export interface LogEntry {
  id: string;
  year: number; // Drives sticky rolling year counter (2026 -> 2025)
  dateLabel: string;
  category: 'LEADERSHIP' | 'SECURITY' | 'CLOUD' | 'INCUBATION' | 'CTF';
  title: string;
  organization: string;
  description: string;
  tags: string[];
}

export interface CredentialItem {
  id: string;
  date: string;
  title: string;
  issuer: string;
  locationOrTrack: string;
  imagePath: string; // Served from /credentials/*.webp (lazy-loaded in lightbox)
  credentialCode?: string;
  aspectRatio: 'landscape' | 'portrait';
}
```

---

## 6. Custom WebGL2 ASCII-to-Photo Portrait Engine Spec

Located in `src/engines/webglAsciiPortrait.ts` and mounted via `src/components/ui/PortraitCanvas.tsx`.

### 6.1 Core Rendering Pipeline
1. **Offscreen Mipmapped Glyph Atlas:** Generate an offscreen canvas strip (`16–32` glyphs ordered by perceived luminance: `` ` . : - = + * # % @ ``) rendered with `JetBrains Mono`. Upload as a `WEBGL2` texture with `gl.generateMipmap(gl.TEXTURE_2D)` and `LINEAR_MIPMAP_LINEAR` filtering to eliminate shimmering at any DPI.
2. **Integer Pixel-Grid Snapping (Zero Moiré):**
   - Fragment shader computes cell size in physical device pixels (`u_cellPx = max(6.0, floor(8.0 * u_dpr))`).
   - Cell coordinates are snapped using `floor(gl_FragCoord.xy / u_cellPx)` so every glyph aligns cleanly to physical pixels with zero sub-pixel aliasing.
3. **Luminance Sampling & Contrast Curve:**
   - Sample studio portrait texture at the exact center UV of each snapped cell (`(cellIdx + 0.5) * cellSize / resolution`).
   - Convert RGB to perceptual luminance (`dot(rgb, vec3(0.2126, 0.7152, 0.0722))`), apply subtle contrast curve, map to glyph index in the atlas.
   - Tint glyphs in monochrome `#E4E4E7` / `#8A8A93` over `#050507`, applying a subtle `--accent` (`#C8FF00`) tint only on top highlight edges and the hover reveal ripple.
4. **GPU Cursor Ripple Reveal:**
   - Track normalized pointer position `(u_mouse)` with smoothed exponential damping inside `requestAnimationFrame`.
   - On pointer movement, compute radial distance + subtle harmonic ripple wave in the fragment shader to smoothly `mix(asciiColor, photoColor, revealMask)`.
   - Toggle button (`[ASCII / PHOTO]`) smoothly interpolates uniform `u_modeMix` between `0.0` (ASCII) and `1.0` (clean studio photo).
5. **Lifecycle & Zero Main-Thread Stutter:**
   - Use `ResizeObserver` capped at `devicePixelRatio <= 2`.
   - Pause the `requestAnimationFrame` loop automatically via `IntersectionObserver` when the Hero scrolls out of view or when `document.hidden` is true.
   - Listen for `webglcontextlost` and `webglcontextrestored`; on loss or unavailable WebGL2, immediately render `portraitFallback.ts` (clean `.webp` studio portrait with subtle CSS grid overlay) without throwing runtime errors.
   - Optional MediaPipe `ImageSegmenter` background matting module is dynamically imported (`import(...)`) *only* if explicitly triggered by the user in the portrait/segmentation demo, keeping initial Hero bundle tiny.

---

## 7. Performance Budget & Optimization Strategy

| Metric | Target Budget | Enforcement Mechanism |
| :--- | :--- | :--- |
| **Total `dist/` size** | `< 5 MB` (excluding large external downloads) | Vite build audit + tree-shaking |
| **Initial JS bundle (gzip)** | `< 140 KB` | Dynamic imports for `CredentialLightbox` & optional MediaPipe |
| **Images (`.webp`)** | `<= 120 KB` per asset | Tight crop + quality `78–82` `.webp` encoding |
| **Fonts (`.woff2`)** | Subset Latin only, `<= 120 KB` total | `font-display: swap` + `<link rel="preload">` for display weight |
| **Cumulative Layout Shift (`CLS`)** | `0` | Explicit `aspect-ratio` containers, reserved header height, scroll-lock width padding |
| **Frame Rate** | `60 fps` on mid-range mobile | GPU-only transforms, paused offscreen WebGL2 loop, no scroll-linked layout reads |
| **Lighthouse Targets** | Performance `>= 92`, Accessibility `>= 95`, Best Practices `100`, SEO `>= 95` | Verified in Phase 5 |

---

## 8. Security Hardening (`vercel.json`)

Every static response deployed to Vercel must enforce strict HTTP security headers:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests;"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=(), interest-cohort=()"
        }
      ]
    }
  ]
}
```

> **Note:** If fonts are fully self-hosted in `public/fonts/`, remove `https://fonts.googleapis.com` and `https://fonts.gstatic.com` from the CSP header for strict `'self'` isolation.

---

## 9. Accessibility & Reduced Motion Standards

- **Keyboard Navigation:** Complete site usable without a mouse (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, `Cmd/Ctrl+K`, Arrow keys in terminal and command palette).
- **Focus States:** Crisp visible focus rings (`outline: 1px solid var(--accent); outline-offset: 2px`) using `:focus-visible`.
- **Contrast:** Primary `#F4F4F5` on `#050507` exceeds `18:1` contrast (AAA). Secondary `#9494A3` on `#050507` exceeds `6.5:1` (AA+).
- **ARIA Semantics:** Proper `<header>`, `<main>`, `<nav>`, `<section aria-labelledby>`, `role="dialog" aria-modal="true"` on overlays/drawer/lightbox, and `aria-live="polite"` on toast notifications and terminal output.
- **Reduced Motion:** Marquee freezes cleanly, portrait defaults to low-motion static ASCII snapshot with instant mode toggle, and Framer Motion respects OS preferences.

---

## 10. Phase-Gated Implementation Roadmap

Each phase must pass its verification gate before proceeding to the next.

### Phase 1 — Foundation, Tokens, Data & Global Chrome
- **Deliverables:**
  - Vite + React + TypeScript (`strict: true`) + Tailwind CSS setup.
  - `src/styles/tokens.css`, `src/styles/globals.css`, `index.html` (dark `#050507` initial fill).
  - `vercel.json` with strict CSP & security headers.
  - All strongly typed `src/data/` modules (`types.ts`, `profile.ts`, `builds.ts`, `logs.ts`, `credentials.ts`, `terminalCommands.ts`).
  - `AppUIContext`, `useKeyboardShortcuts`, `useBodyScrollLock`, `useCopyToClipboard`.
  - Global Chrome: `Navbar`, `IndexOverlay` (01–06 + hover preview panel), `CommandPalette` (`Cmd/Ctrl+K`), `Toast`.
- **Verification Gate:** `tsc --noEmit` and `vite build` pass with zero errors; `Cmd/Ctrl+K` and `INDEX ☰` open/close smoothly with `Escape` z-order handling and zero white flash.

### Phase 2 — Hero Section, WebGL2 Portrait Engine & Kinetic Marquee
- **Deliverables:**
  - `HeroSection.tsx` (`100svh` asymmetric split, desktop `1440px` & mobile `375px`).
  - `src/engines/webglAsciiPortrait.ts` + `portraitFallback.ts` + `PortraitCanvas.tsx`.
  - Integer-snapped GLSL fragment shader, mipmapped glyph atlas, GPU cursor ripple reveal, `[ASCII / PHOTO]` toggle, `IntersectionObserver` pause.
  - `MarqueeSection.tsx` with pure GPU `translate3d` hollow-stroke typography.
- **Verification Gate:** Smooth 60fps cursor reveal with zero Moiré; verified `webglcontextlost` graceful fallback; offscreen RAF loop pauses when scrolled past hero.

### Phase 3 — Flagship Builds Showcase & Technical Dossier Drawer
- **Deliverables:**
  - `BuildsSection.tsx` featuring the spotlight rotating `JetBrains Mono` ring (`RotatingRing.tsx`) and asymmetric Bento Grid for all 4 flagship builds.
  - `DossierDrawer.tsx` slide-over drawer with dark frosted backdrop.
  - `ArchitectureDiagram.tsx` rendering crisp inline SVG schematics from `src/data/builds.ts`.
  - Command Palette deep-links wired to open each build's dossier directly.
- **Verification Gate:** All 4 builds open cleanly in the drawer with valid SVG node connections, responsive mobile drawer layout, and zero `CLS`.

### Phase 4 — Interactive Mini-Terminal, Security Log & Credentials Ledger
- **Deliverables:**
  - `TerminalSection.tsx` supporting `whoami`, `ls builds`, `cat stack`, `ctf --log`, `cat certs`, `resume`, `clear`, `help`, history arrows, autocomplete, and clickable command chips.
  - `LogSection.tsx` with desktop sticky rolling year counter (`2026 → 2025`), Part A high-signal milestones, and Part B monospace Verified Credentials Ledger.
  - `CredentialLightbox.tsx` with lazy-loaded `.webp` images and desktop row hover previews.
- **Verification Gate:** Every CLI command executes reliably on desktop & mobile touch chips; year counter updates smoothly on scroll; lightbox lazy-loads image only upon `[VERIFY ↗]` click.

### Phase 5 — Closing CTA Footer, Responsive Audit & Deployment Readiness
- **Deliverables:**
  - `Footer.tsx` with oversized stacked CTA (`LET'S BUILD SYSTEMS THAT DON'T BREAK.`), 1-click copy email (`eng.ompandey@gmail.com` + toast), Resume PDF download, GitHub & LinkedIn links.
  - Full visual & interactive audit at `1440px` desktop and `375px` mobile viewports.
  - Asset optimization check (`.webp` <= 120 KB, `dist/` < 5 MB).
  - Accessibility & `prefers-reduced-motion` verification + Lighthouse check.
- **Verification Gate:** Production build passes cleanly, CSP reports zero blocked self-hosted resources, zero console errors, and deployment checklist is green for Vercel.
