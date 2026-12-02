Ceremony: script (the user, "CS-Q145: Yes", 1 Dec 2026 20:41)

# Task: the layout guideline, in every agent's system prompt

Put a layout guideline where every agent sees it while writing: Pi's global context file, for seats, the lead, workers and subagents alike.

**Seat:** coach.

**Branch:** `feat/layout-guideline` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/layout-guideline`, off `integration` 48d7347 (v2.25.2).

**From:** the user, coach's pane, 29 Nov 19:11 ("text commited by the agents should leverage layout to express structure and hierarchy"); CO-Q50 yes (1 Dec 19:31), CO-Q51 yes (19:34).

## What it changes

- **`docs/writing.md`, new:** the guideline. The rules sit between two markers; the example sits below them.
- **`tools/extensions/install.mjs`:** writes the marked section into `~/.pi/agent/AGENTS.md`, Pi's global context file.
  - It replaces its own block there, or appends it when the file has none, and keeps any other text in the file.
  - It refuses (exit 1) a file holding a marker twice, or one marker without the other.
  - It writes through a symlink, keeps the file's mode, leaves an unchanged file alone, and warns when another context file in `~/.pi/agent` would hide `AGENTS.md` (review F2 to F4, F6; CO-Q54).
  - It sets `subagents.defaultInheritGlobalContext` in `settings.json`, so workers and subagents get the guideline too (review F1; CO-Q53).
- **`docs/rules.md`:**
  - rule 17, new;
  - rule 6: layout joins the reviewer's prompt;
  - rule 16: Docs' weekly read flags pages failing rule 17's test.
- **`docs/index.md`:** rule 17's reason.
- **`skills/review-loop/SKILL.md`:** the layout check joins the reviewer prompt's verbatim checks (F7).

The rework of rules.md and index.md themselves is the next ticket (CO-Q52; tier `docs`, CS-Q146).

## Checks

- **Live:**
  - `install.mjs` run with `HOME` set to a throwaway directory, three times: no `AGENTS.md`; one with the user's own text; then again, unchanged. Each time, `AGENTS.md` is read back.
  - The script stops on the first read that doesn't match (F11).
  - A real pi with that throwaway agent dir is asked to quote rule 1 of its writing guideline. A pi with no such `AGENTS.md` can't.
  - A worker subagent started from that pi quotes it too, with `defaultInheritGlobalContext` set, and can't without it (F1).
- **If it fails:** agents don't have the guideline in view, or a user's own `AGENTS.md` text is lost.
- **Review:** one `code-review` pass.
