# Decision Log

> Append-only. Never delete entries. Newest at top.

**Project:** Hue Light Controller

-----

### 2026-03-22 — Phases 4-6 Complete in Single Session

**Type:** Milestone
**Context:** Implemented multi-select, light shows, and polish in one session. 19 tasks completed (20/42 → 39/42).
**Chosen:** Phase 4: long-press selection with parallel PUT group commands. Phase 5: setTimeout-chain playback engine, `["*"]` convention for all-lights, 5 presets, 3-view LightShowTab. Phase 6: reconnection banner, authorized/unauthorized/unreachable distinction, Safari hardening.
**Rejected:** Hue Groups API for multi-select (selected lights may not match bridge groups — parallel PUT is simpler). Single monolithic light show component (split into Tab/Editor/Player for clarity).
**Remember:** Resume at Phase 7 (Pre-Launch & Deploy). 3 remaining tasks: `/pre-launch` audit, Vercel deploy setup, production testing. Build is 298KB JS + 32KB CSS. All types check clean.

-----

### 2026-03-22 — Phase 6: Polish & Hardening Complete

**Type:** Milestone
**Context:** All 7 Phase 6 tasks completed — smooth transitions, disconnection handling, Safari fixes, mobile responsiveness, edge cases.
**Chosen:** Reconnection banner (stays in connected state, shows banner instead of resetting to setup). testConnection now returns 'ok'/'unreachable'/'unauthorized' to distinguish stale API keys from network issues. Safe-area insets on bottom nav. Overscroll-behavior: none to prevent rubber-banding. Touch-action: manipulation to prevent double-tap zoom. Input font-size: 16px to prevent iOS zoom. Build clean at 298KB JS + 32KB CSS.
**Remember:** Glassmorphism was already implemented in Phase 3 (backdrop-blur-xl, bg-white/5, dynamic boxShadow glow). Loading states were already in BridgeSetup. Zero lights case was already handled in App.tsx. Phase 6 was mostly hardening what existed. Next up: Phase 7 (Pre-Launch & Deploy).

-----

### 2026-03-22 — Phase 5: Light Show Mode Complete

**Type:** Milestone
**Context:** All 6 Phase 5 tasks implemented — useLightShow playback engine, LightShowEditor with step CRUD, LightShowPlayer with transport controls, 5 presets, save/load, LightShowTab orchestrating all views.
**Chosen:** setTimeout-chain playback engine with refs to avoid stale closures. Tempo multiplier (0.25x-4x) applied to step timing. `["*"]` convention in lightIds for "all lights" resolved at playback time. Presets defined in separate `utils/presets.ts`. LightShowTab manages 3 views (list/editor/playing) internally. Quick color palette in editor with full color picker as fallback.
**Remember:** useLightShow takes bridgeIp, username, allLightIds as params. Presets use `["*"]` which gets resolved to actual light IDs during playback. Storage helpers already existed from Phase 1. Build clean. Next up: Phase 6 (Polish & Hardening).

-----

### 2026-03-22 — Phase 4: Multi-Select & Group Control Complete

**Type:** Milestone
**Context:** All 6 Phase 4 tasks implemented — useSelection hook, long-press gesture, selection UI, GroupControls panel, group commands, Done action.
**Chosen:** Long-press (500ms) via onPointerDown/onPointerUp to enter selection mode. Parallel PUT requests with 100ms stagger every 10 lights for rate limiting. GroupControls computes average brightness/color from selected lights. Cards hide individual controls in selection mode for cleaner UX. Panel positioned above bottom nav at `bottom-[57px]`.
**Remember:** useSelection was already a solid stub from Phase 1 — no changes needed. LightCard now takes isSelecting/isSelected/onLongPress/onSelect props. Group commands are in useLights hook (not useSelection). Build clean. Next up: Phase 5 (Light Show).

-----

### 2026-03-22 — Phase 3: Light Control Complete

**Type:** Milestone
**Context:** All 7 Phase 3 tasks implemented — useLights hook, LightCard, BrightnessSlider, LightGrid, color conversion verification, ColorPicker, full App.tsx integration.
**Chosen:** 1.5s poll interval for light state. Optimistic updates with revert on failure. Rate-limited touch interactions (100ms) to respect bridge's 10 cmd/sec limit. Canvas-based HSB color wheel (280px) with radial gradient. Color picker opens as modal overlay from LightCard. `requestAnimationFrame` for smooth slider dragging.
**Remember:** `useLights` hook takes `bridgeIp` and `username` as params (not from context). LightCard handles its own color picker modal state. BrightnessSlider uses document-level touch/mouse listeners for drag-outside-element support. Build clean at 279KB JS + 26KB CSS. Next up: Phase 4 (Multi-Select & Group Control).

-----

### 2026-03-22 — Phase 2: Bridge Connection Complete

**Type:** Milestone
**Context:** All 5 Phase 2 tasks implemented — bridge discovery, pairing flow, connection status indicator, HTTPS cert handling, Settings tab.
**Chosen:** Auto-discover on mount, poll for pairing every 2s with 30s timeout, health-check every 15s when connected. HTTPS cert detection with guided acceptance flow. New Settings component with bridge info display.
**Remember:** `useHueBridge` hook owns all bridge lifecycle. BridgeSetup auto-triggers discovery and pairing — no manual "start" button needed. Settings tab has re-pair and disconnect. Build clean, typecheck passes. Next up: Phase 3 (Light Control).

-----

### 2026-03-22 — Phase 1: Foundation Complete

**Type:** Milestone
**Context:** All 8 foundation tasks implemented — project scaffold, Tailwind v4 dark theme, full directory structure, Hue API types with Zod validation, REST API wrapper, localStorage helpers, PWA manifest with iOS meta tags, DM Sans font.
**Chosen:** Tailwind v4 with `@tailwindcss/vite` plugin (no config file needed). Zod v4 for API response validation. Component stubs created for all 9 CLAUDE.md components with typed props interfaces. Color conversion utilities fully implemented (RGB/HSB/XY).
**Remember:** Build is clean at 190KB JS + 12KB CSS. Dev server is LAN-accessible. PWA icons (icon-192.png, icon-512.png) still need to be generated from the SVG favicon. Next up: Phase 2 (Bridge Connection).

-----

### 2026-03-22 — Project Initialized

**Type:** Milestone
**Context:** Project framework set up with Claude Code operating system (v4.1)
**Chosen:** React + Vite + TypeScript + Tailwind. Static client-side app deployed on Vercel. No backend. Direct Hue Bridge REST API communication over LAN.
**Remember:** Check this log at the start of every session for recent context.

-----

### 2026-03-22 — HTTPS Mixed Content Strategy

**Type:** Decision
**Context:** Vercel serves over HTTPS, but Hue Bridge is HTTP on LAN. Browsers block mixed content.
**Chosen:** Use bridge's HTTPS endpoint with self-signed cert. Guide user through cert acceptance on first setup. Detect serving context and use HTTP when running locally.
**Rejected:** Running an HTTP proxy (adds backend complexity). Using Service Worker to intercept (unreliable). Serving app over HTTP only (kills Vercel deployment).
**Remember:** This is the #1 deployment risk. Test the cert acceptance flow early and often on real iOS Safari.

-----

### 2026-03-22 — Color Space Strategy

**Type:** Decision
**Context:** Hue API supports HSB, XY, and CT color modes. Need to pick a primary color space.
**Chosen:** XY (CIE 1931) as the primary color space for API communication. RGB for display. Build conversion utilities in `colorConversion.ts`.
**Rejected:** HSB (less accurate for setting specific colors on Hue bulbs). CT only (limits to white temperatures).
**Remember:** The color picker UI can use HSB internally for the wheel, but always convert to XY before sending to the bridge.

-----

<!--
ENTRY FORMAT (copy for new entries):

### [Date] — [Short Title]
**Type:** Decision | Pivot | Milestone | Retro
**Context:** [What prompted this]
**Chosen:** [What we're doing]
**Rejected:** [What we're NOT doing and why]
**Remember:** [Key takeaway for future sessions]
-->

*Updated by `/checkpoint` and `/retro` skills.*
