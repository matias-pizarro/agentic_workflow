# Review: `/refresh lead`'s directory read (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/288-lead-refresh-start-path` (read only).

**The diff:** `git -C <repo> diff cc73ad6 5dd5f77`: three lines in `tools/team.sh`, the lead's respawn step of `refresh`.

**The brief (Vikunja task 288, `script`):**
- **Goal:** `/refresh lead` works in a sandbox where `security.bsd.unprivileged_proc_debug` is 0, which leaves tmux's `#{pane_current_path}` empty.
- **Builds:** when `#{pane_current_path}` is empty, use `#{pane_start_path}`.
- **Live check:** `team.sh selftest` from the worktree ends with 0 FAIL in that sandbox; before the fix it failed 3 lead-refresh checks there.
- **If it fails:** `/refresh lead` keeps stopping at its respawn step in such a sandbox, leaving the old lead running.

**Context:**
- tmux is 3.8 on FreeBSD 15.1, in a jail with `security.bsd.unprivileged_proc_debug: 0`.
- The live run passed: `/shared/agentic-workflow/files/coach/288-selftest-2026-12-05.txt` ends `selftest passed`.
- The lead's pane runs pi, whose directory never changes after it starts; the refresh respawns the pane with `-c "$cwd"`, which sets the next start path.

**Weigh as findings, beside gaps:**
- **Spec:** the brief met, and nothing built beyond it.
- **Over-build:** code or checks a simpler design makes unnecessary (e.g. whether `pane_start_path` alone would do). Name what to delete.
- **Correctness:** the tmux conditional format, a path holding a comma or `}`, a pane whose start path is empty.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator if it stays.
- **Layout and names:** the comment shows its point; names are whole words.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
