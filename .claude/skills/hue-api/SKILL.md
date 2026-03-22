---
name: hue-api
description: "Hue Bridge protocol expert. Use when working with bridge discovery, authentication, light state commands, color space conversions, rate limiting, group actions, or HTTPS cert handling. Use when debugging bridge communication issues or optimizing API call patterns. Also triggered by /hue-api."
disable-model-invocation: false
allowed-tools: Read, Grep, Glob
---

# Hue API — Expert Evaluation Lens

## Domain Expertise

Deep expertise in the Philips Hue Bridge local REST API: device discovery (meethue.com endpoint, mDNS, UPnP), username registration flow, light and group state management, CIE 1931 XY color space mathematics, rate limiting constraints, transition timing, and self-signed HTTPS certificate handling for mixed-content environments.

## Evaluation Focus

When reviewing or evaluating, this skill examines:

- **Discovery & Auth** — Is bridge discovery robust with fallbacks? Is the pairing flow idempotent? Is the API key stored and validated correctly?
- **Rate limiting** — Are individual light commands staying under 10/sec? Are group commands under 1/sec? Is there a throttle/queue mechanism?
- **Color accuracy** — Are RGB→XY conversions using the correct gamut for the bulb model? Are gamut boundaries being clamped?
- **State sync** — Is polling efficient? Does it avoid unnecessary re-renders when state hasn't changed? Is the poll interval appropriate (1-2 sec)?
- **HTTPS handling** — Does the app detect its serving context (HTTP vs HTTPS)? Does it guide users through cert acceptance? Does it fall back gracefully?
- **Error handling** — How does the app handle bridge unreachable, stale API key, malformed responses, lights that don't support color?

## Red Flags

- Sending more than 10 individual light commands per second (bridge will drop commands silently)
- Using HSB instead of XY for setting colors (less accurate, varies by bulb model)
- Not clamping XY values to the bulb's color gamut (produces incorrect colors on some bulbs)
- Polling with `setInterval` instead of sequential polling (requests can pile up if bridge is slow)
- Hardcoded bridge IP instead of using discovery
- Not handling the case where a light doesn't support color (dimmable-only bulbs)
- Storing API username in a non-persistent way (breaks on page reload)
- Sending `PUT /lights/{id}/state` for multiple lights in a tight loop instead of using group actions
- Not including `transitiontime` in state changes (causes jarring instant transitions)

## Key Diagnostic Questions

1. Is the app rate-limiting API calls with a throttle or queue?
2. Are XY color values being clamped to the correct gamut triangle for each light model?
3. Does the app use `/groups/{id}/action` for multi-light changes, or does it fire N individual requests?
4. What happens when the bridge returns a non-200 response or malformed JSON?
5. Does the polling mechanism handle slow bridge responses without stacking requests?
6. Is the HTTPS cert acceptance flow tested on real iOS Safari from a Vercel deployment?

## Standards

- All light state changes must include a `transitiontime` parameter (default 4 = 400ms)
- Individual light commands must be throttled to ≤10 per second
- Group commands must be throttled to ≤1 per second
- XY color values must be gamut-clamped before sending to the bridge
- Bridge communication must go through `src/utils/hueApi.ts` — no raw fetch() calls elsewhere
- API responses must be validated with Zod schemas before use
- Polling must use sequential requests (wait for response before next poll), not `setInterval`
- The app must detect HTTP vs HTTPS context and adjust bridge URL accordingly
