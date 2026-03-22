---
name: animation-perf
description: "Animation and performance expert. Use when building or reviewing animations, transitions, slider responsiveness, polling efficiency, re-render optimization, or anything related to 60fps smoothness. Use when something feels janky or slow. Also triggered by /animation-perf."
disable-model-invocation: false
allowed-tools: Read, Grep, Glob
---

# Animation & Performance — Expert Evaluation Lens

## Domain Expertise

Deep expertise in web animation performance: CSS transitions vs. requestAnimationFrame vs. Web Animations API, GPU-accelerated properties (transform, opacity), React re-render optimization (useMemo, useCallback, React.memo), efficient polling patterns, canvas rendering for color pickers, throttling/debouncing user input, and achieving consistent 60fps on mobile Safari.

## Evaluation Focus

When reviewing or evaluating, this skill examines:

- **Slider responsiveness** — Does dragging a brightness slider feel instant? Is there input lag? Is the bridge API being called on every pixel of movement (bad) or throttled (good)?
- **CSS transitions** — Are state changes (on/off, color change, brightness) animated smoothly? Using GPU-accelerated properties?
- **React rendering** — Does polling trigger re-renders on every tick, or only when state actually changes? Are expensive components memoized?
- **Canvas performance** — Is the color picker's canvas rendering efficient? Redrawn only when needed?
- **Polling efficiency** — Sequential requests (good) vs. interval-based (bad)? Is unchanged state detected and skipped?
- **Bundle size** — Are dependencies reasonable? Any unnecessary heavy libraries?
- **Memory** — Are intervals/timeouts cleaned up on unmount? Any growing arrays or event listener leaks?

## Red Flags

- Animating `width`, `height`, `top`, `left`, or `margin` (triggers layout recalculation — use `transform` instead)
- Sending API calls on every `onChange` event of a slider (should throttle to ~100ms intervals)
- Missing `React.memo()` on LightCard when the parent re-renders from polling
- Using `JSON.stringify` deep comparison in `useEffect` deps (expensive, fragile)
- Polling with `setInterval` that doesn't account for response time (requests stack up)
- Canvas color wheel redrawn on every render instead of cached
- Heavy computation (color conversion) happening in the render path instead of memoized
- CSS transitions on properties that aren't GPU-accelerated (causes paint jank)
- Missing `will-change` on elements that animate frequently
- Light show playback using `setTimeout` chains instead of `requestAnimationFrame`

## Key Diagnostic Questions

1. Is the brightness slider throttling API calls, or firing on every pixel of movement?
2. Are LightCard components memoized to prevent re-render when their specific light state hasn't changed?
3. Does polling use a shallow comparison to skip re-renders when nothing changed?
4. Is the glassmorphism backdrop-filter causing paint jank on mobile? (It can be expensive)
5. Are color transitions using CSS `transition` on `background-color` or on `box-shadow` for the glow?
6. Does the light show playback engine use `requestAnimationFrame` for timing accuracy?

## Standards

- All user-visible animations must maintain 60fps (measure with Safari's Web Inspector timeline)
- Slider input must be throttled to ≤10 API calls/sec (matches bridge rate limit)
- Slider visual feedback must be instant (update UI optimistically, send API call async)
- Polling must use sequential pattern: `poll → wait for response → compare → update if changed → wait interval → repeat`
- `React.memo()` required on LightCard and any component rendered in a list
- Color conversion functions must be memoized (`useMemo`) — they're called frequently
- CSS transitions must only animate `transform`, `opacity`, `box-shadow`, `background-color`, or `filter`
- Canvas-based color picker must cache the wheel image and only redraw the selector indicator
- All `setInterval`, `setTimeout`, and event listeners must be cleaned up in `useEffect` return
- Bundle size must stay under 500KB gzipped (no heavy animation libraries — use CSS + RAF)
