# Review: doctor's `grown` kind (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/345-doctor-log-growth` (read only).

**The diff:** `git -C <repo> diff c621964 552a9ab`:

- `tools/team.sh`:
    - `newest_dated`, taken out of the `fresh` kind and shared;
    - `log_growth`;
    - the `grown` case in `doctor` and its header line;
    - `st_doctor_grown` with `wiki_commit` and `add_lines`;
- `.scratch/coach/345-live/run.sh`.

**The brief (Vikunja task 345, `script`):**

- **Why:** the lead runs a wiki lint by hand when its log has grown by about 150 lines since the last lint (CS-Q284). That trigger fired on 12 Dec, and no lint ran: the log grew 374 lines between two lints.
- **The kind:** `grown <lint glob> <lines> <log glob>...`.
    - **The last lint:** the newest `YYYY-MM-DD` in the lint files' names, as `fresh` reads it.
    - **The growth:** each log file's line count now, less its count in the git commit that added that lint file. A file absent then counts from 0.
    - **Fails** at the limit or over, naming the lint file and the growth. A read that fails is a failure.
- **The log files:** `decision-team-shape.md` plus a monthly page `log-YYYY-MM.md` from 15 Dec.
- **The expect line** (wiki `tools/expect`, the lead's):

    ```
    grown <wiki>/sources/lint-*.md 150 <wiki>/decision-team-shape.md <wiki>/log-*.md | <fix>
    ```

- **Checks:** selftest checks, shown failing first.
- **Model:** the `fresh` kind (task 310), in the same file.

**Context:**

- **Live output:** `/shared/agentic-workflow/files/coach/345-live/`
    - `live.log`: the real wiki held (17 lines since the 14 Dec lint); a throwaway clone held at 149 lines and failed at 150, one of them on a new untracked monthly page; a new lint committed made it hold again.
    - `selftest-red.log`: the checks with the `grown` case removed.
    - `selftest-green.log`: the checks on `552a9ab`.
- **Platform:** FreeBSD's `sh`, `wc`, `git`; also run on Linux.

**Weigh as findings, beside gaps:**

- **Spec:** each brief item is met, and nothing is built beyond it.
- **Over-build:** code or checks that a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - `fresh` behaving exactly as before the refactor;
    - log globs, with `set -f` and the doctor loop's `set --`;
    - a lint file committed, then renamed or re-added;
    - a log file shrinking, or rewritten;
    - paths with spaces, which doctor's lines don't allow;
    - a git read failing quietly (`cat-file` in a pipe);
    - `wc -l`'s leading spaces in arithmetic.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
