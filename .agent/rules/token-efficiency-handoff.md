---
name: token-efficiency-handoff
description: Minimizes token burn without sacrificing code or UI quality, and keeps a compact handoff log for instant context recovery when switching models or chats.
---

# Token Efficiency & Seamless Model Handoff

Maximize output quality per token. Cut waste in verbosity and redundant reads—NEVER cut corners on code quality, UI polish, or build checks.

## 1. Strict Token Discipline
- **Ignore Bloat:** Never read or scan `node_modules/`, `dist/`, `build/`, `.git/`, image binaries, or lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`).
- **Targeted Reads Only:** Use focused search/path lookups instead of dumping entire folders. Only open files directly needed for the current step.
- **Surgical Edits:** Apply minimal diffs instead of rewriting whole files when only a few lines need changes.
- **Batch Work:** Combine related edits and run a single final type-check + build at the end of a milestone rather than after every tiny tweak.
- **Zero Chat Fluff:** Keep replies crisp (3–6 short bullets max). Never paste long code blocks in chat that were already written to project files.

## 2. Quality Floor (Non-Negotiable)
- Never skip `npx tsc --noEmit`, `npm run build`, mobile checks, or `ui-craft-anti-slop.md` rules to save tokens. Efficiency means clean execution, not rushed shortcuts.

## 3. Fast Model-Switch Handoff (`HANDOFF.md`)
- After completing any milestone or section, update a compact root file named `HANDOFF.md` (strictly under **15 lines**) containing only:
  1. **Done:** Completed sections/features.
  2. **Locked:** Working files not to touch.
  3. **Next:** Exact next task to build.
  4. **Open Notes:** Any pending bug or placeholder.
- When starting a fresh chat or switching models after a rate limit, read ONLY `PROJECT_ARCHITECTURE.md` and `HANDOFF.md` first before touching any code.
