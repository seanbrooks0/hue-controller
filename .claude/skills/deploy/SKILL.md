---
name: deploy
description: "Guide the user through deploying their application to production. Use when the user says deploy, go live, launch, ship it, put it online, make it live, or asks about hosting, domains, DNS, or production setup. Also triggered by /deploy."
disable-model-invocation: true
allowed-tools: Read, Grep, Glob, Bash
---

# Deploy — Vercel Deployment Guide

Guide through every step of getting this static Hue controller app live on Vercel.

## Process

1. **Assess readiness first:**
   - Read @docs/plan.md — are Phases 1-6 complete?
   - Run: does `npm run build` succeed?
   - Run: does `npm run typecheck` pass?
   - If not ready, tell the user what needs to happen first.

2. **Walk through deployment step by step:**
   For each step:
   - Explain WHAT we're doing and WHY in plain language
   - Give the exact action (click this, run this command, paste this)
   - Tell them what success looks like ("You should see…")
   - Tell them what to do if it fails

3. **Post-deployment verification:**
   - Visit the live URL
   - Test bridge discovery from the deployed app
   - Verify HTTPS → Bridge connection works (cert acceptance flow)
   - Test on iPhone Safari from the production URL

## Deployment Checklist

### Pre-Deploy
- [ ] `npm run build` completes without errors
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] No hardcoded localhost URLs in production code
- [ ] No `console.log` debugging statements left
- [ ] PWA manifest.json is correct
- [ ] Meta tags for iOS web app are present

### Deploy to Vercel
- [ ] GitHub repo exists with latest code pushed to main
- [ ] Vercel account created at vercel.com
- [ ] "New Project" → Import GitHub repo
- [ ] Framework preset: Vite (should auto-detect)
- [ ] No environment variables needed (fully client-side app)
- [ ] Click "Deploy" — wait for build to succeed
- [ ] Note the `.vercel.app` URL

### Post-Deploy Verification
- [ ] Live URL loads correctly (dark UI appears)
- [ ] Bridge discovery works from deployed URL
- [ ] HTTPS cert acceptance flow works (bridge's self-signed cert)
- [ ] Can pair with bridge from deployed app
- [ ] Lights appear and can be controlled
- [ ] Color picker works on touch
- [ ] Multi-select works on touch
- [ ] Light show plays correctly
- [ ] "Add to Home Screen" works on iPhone
- [ ] PWA launches full-screen from home screen

### Optional: Custom Domain
- [ ] Buy domain from registrar (Namecheap, Google Domains, etc.)
- [ ] In Vercel: Settings → Domains → Add domain
- [ ] Update DNS records as Vercel instructs (usually CNAME or A record)
- [ ] Wait for DNS propagation (can take up to 48 hours, usually minutes)
- [ ] SSL certificate auto-provisions
- [ ] Verify custom domain loads the app

## HTTPS ↔ Bridge: The Key Thing to Test

This is the make-or-break for the deployed version:

1. Open the deployed app on your phone
2. The app will try to reach your Hue Bridge over HTTPS (self-signed cert)
3. If the browser blocks it, the app should guide you to accept the cert
4. Navigate to `https://{bridge-ip}` in a new tab → accept the security warning
5. Return to the app → bridge should now be reachable
6. This only needs to happen once per browser/device

If this doesn't work, the HTTP fallback is to access the app via the LAN dev server instead.

## Rules

- Never let the user deploy without a passing build.
- Explain every step in plain language. No jargon without definition.
- If something fails, diagnose it. Don't just say "check the logs."
- After deployment, always do a live verification on a real phone.
- The HTTPS cert acceptance step is critical — walk through it carefully.
