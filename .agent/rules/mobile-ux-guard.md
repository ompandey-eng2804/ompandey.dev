---
name: mobile-ux-guard
description: Enforces 375px mobile-first responsiveness, touch ergonomics, WhatsApp/Instagram in-app browser compatibility, mobile GPU performance, and WCAG accessibility across all interactive web projects.
---

# Mobile UX, In-App Browser & Performance Guard

Assume 85%+ of real users will open this site on a smartphone—most likely inside an in-app browser (WhatsApp, Instagram, Telegram) or iOS Safari. Design for `375px` width first, then scale cleanly up to desktop (`1280px+`).

## 1. Viewport Stability & Overflow Prevention
- **No `100vh` Trap:** Never use `100vh` or `min-h-screen` (`100vh`) for full-height heroes, overlays, or modals. Always use dynamic viewport units (`100dvh` / `min-h-dvh`, with `100svh` for fixed-background stability) so mobile browser address bars do not cause layout jumps or cut off bottom buttons.
- **Zero Horizontal Scroll:** Never allow unintended horizontal overflow. Apply `overflow-x: clip` (prefer `clip` over `hidden` so `position: sticky` keeps working) on the main page wrapper. Test every text heading, flex row, grid, and media container at `375px` width.
- **Safe Areas:** For fixed navbars, floating buttons, or full-screen overlays, respect notched/home-indicator screens using `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.
- **Fluid Container Padding:** Maintain at least `16px`–`20px` horizontal side padding on mobile (`375px`–`480px`) so text and cards never touch screen edges.

## 2. Touch Ergonomics & Zero Hover Dependency
- **Minimum Touch Targets:** Every interactive control (buttons, icon triggers, close buttons, pills, links) MUST have a hit area of at least `44px × 44px`, with at least `8px` spacing between adjacent tappable targets to prevent mis-taps.
- **Guard Hover Effects (Mandatory):** Never rely on `:hover` to reveal essential content, captions, or actions. Wrap decorative hover animations inside `@media (hover: hover) and (pointer: fine)` so mobile taps do not get stuck in a permanent hover state.
- **Tactile Tap Feedback:** Provide crisp press feedback on touch devices (`active:scale-[0.98]`, subtle opacity shift), apply `touch-action: manipulation` on buttons to eliminate tap delay, and remove harsh default tap flashes cleanly (`-webkit-tap-highlight-color: transparent`) while preserving keyboard focus styles.

## 3. In-App Browser & iOS Safari Defenses
- **Prevent iOS Input Auto-Zoom:** All `<input>`, `<textarea>`, and `<select>` elements MUST have a font size of at least `16px` (`text-base`). Smaller font sizes force iOS Safari to zoom in abruptly on focus.
- **Mobile Video & Audio Rules:**
  - Every `<video>` element MUST include `playsInline` (prevents iOS from hijacking the screen into native fullscreen player).
  - Never assume unmuted audio or video-with-sound can autoplay on load. Audio/sound-enabled media MUST only start inside a direct user click/tap event handler, with a clear fallback if playback is blocked.
- **Download Fallback Rule:** In-app browsers (WhatsApp/Instagram) frequently block programmatic `<a download>` triggers. Whenever generating downloadable client-side images/canvases, trigger the download AND render the generated image in a clean preview modal with a short helper caption (e.g., *"Long-press the image to save if download doesn't start"*).
- **Safe External Navigation:** Links opening external apps or sites (such as `https://wa.me/...` or external portfolio URLs) must use proper `encodeURIComponent()` formatting and `target="_blank" rel="noopener noreferrer"`.

## 4. Mobile 60fps Performance Budget
- **Blur Restraint:** Avoid large-area `backdrop-filter: blur(...)` or heavy multi-layered `filter: blur(...)` on scrolling elements—these severely drop frame rates on mid-range Android devices. Use solid or slightly translucent tinted surfaces instead.
- **Off-Screen Pause Rule:** Any continuous `requestAnimationFrame` loop, canvas effect, or animated visual MUST use `IntersectionObserver` to pause completely when scrolled out of the viewport and resume smoothly when visible.
- **Canvas Memory Cap:** When scaling HTML5 `<canvas>` for sharpness, cap device pixel ratio at `Math.min(window.devicePixelRatio || 1, 2)`—never render unbounded `3x`/`4x` canvases that crash mobile browser tabs.
- **Zero Layout Shift (CLS):** Always declare explicit `aspect-ratio` or `width`/`height` on images, videos, and media skeletons. Use `loading="lazy"` and `decoding="async"` for all below-the-fold images; reserve `fetchpriority="high"` only for the primary above-the-fold hero visual.

## 5. Accessibility & Reduced Motion
- **Real Interactive Semantics:** Always use native `<button type="button">` for actions and `<a href="...">` for navigation. Never attach `onClick` handlers to plain `<div>` or `<span>` elements.
- **Visible Keyboard Focus:** Never remove focus outlines without replacing them with a clear `:focus-visible` ring matching the accent color.
- **Accessible Labels:** Every icon-only button, toggle, and media control must have a descriptive `aria-label`. Decorative SVGs and shapes must include `aria-hidden="true"`.
- **Reduced Motion Compliance:** Always honor `@media (prefers-reduced-motion: reduce)` by disabling continuous floats, parallax shifts, scramble loops, and decorative transitions while preserving core state changes and readability.

## 6. Pre-Output Mobile Self-Audit
Before finishing any component or section, verify:
1. Does the layout fit cleanly at `375px` width with zero horizontal scrolling and zero clipped headings?
2. Are all tap targets at least `44px × 44px` and free of hover-only traps?
3. Are `100dvh`, `16px+` inputs, and `playsInline` (where media exists) properly applied?
4. Do heavy canvas/animations pause off-screen and respect `prefers-reduced-motion`?
