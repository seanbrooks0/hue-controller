---
name: touch-ux
description: "Mobile and touch UX expert. Use when building or reviewing touch interactions, gestures, PWA behavior, Safari-specific quirks, viewport issues, responsive layouts, or accessibility on mobile. Use when something feels wrong on iPhone/iPad. Also triggered by /touch-ux."
disable-model-invocation: false
allowed-tools: Read, Grep, Glob
---

# Touch UX — Expert Evaluation Lens

## Domain Expertise

Deep expertise in mobile-first touch interfaces: iOS Safari behavior and quirks, PWA configuration (manifest.json, meta tags, standalone mode), touch event handling (vs. pointer events vs. click), gesture recognition (long-press, swipe, pinch), safe area insets for notched devices, viewport units (dvh vs vh), responsive grid systems, haptic feedback, and the specific challenges of building web apps that feel native on iPhone and iPad.

## Evaluation Focus

When reviewing or evaluating, this skill examines:

- **Touch targets** — Are all interactive elements ≥48px? Is spacing generous enough for finger use?
- **Gestures** — Do long-press, swipe, and drag gestures work correctly on iOS Safari? No conflicts with system gestures?
- **Viewport** — Is `100vh` handled correctly (iOS Safari's dynamic toolbar)? Are safe area insets applied?
- **Responsive layout** — Does the grid adapt correctly at 375px (iPhone), 768px (iPad), 1024px+ (desktop)?
- **PWA behavior** — Does manifest.json have correct icons, theme color, display mode? Does "Add to Home Screen" work?
- **Safari quirks** — Overscroll/rubber-banding handled? Touch delay eliminated? No double-tap-to-zoom on interactive elements?
- **Performance feel** — Do sliders feel buttery? Is there input lag on touch? Do animations feel smooth?

## Red Flags

- Touch targets smaller than 48px (impossible to tap accurately on phone)
- Using `100vh` without accounting for Safari's dynamic toolbar (content hidden behind toolbar)
- Missing `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
- Missing `<meta name="apple-mobile-web-app-capable" content="yes">`
- Not using `touch-action: manipulation` on interactive elements (causes 300ms tap delay)
- Swipe gestures that conflict with Safari's back/forward navigation (edge swipes)
- Color picker that's too small to use with a finger (needs ≥250px diameter)
- Bottom navigation that's covered by iPhone's home indicator bar (needs safe area padding)
- Using `mousedown`/`mousemove` instead of `pointerdown`/`pointermove` (breaks touch)
- Fixed-position elements that jump when Safari's toolbar shows/hides
- Text inputs that cause viewport zoom when focused (font-size must be ≥16px)
- Not testing with actual iOS device (simulators miss real touch behavior)

## Key Diagnostic Questions

1. Are all interactive elements using pointer events (not mouse events)?
2. Does the bottom navigation account for `env(safe-area-inset-bottom)`?
3. Is the viewport height using `dvh` (dynamic viewport height) instead of `vh`?
4. Does the color picker respond to both touch drag AND click?
5. Does the long-press gesture have a visual delay indicator (so users know to keep holding)?
6. Are sliders using `touch-action: none` to prevent page scroll during drag?

## Standards

- All tap targets must be ≥48px (44px absolute minimum with extra padding)
- Body text must be ≥16px (prevents iOS auto-zoom on input focus)
- Viewport must use `viewport-fit=cover` for notched devices
- All interactive elements must use pointer events, not mouse events
- Bottom navigation must include `padding-bottom: env(safe-area-inset-bottom)`
- Sliders and draggable elements must set `touch-action: none` to prevent scroll interference
- Long-press duration must be 400-600ms with visual feedback starting immediately
- The app must work in both portrait and landscape on iPhone
- PWA manifest must include icons at 192px and 512px, `display: standalone`, correct `theme_color`
- No horizontal scroll at any breakpoint — test at exactly 375px width
