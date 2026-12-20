Ceremony: docs (the user, "CS-Q377 yes", 20 Dec 2026 18:18)

# Brief: task 408, a standing rule, "A seat delegates its work to sub-agents"

**Goal:** add one section to `docs/rules.md` Team mechanics, right after "An idle seat takes its next work from Ready". Start from the lead's draft, which the user accepted: `/shared/agentic-workflow/files/lead/cs-q377-delegation-rule-draft.md`

## Rules

- **Read whole, first:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/agentic_workflow/docs/rules.md`, and `docs/writing.md` beside it.
- **Skill:** `~/.agents/skills/writing-for-agents/SKILL.md` (rule 0: every change to a rule is written with it). Read it whole before writing.

## Where

- **Worktree, yours alone:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/docs/408-delegation-rule`
- **Branch:** `docs/408-delegation-rule`, off `integration` `5aff4c7`.

## The inputs

1. **The user's words,** whole: `/shared/agentic-workflow/files/coach/standing-subagents-2026-12-20.md`
2. **The user's answers:**
    - **CO-Q334, yes:** a standing rule for every seat, in Team mechanics, with briefs in `.scratch/<seat>/`;
    - **CO-Q335, yes:** each brief stays in its own worktree's `.scratch/<seat>/`, not a copy of every brief in every worktree.
3. **The lead's draft,** accepted with its bullet on relaying sub-agents' questions. Its section "How it differs from the user's words" says why each change was made. Keep those choices.

## What to write

- **The section,** as the draft has it, tightened with `writing-for-agents`:
    - leading words, and no restatement of what other rules already say: point to them by number;
    - each bullet a positive instruction;
    - nothing added beyond the draft and the user's words. A gap you see goes in the report, not in the rule.
- **Its quote:** the user's words as the decision behind it, `(the operator, "…", 20 Dec 2026 16:24 UTC; CO-Q334)`, in the form the section beside it uses.
- **Pointers:** if another place in `rules.md` now contradicts the rule, name it in the report rather than changing it. "The lead's routine" already says long work runs in seats and background subagents.
- **The docs site:** if `rules.md` sections are listed elsewhere, such as an index or a table of contents in `docs/index.md`, add the new one there the same way.

## Checks

- **The docs build,** if the repo has one (`mkdocs.yml`); otherwise say so.
- `git diff --check`.

## Commit

- **Commit** only the files you changed on `docs/408-delegation-rule`. Subject: `docs(rules): a seat delegates its work to sub-agents (task 408; CO-Q334 and CO-Q335, the user, 20 Dec 17:08 UTC; CS-Q377, 18:18)`.
- **Don't push.**

## Report

Under 200 words:

- the commit hash;
- each place where your text differs from the draft, and why;
- any contradiction or gap you found and left alone.
