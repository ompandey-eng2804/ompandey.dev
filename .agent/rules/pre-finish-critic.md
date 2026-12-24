---
name: pre-finish-critic
description: Forces plan-first execution for complex tasks and a strict build, visual, mobile, and anti-slop audit before marking any task complete.
---

# Plan-First & Pre-Finish Quality Critic

Never hand over an untested first draft. Every completed task must pass technical, visual, and mobile verification before you report it as done.

## 1. Plan-First Rule (For New Sections or Complex Logic)
- Before writing code for a new page section, interactive engine, or multi-file change, present a brief **4–6 bullet plan** covering:
  1. Exact files to create or edit.
  2. Data structures / state flow.
  3. Key mobile or browser edge cases to handle.
- If the user explicitly asks to "plan first," wait for approval before editing code.

## 2. Mandatory Pre-Finish Verification Gate
Before claiming any task is complete, execute and verify all four checks:

1. **Type & Build Gate:**
   - Run TypeScript type-checking (`npx tsc --noEmit`) and production build (`npm run build`).
   - Fix every error and warning before responding. Never report "done" on a broken build.

2. **Dual-Viewport Visual Inspection (When Preview Is Available):**
   - Inspect the rendered UI at both **Mobile (`375px` width)** and **Desktop (`1280px` width)**.
   - Confirm: zero horizontal overflow, zero clipped headings, clean padding, legible contrast, and properly aligned buttons/cards.

3. **Anti-Slop & Rule Compliance Audit:**
   - Check against `ui-craft-anti-slop.md`: no generic purple/cyan AI gradients, proper Google Fonts loaded, 8px spacing rhythm, concentric border radii, and clean visual breathing room.
   - Check against `mobile-ux-guard.md`: `100dvh` instead of `100vh`, `44px+` touch targets, `16px+` inputs, hover guards, and `prefers-reduced-motion` support.
   - Check against `senior-engineering.md`: no hardcoded content in JSX, no `any`, no `console.log`, and no unrelated files touched.

4. **Self-Fix Before Handover:**
   - If you spot any flaw during steps 1–3—even a minor spacing mismatch, weak contrast, or misaligned icon—fix it immediately and re-verify before replying.

## 3. Concise Handover Format
When reporting completion, keep the summary crisp and factual:
- **Files created/modified** (exact paths).
- **Verification status** (type-check + build result, plus 375px/1280px check).
- **Any pending placeholder or manual test** the user needs to fill or verify on a real phone.
