---
name: plan
description: "Create or update the project implementation plan. Use when starting a new project, when scope changes, when reprioritizing, or when the user asks to plan, replan, or update the plan. Also triggered by /plan."
disable-model-invocation: false
---

# Plan — Living Implementation Plan

Create and maintain the project's implementation plan as a living document with checkboxes that track progress.

## Process

### Creating a New Plan

1. **Read project context:**
   - Read @CLAUDE.md for tech stack and architecture
   - Read @docs/scope.md for full project requirements
   - Read @docs/decisions.md for any existing decisions

2. **Break the project into 7 phases:**
   - Phase 1: Foundation (Vite setup, Tailwind, project structure, types, API wrapper, PWA)
   - Phase 2: Core Features — Bridge (discovery, pairing, connection status, HTTPS handling)
   - Phase 3: Core Features — Lights (polling, cards, brightness, color picker, grid)
   - Phase 4: Multi-Select & Groups (selection hook, gestures, group controls panel)
   - Phase 5: Light Show (editor, playback engine, presets, save/load)
   - Phase 6: Polish & Hardening (glassmorphism, animations, error states, Safari quirks)
   - Phase 7: Pre-Launch & Deploy (audit, Vercel, production testing)

3. **Each task must have a verification step.**

4. **Write to docs/plan.md**

### Updating an Existing Plan

1. Read the current @docs/plan.md
2. Check off completed items: `- [x]`
3. Add new tasks if scope expanded
4. Reorder if priorities changed
5. Update the "Last Updated" date and progress count

## Rules

- Tasks must be atomic and verifiable. Every task needs a "Verify:" line.
- Never delete completed tasks — check them off so progress is visible.
- Keep the plan realistic. Flag if a phase looks too ambitious.
- If a task keeps getting deferred, call it out. It might need to be cut or broken down.
- Update progress count in the header whenever tasks change state.
