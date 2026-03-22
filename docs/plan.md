# Implementation Plan

**Project:** Hue Light Controller
**Last Updated:** 2026-03-22
**Overall Progress:** 39/42 tasks complete

-----

## Phase 1: Foundation (COMPLETE)

- [x] Initialize Vite + React + TypeScript project
  - Verify: `npm run dev -- --host 0.0.0.0` starts, accessible from phone on LAN
- [x] Configure Tailwind CSS with dark theme defaults
  - Verify: A test component renders with Tailwind classes, dark background `#0a0a0f`
- [x] Set up project structure (components/, hooks/, utils/, types/)
  - Verify: Directory structure matches CLAUDE.md, all imports resolve
- [x] Create TypeScript interfaces for Hue API objects (`src/types/hue.ts`)
  - Verify: Types cover light state, bridge config, groups, and API responses
- [x] Build Hue API wrapper (`src/utils/hueApi.ts`)
  - Verify: Functions exist for GET/PUT lights, POST register, GET groups
- [x] Build localStorage helper (`src/utils/storage.ts`)
  - Verify: Can save/load bridge IP, API username, and light show data
- [x] Add PWA manifest + meta tags for iOS home screen
  - Verify: "Add to Home Screen" on iPhone creates an app icon, launches full-screen
- [x] Add Google Fonts (DM Sans or Outfit)
  - Verify: Font renders correctly on both desktop and mobile

## Phase 2: Core Features — Bridge Connection (COMPLETE)

- [x] Build bridge discovery using `https://discovery.meethue.com/`
  - Verify: App finds bridge IP automatically on the local network
- [x] Build pairing flow — prompt user to press bridge button, register API username
  - Verify: After button press, app gets a username and stores it in localStorage
- [x] Build connection status indicator (connected/disconnected/pairing)
  - Verify: Indicator updates in real-time when bridge is unplugged/reconnected
- [x] Handle HTTPS mixed-content — detect serving context, guide user through cert acceptance
  - Verify: App works when served from Vercel (HTTPS) talking to bridge. Clear instructions if cert not accepted.
- [x] Build Settings tab with bridge info, re-pair option, connection status
  - Verify: User can see bridge IP, connection state, and trigger re-pairing

## Phase 3: Core Features — Light Control (COMPLETE)

- [x] Build `useLights` hook — fetch all lights, poll every 1-2 seconds
  - Verify: Hook returns current state of all lights, updates when changed from official Hue app
- [x] Build LightCard component with on/off toggle and visual state (glow effect)
  - Verify: Card shows light name, on/off state, and glows with the light's current color
- [x] Build BrightnessSlider component (0-100%, maps to 0-254)
  - Verify: Dragging slider changes light brightness smoothly, feels buttery on iPhone
- [x] Build responsive LightGrid (2 cols phone, 3-4 iPad, more desktop)
  - Verify: Grid adapts correctly at 375px, 768px, 1024px+ breakpoints
- [x] Build color conversion utilities (RGB ↔ HSB ↔ XY)
  - Verify: Converting red RGB → XY → back to RGB produces the same color
- [x] Build touch-friendly ColorPicker (canvas-based color wheel, large)
  - Verify: Color wheel is at least 250px diameter, responds to touch drag, light changes color
- [x] Integrate ColorPicker into LightCard (tap color area to open)
  - Verify: Tapping opens picker, selecting color updates the light via XY color space

## Phase 4: Multi-Select & Group Control (COMPLETE)

- [x] Build `useSelection` hook — multi-select state management
  - Verify: Can select/deselect lights, select all, clear selection
- [x] Add long-press gesture to enter multi-select mode on LightCard
  - Verify: Press and hold ~500ms on a card enters selection mode with haptic-style feedback
- [x] Build selection UI — selected cards get visual indicator, "Select All" button appears
  - Verify: Selected cards have a distinct border/highlight, count shown
- [x] Build GroupControls panel (appears when 2+ lights selected)
  - Verify: Panel slides up from bottom with master on/off, brightness, color
- [x] Implement group commands via Hue Groups API or parallel PUT
  - Verify: Changing master brightness updates all selected lights simultaneously
- [x] Add "Done" action to exit multi-select mode
  - Verify: Tapping Done or background clears selection and hides group controls

## Phase 5: Light Show Mode (COMPLETE)

- [x] Build Light Show tab with navigation
  - Verify: Bottom nav switches between Lights / Light Show / Settings tabs
- [x] Build sequence step data model and editor UI
  - Verify: User can add/remove/reorder steps. Each step has lights, color, brightness, transition, hold.
- [x] Build `useLightShow` hook — playback engine with play/pause/stop
  - Verify: Playing a 3-step sequence transitions lights correctly with proper timing
- [x] Add loop toggle and tempo/BPM control
  - Verify: Loop replays sequence continuously. Tempo slider speeds up/slows down.
- [x] Create pre-built presets: Party, Chill, Sunset, Disco, Candle Flicker
  - Verify: Each preset plays a distinct, good-looking light sequence
- [x] Build save/load for custom light shows (localStorage)
  - Verify: Save a custom show, reload the page, show appears in saved list

## Phase 6: Polish & Hardening (COMPLETE)

- [x] Add glassmorphism card styling with dynamic glow based on light color
  - Verify: Cards have frosted glass effect, glow color matches actual light state
- [x] Add smooth CSS transitions on all state changes (brightness, color, on/off)
  - Verify: No abrupt visual jumps. Everything animates at 60fps.
- [x] Add error handling for bridge disconnection mid-use
  - Verify: If bridge goes offline, app shows clear "Bridge disconnected" state, recovers when back
- [x] Add loading states during initial bridge discovery and pairing
  - Verify: User sees progress indicator, not a blank screen
- [x] Handle edge cases: zero lights, bridge reset, stale API key
  - Verify: Each scenario shows a helpful message with recovery steps
- [x] Test and fix Safari-specific viewport/touch quirks
  - Verify: No 100vh issues, no rubber-banding conflicts, touch events work correctly
- [x] Mobile responsiveness final pass
  - Verify: Every screen works perfectly at 375px width on real iPhone

## Phase 7: Pre-Launch & Deploy

- [ ] Run `/pre-launch` audit — fix all "must fix" items
  - Verify: Re-run audit → all critical items pass
- [ ] Run `npm run build` and verify no errors or warnings
  - Verify: Build output is clean, bundle size is reasonable (<500KB)
- [ ] Configure Vercel project — connect GitHub repo
  - Verify: Push to main triggers auto-deploy
- [ ] Verify HTTPS → Bridge connection works from deployed URL
  - Verify: App on `*.vercel.app` can control lights after cert acceptance
- [ ] Test full user flow on production URL from iPhone
  - Verify: First-time setup through light show playback works end-to-end
- [ ] Add to Home Screen on iPhone and test PWA behavior
  - Verify: App launches full-screen, no Safari chrome, works offline (cached assets)

-----

*Updated by `/checkpoint` and `/plan` skills. Check off items as they're completed.*
