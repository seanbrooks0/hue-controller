---
name: pre-launch
description: "Run a comprehensive pre-launch audit before deploying to production. Use when the user says pre-launch, ready to launch, is this ready, QA, quality check, final check, or before running /deploy. Also triggered by /pre-launch."
disable-model-invocation: false
allowed-tools: Read, Grep, Glob, Bash
---

# Pre-Launch — Production Readiness Audit

Verify the app is ready for real use. This is the gate between "works in dev" and "works on Vercel from my phone."

## Process

1. **Read project context:**
   - @CLAUDE.md for tech stack and standards
   - @docs/plan.md for what should be complete
   - @docs/scope.md for success criteria

2. **Run automated checks:**
   ```bash
   npm run build
   npm run lint
   npx tsc --noEmit
   ```

3. **Walk through every user flow on a real device (or simulate).**

4. **Check the invisible stuff** — things you'd forget to test.

5. **Produce the report.**

## Audit Checklist

### Build & Code Health
- [ ] `npm run build` passes
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No lint errors
- [ ] No `console.log` in production code (search: `grep -r "console.log" src/`)
- [ ] No `TODO` or `FIXME` on critical paths
- [ ] No hardcoded bridge IPs or test data
- [ ] Bundle size is reasonable (<500KB gzipped)

### Bridge Connection
- [ ] Auto-discovery finds the bridge
- [ ] Pairing flow works (button press → registered)
- [ ] API key persists across page reloads (localStorage)
- [ ] Connection status indicator is accurate
- [ ] HTTPS cert acceptance flow works when served over HTTPS
- [ ] App recovers gracefully when bridge goes offline and comes back
- [ ] Stale API key scenario handled (bridge was reset)

### Light Control
- [ ] All lights appear in the grid
- [ ] On/off toggle works for every light
- [ ] Brightness slider is smooth and responsive (60fps)
- [ ] Color picker works on touch (drag to pick color)
- [ ] Color changes are accurate (XY color space conversion correct)
- [ ] Polling reflects changes made from other apps within 2 seconds
- [ ] Cards glow with the correct color

### Multi-Select & Groups
- [ ] Long-press enters multi-select mode
- [ ] Can select multiple lights by tapping
- [ ] "Select All" works
- [ ] Group controls appear when 2+ selected
- [ ] Master brightness/color/on-off applies to all selected lights
- [ ] Exiting multi-select clears selection properly

### Light Show
- [ ] Can create a custom light show sequence
- [ ] Play/Pause/Stop controls work
- [ ] Loop toggle works
- [ ] Tempo control affects speed
- [ ] Pre-built presets play correctly
- [ ] Can save and reload custom shows

### Touch & Mobile UX
- [ ] All tap targets are ≥48px
- [ ] No text smaller than 16px
- [ ] Sliders feel smooth on iPhone (no jank)
- [ ] Color wheel responds to touch drag accurately
- [ ] Bottom navigation is thumb-reachable
- [ ] No viewport issues (100vh bug, safe area insets)
- [ ] Works in landscape orientation
- [ ] PWA: "Add to Home Screen" creates app icon
- [ ] PWA: Launches full-screen without Safari chrome

### Performance
- [ ] No visible jank during slider interaction
- [ ] Polling doesn't cause re-renders on unchanged state
- [ ] Light show playback is smooth (no stutter between steps)
- [ ] App loads in under 3 seconds on WiFi
- [ ] No memory leaks from polling intervals

### Error Handling
- [ ] Bridge not found → helpful message with troubleshooting
- [ ] Bridge disconnected mid-use → clear error, auto-recovery attempt
- [ ] Zero lights → helpful empty state
- [ ] Invalid API key → prompts re-pairing
- [ ] Network error during command → doesn't crash, shows brief error

## Output Format

```
## Pre-Launch Audit Report
**Date:** [timestamp]
**Verdict:** READY / NOT READY / READY WITH CAVEATS

### Automated Checks
- Build: PASS/FAIL
- Lint: PASS/FAIL
- Types: PASS/FAIL

### User Flow Verification
- Bridge setup: PASS/FAIL — [notes]
- Light control: PASS/FAIL — [notes]
- Multi-select: PASS/FAIL — [notes]
- Light show: PASS/FAIL — [notes]
- Mobile UX: PASS/FAIL — [notes]

### Issues Found

#### Must Fix (blocks launch)
1. [Issue + how to fix]

#### Should Fix (doesn't block but impacts UX)
1. [Issue + how to fix]

#### Nice to Have (post-launch)
1. [Issue]

### Verdict
[Clear recommendation: launch or fix first, and why]
```

## Rules

- Be thorough. This is the last check before real use.
- Be honest. If it's not ready, say so.
- Prioritize ruthlessly. "Must fix" = core flow broken or data loss.
- Don't block launch for cosmetic issues.
- Always test touch interactions — they're the #1 UX risk.
- Always verify HTTPS → Bridge — it's the #1 deployment risk.
