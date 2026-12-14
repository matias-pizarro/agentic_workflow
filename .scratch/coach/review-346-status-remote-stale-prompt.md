# Review: team.sh status and waiting mark a stale remote seat (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/346-status-remote-stale` (read only).

**The diff:** `git -C <repo> diff 1109117 4606c81`:

- `tools/team.sh`:
    - `status_folder`, `json_field`, `iso_seconds` and `remote_rows`;
    - their use at the end of `status`'s window loop and of `waiting`;
    - the usage lines;
    - `st_remote_status` and its helpers;
- `README.md`: three lines;
- `.scratch/coach/346-live/run.sh`.

**The brief (Vikunja task 346, `script`):**

- **Why:** the remote host's out-of-swap killed a remote seat's pi, and the lead learned of it 8 minutes later, from the user. The lead runs `team.sh status` and `team.sh waiting` each turn.
- **Builds:** `status` and `waiting` read each remote seat's status file, as the board does:
    - the seats in `tools/remote`, each `TEAM_STATUS_DIR/<seat>`;
    - the file written each turn, and every 5 minutes by a heartbeat (v2.39.0).
- **What they mark:**
    - a file older than the board's 10 minutes is stale, with its age;
    - a missing or unreadable file is marked as such;
    - a file is never taken as current when it can't be read.
- **Checks:** selftest checks, shown failing first.
- **The board's rules, to match:** `tools/board.mjs`, `readRemoteRaw` and `buildRemoteSeats`:
    - the lead and a seat with a local window are left out;
    - the folder comes from the environment, else `board.conf` beside `tools/agents`.

**Context:**

- **Live output:** `/shared/agentic-workflow/files/coach/346-live/`
    - `live.log` may still be running: a real pi's file read while it runs, then 11 minutes after it stops;
    - `selftest-red.log`: `remote_rows` stubbed to print nothing;
    - `selftest-green.log`.
- **The status file:** one flat JSON object written by `tools/extensions/open-questions.ts` (`statusRecord`): `state`, `for`, `open`, `worst`, `ask`, `ctx`, `at` (ISO, UTC, milliseconds).
- **Platform:** FreeBSD's `sh`, `sed` and `date`; also run on Linux.

**Weigh as findings, beside gaps:**

- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code or checks that a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - the sed JSON reader against escaped quotes, a `|` or a unit separator in `ask`;
    - a future-dated `at`;
    - `tools/remote` without a final newline, with CRLF, or unreadable;
    - a seat in `tools/remote` on this host's own session;
    - the cost of each `status` call (one `tmux list-windows`, one `date` per seat);
    - `waiting` still exiting 1 on a failed tmux read.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
