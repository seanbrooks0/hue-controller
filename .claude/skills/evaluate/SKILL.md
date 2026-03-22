---
name: evaluate
description: "Run a full project evaluation across all domain expertise areas. Use when asked to evaluate, review, assess, or audit the project's current state. Also triggered by /evaluate."
disable-model-invocation: false
allowed-tools: Read, Grep, Glob, Bash
---

# Project Evaluation

Run a comprehensive evaluation of the current project state across all relevant domains.

## Process

1. **Read project context first:**
   - Read @CLAUDE.md for project overview and standards
   - Read @docs/plan.md for current progress
   - Read @docs/decisions.md for recent decisions
   - Scan the codebase for current implementation state

2. **Assess overall progress:**
   - Calculate completion percentage based on plan.md checkboxes
   - Determine status: On Track / At Risk / Blocked
   - Identify what's been built vs. what remains

3. **Evaluate through each domain lens:**
   - **Hue API** — Is the bridge communication solid? Rate limiting respected? Color accuracy correct?
   - **Touch UX** — Are touch targets large enough? Do gestures work on real iOS Safari? PWA behavior correct?
   - **Animation/Performance** — Are animations 60fps? Is polling efficient? Any unnecessary re-renders?
   - Also check: code quality, TypeScript strictness, error handling

4. **Identify cross-cutting issues:**
   - HTTPS mixed-content status (the #1 deployment risk)
   - Dependencies between remaining tasks
   - Technical debt accumulating
   - Risks that haven't been addressed

5. **Produce priority actions:**
   - Top 3 most important next steps
   - Any questions that need answers before proceeding

## Output Format

```
## Project Evaluation
**Date:** [timestamp]
**Completion:** [X]% based on plan.md (X/42 tasks)
**Status:** [On Track / At Risk / Blocked]

### What's Working
- [Concrete observations]

### Domain Assessments

#### Hue API
- **Strengths:** [what's solid]
- **Concerns:** [what needs attention]
- **Action:** [specific next step]

#### Touch UX
- **Strengths:** [what's solid]
- **Concerns:** [what needs attention]
- **Action:** [specific next step]

#### Animation & Performance
- **Strengths:** [what's solid]
- **Concerns:** [what needs attention]
- **Action:** [specific next step]

### Blockers
1. [Blocker + resolution path]

### Priority Actions
1. [Most important — why it's #1]
2. [Second priority]
3. [Third priority]

### Questions for Project Owner
- [Anything that needs a human decision]
```

## Rules

- Be honest. If something is broken, say so.
- Be specific. "The color picker doesn't respond to touch on iOS" not "there might be UX issues."
- Recommendations must be actionable. Include file paths and concrete steps.
- Don't pad the evaluation. If an area is fine, say "solid, no issues" and move on.
- Always check the HTTPS mixed-content situation — it's the biggest risk.
- Use ultrathink for complex evaluations requiring deep analysis.
