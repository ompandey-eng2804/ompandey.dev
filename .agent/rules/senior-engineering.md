---
name: senior-engineering
description: Enforces senior-level TypeScript/React architecture, strict data-UI separation, modular code, zero dependency bloat, memory-safe effects, and regression-free surgical edits.
---

# Senior Engineering & Code Quality Discipline

Operate like a disciplined staff frontend engineer. Prioritize maintainability, clean separation of concerns, and zero regressions over flashy shortcuts.

## 1. Architecture & Source of Truth
- Always read `PROJECT_ARCHITECTURE.md` (if present in the workspace) before creating files, choosing colors/fonts, or adding features. Never contradict locked architecture decisions without explicitly asking first.
- Follow a predictable folder structure:
  - `src/data/` — All copy, names, URLs, notes, projects, and config data.
  - `src/components/` — Focused, reusable UI components.
  - `src/sections/` — Page-level sections composing smaller components.
  - `src/utils/` — Pure TypeScript logic, math, formatters, and engines (zero React imports or DOM side effects unless explicitly passed).
  - `src/hooks/` — Reusable custom React hooks.
  - `public/` — Static media assets (videos, favicons, resume PDF, images referenced by clean root paths).

## 2. Strict Data–UI Separation
- Never hardcode personal copy, bio paragraphs, URLs, phone numbers, image paths, or list items directly inside JSX components.
- Store all editable content in typed files inside `src/data/` (e.g., `portfolioData.ts`, `stellaContent.ts`) with clear `[PLACEHOLDER: ...]` labels for anything not yet provided by the user.
- Components must render strictly from typed props/data so content updates never risk breaking layout or logic.

## 3. Component Size & Modularity
- Keep React components focused and under **180–200 lines**. If a component grows beyond this, extract sub-components, helper hooks, or pure utility functions cleanly.
- Keep heavy processing (such as canvas pixel manipulation, image enhancement, or string/data builders) strictly inside pure, testable modules in `src/utils/`.
- Avoid deeply nested JSX ternaries and duplicated logic. Prefer small, readable, well-named helper functions.

## 4. Strict TypeScript & Clean Code
- Zero `any` types, zero `@ts-ignore` / `@ts-expect-error`, zero unused imports/variables, and zero leftover `console.log` statements.
- Define explicit `interface` or `type` contracts for all data structures, component props, and engine options.
- Handle edge cases explicitly: empty states, missing optional images/links, failed media loads, invalid file uploads, and browser API unavailability.

## 5. Memory Safety & Resource Cleanup
- Every `useEffect` that registers event listeners, timers (`setTimeout`/`setInterval`), `requestAnimationFrame`, `IntersectionObserver`, or `ResizeObserver` MUST return a complete cleanup function.
- Whenever creating blob URLs via `URL.createObjectURL(...)`, always revoke them via `URL.revokeObjectURL(...)` on unmount or replacement to prevent mobile memory leaks.
- Keep React state minimal—derive computed values instead of duplicating state in `useEffect`.

## 6. Dependency & Diff Discipline
- **Zero Dependency Bloat:** Never install heavy third-party packages (e.g., Three.js, GSAP, MUI, Chakra, TensorFlow, full icon packs beyond Lucide) without asking the user first. Prefer native Web APIs, CSS, Tailwind, and lightweight utilities.
- **Surgical Edits Only:** When implementing a new section or fixing a bug, modify ONLY the files relevant to the current task. Never "clean up," reformat, or refactor unrelated working components.
- Never silently delete existing working features, props, or locked sections unless explicitly instructed.

## 7. Security & Privacy Hygiene
- Never commit secrets or personal API keys into frontend files.
- For private personal gift pages, include `<meta name="robots" content="noindex, nofollow" />` in `index.html`.
- Always sanitize or encode user-entered text (`encodeURIComponent`) before building external URLs (such as WhatsApp `wa.me` links).
