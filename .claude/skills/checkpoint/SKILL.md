---
name: checkpoint
description: "Capture a decision, pivot, milestone, or progress update. Use when the user says checkpoint, when a significant decision is made, when pivoting direction, or when completing a milestone. Also triggered by /checkpoint."
disable-model-invocation: false
---

# Checkpoint — Decision & Progress Capture

Capture the current state, decisions made, and direction chosen so the project maintains continuity across sessions.

## Process

1. **Identify what type of checkpoint this is:**
   - **Decision** — A choice was made between alternatives
   - **Pivot** — Direction changed from what was previously planned
   - **Milestone** — A feature or phase was completed
   - **Session end** — Saving state before ending work

2. **Gather the context:**
   - What was the situation or question?
   - What options were considered?
   - What was chosen and why?
   - What was explicitly rejected and why?
   - What should be remembered going forward?

3. **Update docs/decisions.md:**
   Append an entry in this format:

   ```
   ### [Date] — [Short title]
   **Type:** Decision | Pivot | Milestone
   **Context:** [What prompted this]
   **Chosen:** [What we're doing]
   **Rejected:** [What we're NOT doing and why]
   **Remember:** [Key takeaway for future sessions]
   ```

4. **Update docs/plan.md:**
   - Check off completed items: `[x]`
   - Add new items if the decision created new tasks
   - Reorder priorities if the pivot changed what's next

5. **Check if any rules should be created:**
   - If the decision includes "never do X" or "always do Y" — create a rule in `.claude/rules/`
   - Rules must have `paths:` frontmatter (NOT `globs:`) so they apply only where relevant

6. **Summarize for the user:**
   - What was captured
   - What files were updated
   - What the next priority is based on the updated plan

## Rules

- Always ask the user to confirm before writing if the checkpoint reason is ambiguous.
- Keep decision entries concise. 3-5 lines max per entry.
- Never delete previous entries in decisions.md. This is an append-only log.
- If this is a session-end checkpoint, include a "Resume Point" note with the exact task and file to continue from.
- Use `paths:` (NOT `globs:`) in any rule frontmatter.
