# Review: the board's four new views (one code-review pass, tier `script`)

**Repo:** `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-views` (read only).

**The diff:** `git -C /agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-views diff --merge-base e406533` (one commit, 59eb999). Untracked files are not part of the change.

**The spec:** `.scratch/coach/task-board-views.md` in that repo (the brief, tier `script`).

**Context:**
- `tools/board.mjs` is a read-only tmux dashboard for a team of agents.
- The live check ran on a throwaway tmux server: the four views drew against real git repos, Vikunja and GitHub, and failed reads showed in red. Its outputs are in `/agents/sessions/freebsd/sandbox/runs/coach-board-views/`.
- The script tier is a plain script relying on each step's rerun safety: no failure-mode table, no tests required.

**Weigh as findings, beside gaps:**
- **Over-build:** code, options or checks that the spec or a simpler design makes unnecessary. Name what to delete.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator reading the board, against the spec.
- **Failed reads:** a failed read must show as failed, never as an empty table.
- **Layout:** text for people (the header comment, the brief) shows its structure by its layout.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 400 words. Write nothing to disk.
