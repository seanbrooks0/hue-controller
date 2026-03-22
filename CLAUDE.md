# Hue Light Controller

A touch-first web app for controlling Philips Hue lights over LAN. React + Vite + TypeScript + Tailwind. No backend — static app talks directly to the Hue Bridge's local REST API. Deployed on Vercel, accessed from iPhone/iPad/desktop.

## Commands

```bash
npm run dev -- --host 0.0.0.0    # Dev server (LAN-accessible for phone testing)
npm run build                     # Production build
npm run preview                   # Preview production build locally
npm run lint                      # ESLint
npm run typecheck                 # tsc --noEmit
```

## Project Structure

```
src/
├── components/          # React UI components
│   ├── LightCard.tsx    # Individual light card with glow effect
│   ├── ColorPicker.tsx  # Touch-friendly color wheel (canvas-based)
│   ├── BrightnessSlider.tsx
│   ├── LightGrid.tsx    # Responsive grid layout
│   ├── GroupControls.tsx # Multi-select master controls
│   ├── LightShowEditor.tsx
│   ├── LightShowPlayer.tsx
│   ├── BridgeSetup.tsx  # Discovery + pairing flow
│   └── Navigation.tsx   # Bottom tab bar
├── hooks/               # Custom React hooks (all bridge communication here)
│   ├── useHueBridge.ts  # Bridge discovery + auth + connection status
│   ├── useLights.ts     # Light state management + polling
│   ├── useLightShow.ts  # Sequence playback engine
│   └── useSelection.ts  # Multi-select logic
├── utils/
│   ├── hueApi.ts        # Hue Bridge REST API wrapper
│   ├── colorConversion.ts  # HSB ↔ XY ↔ RGB math
│   └── storage.ts       # localStorage helpers
├── types/
│   └── hue.ts           # TypeScript interfaces for Hue API objects
├── App.tsx
└── main.tsx
```

## Conventions

### Architecture
- **No backend.** All communication is browser → Hue Bridge via fetch().
- **Hooks own all bridge communication.** Components never call hueApi.ts directly.
- **State lives in hooks.** Components receive state and callbacks via hook returns.
- **localStorage for persistence.** Bridge IP, API username, saved light shows, user preferences.

### Hue API Rules
- IMPORTANT: Rate limit — max 10 commands/sec for individual lights, 1/sec for groups.
- Use `transitiontime` parameter for smooth fades. Never rapid-fire PUT requests for animation.
- Use XY color space (not HSB) for accurate color setting.
- Use `/groups/{id}/action` for multi-light changes — it's one API call instead of N.
- Bridge uses self-signed HTTPS cert. App must handle mixed-content when served from Vercel (HTTPS) hitting bridge (HTTP). See @docs/scope.md for the strategy.

### Styling
- Dark theme only. Background: `#0a0a0f`. All color comes from the lights themselves.
- Glassmorphism cards with light-colored glow effects.
- Minimum 48px touch targets everywhere. Minimum 16px body text.
- Mobile-first: 375px → 768px → 1024px+ breakpoints.
- Tailwind only. No inline styles. No CSS modules.

### TypeScript
- Strict mode. No `any` types.
- All Hue API responses typed in `src/types/hue.ts`.
- Zod validation on bridge API responses (the bridge can return unexpected shapes).

### Components
- Functional components only with hooks.
- Props interfaces exported and named `{ComponentName}Props`.
- No direct Hue API calls in components — use hooks.

## Git Workflow

- Branch naming: `feature/short-description`, `fix/short-description`
- Commit style: conventional commits (`feat:`, `fix:`, `refactor:`, `style:`, `docs:`)
- Run `npm run build && npm run typecheck` before committing.

## Quality Priorities (Ranked)

1. **Touch UX** — Must feel native on iPhone/iPad. Buttery sliders, responsive taps, no jank.
2. **Reliability** — Bridge connection must be rock-solid. Graceful degradation when bridge is unreachable.
3. **Performance** — 60fps animations. Efficient polling. No unnecessary re-renders.
4. **Code quality** — Clean types, clear abstractions, testable hooks.

## Key References

- @docs/plan.md — Current implementation plan with progress
- @docs/decisions.md — Decision history (what, why, what was rejected)
- @docs/scope.md — Full project scope, HTTPS strategy, deployment details

## Operational Rules

1. **Plan before code.** Use plan mode (Shift+Tab+Tab) before implementing features.
2. **Ask before assuming.** When requirements are ambiguous, ask.
3. **Test on real device.** Every UI change must be verified on an actual iPhone in Safari.
4. **Checkpoint often.** Run `/checkpoint` at every decision point.
5. **Learn from mistakes.** Run `/retro` after any failed approach.
6. **Compact proactively.** Run `/compact` at ~60-70% context usage.
