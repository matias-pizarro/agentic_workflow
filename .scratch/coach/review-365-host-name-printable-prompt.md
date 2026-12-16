# Review: no escape codes from /shared into the lead's terminal (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/365-host-name-printable` (read only).

**The diff:** `git -C <repo> diff 44185f6 e549466`: `tools/team.sh`:

- `host_flag`'s name check;
- `printable`, used by `status`'s `FAILED` and `QUEUED` lines and by `queue`;
- `st_status_printable` and the new checks in `st_host_flag`.

**The brief (Vikunja task 365, `script`, coach's own choice):**

- **Heimdall's point (15 Dec 22:06 UTC):** `host_flag` printed a host's name as its file name in `/shared/agentic-workflow/team/hosts/`, which any seat on the shared volume can write. A name holding terminal escape codes reached the lead's terminal.
- **The fix:**
    - print a name only when it is lowercase letters, digits and `-`;
    - otherwise one line without the name.
- **The sweep:** the other places `team.sh status` prints text that may come from another host.
    - **Found:** a message's first line in `QUEUED` and `FAILED`, and in `queue`. A message can come from a seat on another host, through the Zulip bridge.
    - **The fix:** control characters dropped there.

**Context:** live output in `/shared/agentic-workflow/files/coach/365-live/`:

- `live.log`: v2.43.0's `status` and `queue` print escape bytes, and `e549466`'s none;
- `selftest-red.log` and `selftest-green.log` may still be running.

**Weigh as findings, beside gaps:**

- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code that a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - other prints in `team.sh` of text from `/shared`, from the Zulip bridge, or from another seat that the sweep missed: `status`'s window lines, `waiting`'s rows, `refresh`'s reports, the `VIA BRIDGE` lines, the board's views if you see them;
    - `tr`'s ranges on FreeBSD and Linux;
    - multibyte UTF-8 kept intact;
    - a host name a real host has (`sandbox-host-1`) still printed.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
