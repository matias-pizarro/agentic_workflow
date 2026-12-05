# Review: remote seats on the board (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/256-board-remote-seats` (read only).

**The diff:** `git -C <repo> diff 8ef7d30 HEAD`: `tools/extensions/open-questions.ts` (the status file), `tools/board.mjs` (reading it, the signal), `tools/extensions/beep.ts` (`/beep-from` and `/mute` for a remote seat), and the docs that describe them.

**The brief (Vikunja task 256, `script`):**
- **What:** each seat's `open-questions.ts` also writes its STATUS fields, `@ctx` and the time to `<dir>/<seat>`, when a variable names that folder (`/shared/<project>/team/status`).
- `board.mjs` reads the files of the seats `tools/remote` lists, shows one older than 10 minutes as stale, and beeps for a remote seat newly waiting on the user, with the same mute settings.
- **Why:** the board reads only the local tmux server, so seats in `sandbox-host-1-1` don't show and their questions don't beep. Until the lead moves, the laptop's board is the user's only view of the moved seats.
- **If it fails:** remote seats are missing from the board, as today.
- **Live check:** two throwaway tmux servers sharing a throwaway folder: a seat on one shows on the other's board, its waiting state beeps there, and a stale file is marked.

**Context:**
- The shared folder is an rclone mount between hosts: a write shows on the other host after a delay of seconds.
- tools/remote's lines are `<seat><TAB><where>`; on the laptop it lists the sandbox's seats.
- The live run's outputs: `/shared/agentic-workflow/files/coach/256-live/`.
- No jail has a speaker: the live run put a `beep` that logs each call first in the board's PATH.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it. Weigh the per-seat `@beep-<seat>` switch and the tasks table's use of remote seats as possible over-build.
- **Over-build:** code, options or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:** a half-written or absent file, a clock skew between hosts, a seat both local and remote, the first read after the board starts, a stale seat that becomes current, a window name with odd characters.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator watching the board.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 350 words. Write nothing to disk.
