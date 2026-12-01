---
name: Filum Landing Page
description: Dark ambient violet liquid-glass landing page for Filum powered by React, TypeScript, Vite, Tailwind CSS, motion/react, custom desktop cursor, cursor spotlight, section blur transitions, magnetic buttons, and an interactive 6.67-inch Android UI preview.
colors:
  ambient-void: "#0f0f0f"
  ambient-deep: "#261a45"
  ambient-mid: "#3b286b"
  ambient-glow: "#6544b7"
  console-panel: "#0e1014"
  carbon-obsidian: "#18181B"
  oled-night: "#09090B"
  carbon-card: "#141417"
  lavender-zinc-dark: "#1C1C22"
  emerald-term: "#10B981"
  amber-turbo: "#F59E0B"
typography:
  display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.025em"
  heading:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.45
rounded:
  console: "16px"
  glass-card: "16px"
  edition-card: "40px"
  phone-bezel: "38px"
  pill: "9999px"
---

# Filum Web Landing Page — Design System (`apps/web`)

Borderless dark ambient violet showcase built on `#0f0f0f` → `#261a45` → `#3b286b` → `#6544b7` soft blurred light fields (zero background video, zero harsh guide rails), pure crisp white monochrome display typography (`Your Desk. / In Your Pocket.`), `.liquid-glass` translucent surfaces, and a pixel-faithful interactive **6.67-inch Filum Android** device preview.

## Motion, Cursor & Navigation System
- **Four-Beat Brand Intro (`App.tsx` + `Navbar.tsx` + `Primitives.tsx`)**:
  1. `pop` (0–580ms): Official Filum Twin-Wave symbol pops dead-center over a dark violet spotlight veil.
  2. `reveal` (580–1320ms): Symbol glides left while the official geometric `filum` vector wordmark unmasks smoothly beside it.
  3. `dock` (1320–1960ms): Full `[Symbol] filum` lockup glides upward and scales cleanly into the top-center slot of the **Sticky Navbar** (`sticky top-0 z-40`).
  4. `ready` (1960ms+): Sticky navbar links flank symmetrically around the centered lockup while Section 1 reveals via left-to-right `SweepReveal`.
- **Two-Stage Section Transitions (`SectionTransition` + `SweepReveal` / `GlassReveal`)**:
  - Soft depth-of-field scroll blur transition (`blur(11px) -> none -> blur(9px)`) across seamless violet mist bridges between sections, followed by crisp masked scroll reveals inside each section.
- **Paired Setup & Tactile Controls**:
  - Unified two-step setup dock (`1 · Windows` `Get Daemon (.exe)` `+` `2 · Android` `Get Android (.apk)`) wrapped in spring-driven `<MagneticButton>` hover attraction, pointing to `https://github.com/gosinbun/filum-app/releases`.
  - Fine-pointer **Cursor Spotlight** (`#6544b7` radial glow), **Custom Desktop Cursor** (`/cursor-asset.png` anchored at exact tip `(5, 2)`), and bottom-right magnetic **Back to Top** button.
