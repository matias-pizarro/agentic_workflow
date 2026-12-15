# Review: team.sh status's HOST line (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/347-status-host-swap` (read only).

**The diff:** `git -C <repo> diff 7c02da5 7837d76`:

- `tools/team.sh`:
    - `read_host_file` and `host_flag`, called at the end of `status`;
    - the usage line;
    - `st_host_flag` and `host_file`;
- `.scratch/coach/347-live/run.sh`.

**The brief (Vikunja task 347, `script`; this is its `team.sh` part, coach's):**

- **Why:** on 14 Dec, sandbox-host-1 ran out of swap and the kernel killed a seat's pi. The lead should hear of it minutes before, on its turn: it runs `team.sh status` each turn.
- **The seam agreed with warden:**
    - warden's probe, on each remote host, writes `<the status folder's parent>/hosts/<host>` every minute, through a temporary file and `mv`;
    - the file is one flat JSON object: `swap_percent`, `swap_total_mb`, `mem_free_mb`, `at` (UTC);
    - the probe only measures.
- **Coach's part:** `team.sh status` prints, per host file:
    - a `HOST <host>` line when swap is at 75% or more (`TEAM_SWAP_WARN` overrides);
    - a line when the file is more than 10 minutes old;
    - a mark for an unreadable file;
    - nothing otherwise. No file, no line.
- **Checks:** selftest checks, shown failing first.
- **Model:** task 346's `remote_rows` and `read_status_file`, in the same file: the folder from `status_folder`, node's JSON parser.

**Context:**

- **Live output:** `/shared/agentic-workflow/files/coach/347-live/`
    - `live.log`: this host's real swap (5 GB, 8%) in the probe's form; no line at 75; a line at the reading itself; the file 15 minutes old;
    - `selftest-red.log` and `selftest-green.log` may still be running.
- **Platform:** FreeBSD's `sh`; also run on Linux.

**Weigh as findings, beside gaps:**

- **Spec:** each brief item is met, and nothing is built beyond it.
- **Over-build:** code or checks that a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - the probe's temporary file, named with a leading `.`, being skipped;
    - a decimal `swap_percent`, or 100;
    - a future `at`;
    - a host name with spaces or odd characters;
    - a `TEAM_SWAP_WARN` that isn't a number;
    - `status` still ending 0;
    - the cost of one `node` start per host on each `status`.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
