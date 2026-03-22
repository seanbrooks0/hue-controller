# Project Scope

## What We're Building

A touch-first web app for controlling Philips Hue lights on a local network — dark, moody UI where the lights themselves are the visual focus. Deployed on Vercel as a static PWA.

## The Problem

**Who has it:** Hue light owners who want fast, beautiful, touch-optimized control
**Why it matters:** The official Hue app is slow, cluttered, and not optimized for quick adjustments or light shows
**Current alternatives:** Official Hue app (bloated, cloud-dependent), third-party apps (often ugly or limited)

## Success Criteria

1. User can discover and pair with a Hue Bridge in under 60 seconds
2. User can control any light (on/off, brightness, color) with single taps and fluid sliders
3. User can select multiple lights and control them simultaneously
4. User can create, play, and save custom light show sequences
5. App feels native on iPhone Safari — no jank, no tiny targets, no broken layouts
6. App works entirely on LAN — no cloud dependency after initial page load from Vercel

## Core Features (MVP)

1. Bridge auto-discovery + one-time pairing flow
2. Light grid with on/off toggle, brightness slider, color picker per light
3. Multi-select mode with group controls (master brightness, color, on/off)
4. Light Show mode — sequence builder, playback engine, presets, save/load

## Out of Scope (for now)

- Music sync / microphone input
- AI-powered mood-to-lightshow generation
- Scene scheduling / time-based automation
- User accounts or cloud sync
- Hue Entertainment API (low-latency streaming)
- Support for non-Hue smart lights

## Constraints

- **Technical:** Must work on Safari iOS 16+. Must handle HTTPS→HTTP mixed content.
- **API limits:** Hue Bridge handles ~10 individual commands/sec, ~1 group command/sec.
- **Network:** App and Bridge must be on the same LAN. No remote access.

## User Roles

- **Single user:** Full control of all lights, light shows, settings. No auth beyond bridge pairing.

## User Flows (Critical Paths)

### Flow 1: First-Time Setup

1. User opens app → sees "Welcome" screen with bridge discovery in progress
2. Bridge found → app prompts "Press the button on your Hue Bridge"
3. User presses button → app registers API username → stores in localStorage
4. App loads light grid → user sees all their lights

### Flow 2: Controlling Lights

1. User sees light grid with cards showing each light's current state
2. Tap a card → light toggles on/off
3. Slide brightness slider → light dims/brightens in real-time
4. Tap color area → color picker opens → drag to pick color → light changes
5. Changes from other apps (official Hue app) appear within 1-2 seconds via polling

### Flow 3: Multi-Select & Group Control

1. Long-press a light card → enters multi-select mode
2. Tap additional cards to add to selection (or tap "Select All")
3. Group controls panel appears at bottom with master brightness, color, on/off
4. Adjust master controls → all selected lights update simultaneously
5. Tap "Done" or background → exits multi-select mode

### Flow 4: Light Show

1. User navigates to "Light Show" tab
2. Chooses a preset OR creates a new custom sequence
3. Each step: select lights, pick color + brightness, set transition time + hold time
4. Press Play → sequence runs through steps with smooth transitions
5. Toggle Loop to repeat continuously. Adjust tempo for speed.
6. Save custom shows with a name → persisted in localStorage

## Design Direction

- **Aesthetic:** Dark, moody lighting control panel — think DJ software or high-end smart home UI
- **Background:** Near-black `#0a0a0f`
- **Color source:** All color comes from the lights — cards glow, sliders tint, the UI is alive
- **Cards:** Glassmorphism with frosted glass effect, light's color as ambient glow
- **Typography:** DM Sans or Outfit from Google Fonts. Light weights for labels, bold for values.
- **Target feel:** Premium, fluid, touch-native. Like controlling lights should feel.

## Go-Live Infrastructure

### Hosting & Deployment

- **Platform:** Vercel (free tier is fine — static site)
- **Domain:** TBD (Vercel provides a `.vercel.app` subdomain by default)
- **SSL:** Automatic via Vercel

### HTTPS ↔ Bridge Mixed Content Strategy

This is the biggest deployment constraint. Vercel serves over HTTPS, but the Hue Bridge is HTTP on the LAN.

**Strategy (in priority order):**
1. **Use the Bridge's HTTPS endpoint** — The Hue Bridge has an HTTPS server with a self-signed cert at `https://{bridge_ip}`. If the user navigates to `https://{bridge_ip}` first and accepts the cert, subsequent fetch() calls from the app will work.
2. **Guide the user through cert acceptance** — On first setup, the app opens the bridge's HTTPS URL in a new tab, user clicks through the browser's "unsafe" warning, then returns to the app.
3. **Document the HTTP fallback** — If running locally (not from Vercel), HTTP works fine. The app should detect whether it's served over HTTPS and adjust its bridge URL accordingly.

### Accounts & Services Required

- [ ] Vercel account (free)
- [ ] GitHub repo (for Vercel auto-deploy)
- [ ] Google Fonts CDN (no account needed)

### MCP Integrations

None required. All communication is browser → Hue Bridge on LAN.

### Environment Variables (Production)

```
# None required for production!
# The app is fully client-side. Bridge IP and API key are stored in localStorage.
# Vercel just serves the static files.
```

### Post-Launch Monitoring

- **Error tracking:** Vercel Analytics (free tier) for basic web vitals
- **Uptime monitoring:** Not critical — if Vercel is down, the whole internet has problems
- **How to know if something breaks:** The app itself shows bridge connection status. If the bridge is unreachable, the app shows a clear error state.

### Support Plan

- **If the app won't connect to the bridge:** Check that phone/computer is on the same WiFi as the bridge. Try re-pairing. Check the HTTPS cert acceptance step.
- **If lights don't respond:** Check bridge connection status in Settings tab. Verify bridge is powered on. Try toggling a light in the official Hue app to isolate the issue.
- **If the site won't load:** Check Vercel dashboard for deployment status. Verify the domain/URL is correct.

-----

*Update this document if scope changes significantly. Run `/checkpoint` when it does.*
