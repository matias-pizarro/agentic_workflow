# Review: selftest on a tmux server of its own per run (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/355-selftest-server-per-run` (read only).

**The diff:** `git -C <repo> diff 34bb046 de091aa`: `tools/team.sh`, the selftest's `TEAM_TMUX`, its guard's message, the usage line and a comment.

**The brief (Vikunja task 355, `script`, coach's own choice):**

- **The problem:** `team.sh selftest` always used `tmux -L teamtest`. A run started right after another ended died at its start with "server exited unexpectedly" (14 Dec 20:07 UTC).
- **The fix:** name the server `teamtest-<pid>`, one per run.

**Context:**

- **Logs:** `/shared/agentic-workflow/files/coach/355-live/`
    - `race.log`: the mechanism. `new-session` right after `kill-server` on the same socket name fails 4 of 40 times on tmux 3.8, and 0 of 40 with a name per iteration.
    - `live.log`: two selftests back to back, twice. On v2.43.0 both passed this time (the race is intermittent); on `de091aa` both passed.
- **The same race inside one run:** `selftest` itself runs `tmux kill-server` and then `tmux new-session` on the same name ("a tmux restart", around line 1580). Weigh whether it belongs in this task.

**Weigh as findings, beside gaps:**

- **Spec:** the brief met, and nothing built beyond it.
- **Over-build:** code a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - `$$` in a subshell or a re-exec;
    - every place that names the server, or assumes `teamtest`;
    - a leftover server from a killed run, which no later run now kills;
    - the in-run restart above.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
