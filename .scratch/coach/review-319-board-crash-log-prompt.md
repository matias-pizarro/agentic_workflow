# Review: the board logs an uncaught error before it dies (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/319-board-crash-log` (read only).

**The diff:** `git -C <repo> diff e9e6080 2c3975f`: `tools/board.mjs`, `logCrashes()` and its call.

**The brief (Vikunja task 319, `script`):**
- An uncaught error or an unhandled rejection is appended, with the time, the view's name and its stack, to `board-crash.log` in the team's spool, and printed.
- Then the view exits as it does today.
- **Why:** on 10 Dec the seats and tasks panes died without their cleanup, and nothing recorded why: `/shared/agentic-workflow/files/coach/board-incident-2026-12-10.md`

**Context:**
- **Live output:** `/shared/agentic-workflow/files/coach/319-live/live.txt`. Throwaway copies of the board with faults forced in: on the branch, both deaths logged with view and stack; on the installed board, nothing.
- **The spool:** `team.sh`'s `spool=${TEAM_SPOOL:-$here/spool}`, where `$here` is team.sh's folder, which the tmux option `@team-sh` names.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - the handler running before `loadConf()`, or in `--once` and `open` modes;
    - a spool that is missing or unwritable;
    - the terminal left in the alternate screen when the view dies;
    - an error thrown inside the handler;
    - `error` not an `Error` object;
    - the `both` mode's split panes.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
