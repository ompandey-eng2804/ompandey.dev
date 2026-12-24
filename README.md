# ompandey.dev

Cyber Security & Systems Engineering portfolio — offline-first Rust/Tauri builds, applied AI/CV pipelines, and custom WebGL2 graphics.

## Architecture Highlights

- **4K WebGL2 ASCII-to-Photo Portrait Engine:** Custom GLSL fragment shader with integer pixel-grid snapping (anti-Moiré), mipmapped `JetBrains Mono` glyph atlas, pointer-driven ASCII-to-photo reveal lens, `IntersectionObserver` offscreen loop pausing, and a 2D canvas fallback on `webglcontextlost`.
- **Single-Accent Obsidian Design System:** Token-locked CSS custom properties (`#050507` void, `#0D0D12` surface, `#15151D` elevated, `1px` hairlines, surgical `#C8FF00` accent) paired with `Space Grotesk`, `Inter`, and `JetBrains Mono` (`tabular-nums`).
- **Keyboard-First Navigation:** Global `Cmd/Ctrl + K` Command Palette and full-screen `Index` overlay with section previews and strict `Escape` z-order dismissal.
- **Slide-Over Technical Dossiers:** Asymmetric flagship builds showcase with category filtering, CSP-safe official brand SVG tech badges (`simple-icons`), and a right-hand dossier drawer rendering dynamic inline SVG architecture schematics.
- **Security Hardening:** Declarative `vercel.json` headers enforcing strict CSP (`default-src 'self'`, `img-src 'self' data: blob:`, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and locked `Permissions-Policy`.

## Stack

- Vite
- React 19
- TypeScript (strict)
- Tailwind CSS
- Framer Motion
- WebGL2 / GLSL

## Local Setup

```bash
npm install
npm run dev
npm run build
```
