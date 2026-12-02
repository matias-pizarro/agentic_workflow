Ceremony: docs (the user, "CS-Q146: Yes", 1 Dec 2026 20:41)

# Task: rules.md and index.md laid out to rule 17

Rework `docs/rules.md` and `docs/index.md` so that each shows its structure at a glance, as `docs/writing.md` asks. Only the layout changes: every rule says what it said before.

**Seat:** coach.

**Branch:** `docs/rules-layout` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/docs/rules-layout`, off `integration` ee19ee1.

**From:** the user, CO-Q52 yes (1 Dec 19:31), sized by CS-Q146.

## What it changes

- **Long paragraphs** split into bold-labelled bullets: one idea per bullet, at most about five lines each.
- **Rule numbers and their order** kept as they are, so every citation ("rule 6", "rule 15") still points at the same text.
- **index.md's "why" lines** split the same way; the operator's quoted words kept verbatim.
- **No wording change** beyond splitting a sentence and adding labels. A sentence that can't be split without changing its meaning stays whole.

## Checks

- **Live:** `md-html` renders both pages; the render is opened and compared with integration's, part by part.
- **Meaning:** a word-level diff (`git diff --word-diff`) of each file shows only added labels, list markers and line breaks, plus any rejoined sentence fragments, each read.
- **If it fails:** a rule reads differently from what the user decided, and seats follow the changed text.
- **Review:** the user reads the diff, or the render (tier `docs`). It is not merged before that read (the window's terms, CS-Q155: no rules.md merge tonight).
