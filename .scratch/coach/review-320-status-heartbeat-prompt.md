# Review: the remote seats' status heartbeat (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/320-status-heartbeat` (read only).

**The diff:** `git -C <repo> diff e9e6080 HEAD`:
- `tools/extensions/open-questions.ts`: `statusFields`, `fieldsOfRecord`, `statusRecord`, `statusFilePath`, `writeStatusFile`, and the heartbeat in `session_start` and `session_shutdown`;
- the README's "Seats on another host" paragraph;
- the live run's script `.scratch/coach/320-live/run.sh`.

**The brief (Vikunja task 320, `script`):**
- While pi runs, every 5 minutes, the seat's status file is rewritten with its last fields and a new time.
- At session start, the last fields are taken from the file already there, so a revived idle seat stays current.
- **Why:** idle remote seats showed as stale on the laptop's board: `/shared/agentic-workflow/files/coach/board-incident-2026-12-10.md`

**Context:**
- **Live output:** `/shared/agentic-workflow/files/coach/320-live/run.txt`, all steps passed:
    - a real pi idle for 11 minutes: the file rewritten, the board current;
    - pi stopped for 11 minutes: stale;
    - pi started again, no turn: current at once, its fields kept.
- **The board:** `tools/board.mjs` marks a file older than 10 minutes as stale.
- **The status folder:** `/shared/<project>/team/status`, an rclone mount between hosts.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - two timers after `/reload`, or none;
    - `session_start` reasons other than startup;
    - a pane renamed while pi runs;
    - a file written by another seat of the same name;
    - a heartbeat write that fails, every 5 minutes, unseen;
    - `unref()` and pi's exit;
    - the heartbeat keeping a seat that is blocked or crashed looking current.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
