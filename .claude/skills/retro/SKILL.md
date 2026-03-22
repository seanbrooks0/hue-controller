---
name: retro
description: "Extract lessons from a mistake, failed approach, or unexpected behavior and convert them into enforceable rules. Use when something went wrong, when an approach failed, when Claude made an error, or when the user says retro. Also triggered by /retro."
disable-model-invocation: false
---

# Retro — Mistake-to-Rule Converter

When something goes wrong, this skill extracts the lesson and creates an enforceable rule so the mistake cannot happen again.

## Process

1. **Identify what went wrong:**
   - Ask the user what happened (or review the recent conversation for errors)
   - Determine: Was it a code bug? A wrong approach? A misunderstanding? A repeated mistake?

2. **Root cause analysis:**
   - What was the assumption that led to the error?
   - Was there a missing constraint or unclear requirement?
   - Could this have been caught earlier? How?

3. **Extract the rule:**
   - Write a concrete, verifiable rule that prevents recurrence
   - Good: "Never send more than 10 PUT requests per second to the Hue Bridge"
   - Bad: "Be careful with API rate limits"

4. **Determine scope:**
   - What files/directories does this rule apply to?
   - Create a pattern for the `paths:` field (e.g., `src/hooks/**/*.ts`)
   - IMPORTANT: Use `paths:` NOT `globs:`
   - Glob patterns starting with `{` or `*` must be quoted in YAML

5. **Write the rule file:**
   Create a new file in `.claude/rules/` with:

   ```markdown
   ---
   paths:
     - "src/hooks/**/*.ts"
   ---

   # [Short Rule Title]

   [The rule in plain language]

   **Context:** [Why this rule exists — what went wrong]
   **Added:** [Date]
   ```

6. **Log the learning in docs/decisions.md:**

   ```
   ### [Date] — RETRO: [Short title]
   **Type:** Retro
   **What happened:** [Brief description]
   **Root cause:** [Why it happened]
   **Rule created:** `.claude/rules/[filename].md`
   **Applies to:** [paths pattern]
   ```

7. **Confirm with user:**
   - Show the rule that was created
   - Explain when it will trigger

## Rules

- Rules must be concrete and verifiable. If you can't check it, don't write it.
- One rule per file. Keep them atomic.
- Use descriptive filenames: `no-rapid-fire-bridge-commands.md`, `require-xy-color-space.md`
- Don't create duplicate rules. Check existing `.claude/rules/` first.
- If the issue is project-wide (not scoped to specific files), add it to CLAUDE.md instead.
- Keep the rule file under 10 lines. Concise = enforceable.
- ALWAYS use `paths:` in frontmatter, NEVER `globs:`.
