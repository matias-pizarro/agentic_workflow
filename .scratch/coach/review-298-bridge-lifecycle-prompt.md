# Review: the bridge after a lifecycle verb, and a refresh's report to a remote lead (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/298-bridge-lifecycle` (read only).

**The diff:** `git -C <repo> diff 8ef7d30 16d771f`: `tools/zulip-bridge` (`allowed_path()`), `tools/team.sh` (`refresh_report`, `run_env`, a new selftest check and its helper), and the live run's script `.scratch/coach/298-live/run.sh`.

**The brief (Vikunja task 298, `script`):**
- `tools/zulip-bridge`: `allowed_path()` stops overwriting the inbound loop's `_r`, so a refresh, retire or spawn verb no longer stops the bridge.
- `tools/team.sh`: a refresh's report reaches a lead on another host, sent from the refreshed seat; a new selftest check, shown failing first.
- **Live check:** a throwaway bridge on the real channel: a real lifecycle verb, then a message after it, delivered; the selftest with 0 FAIL.

**Context:**
- **The fault:** warden's `/shared/agentic-workflow/files/warden/bridge-exit-2026-12-06.md`. POSIX sh has no local variables. `seat_paths_ok` runs `allowed_path` in the bridge's own shell for refresh and retire (spawn runs it in a `$( )`), so `_r` became `<root>`'s path and the loop's next `jq` failed under `set -e`.
- **The lost report:** `_refresh` runs under `tmux run-shell -b`, with no `TMUX_PANE`, so `reporter` found no sender and `outbox` refused. `run_env` did not pass `TEAM_REMOTE` to that run either.
- **Live outputs,** `/shared/agentic-workflow/files/coach/298-live/`: `bridge-old.*` (the installed bridge: stopped, rc=5), `bridge-new.*` (passed), `selftest-check-on-old-report.txt` (the new check failing, 1 FAIL), `selftest-fixed.txt` (passed).

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code, options or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:** other variables a function called from `handle` overwrites that `inbound` or `catch_up` still need; `TMUX_PANE=$(…) enqueue` in POSIX sh (an assignment before a function call); a refreshed seat whose pane is gone; `run_env`'s new variable for a local lead.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator if it stays.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
