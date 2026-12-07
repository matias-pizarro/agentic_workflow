# Review: doctor's `fresh` kind (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/310-doctor-fresh` (read only).

**The diff:** `git -C <repo> diff 6d5b3ae 7419814`: `tools/team.sh`, the `fresh` kind in `doctor()`, its header comment, and `st_doctor_fresh` with `days_ago` in the selftest.

**The brief (Vikunja task 310, `script`):**
- `fresh <glob> <days>`: an 8-day missed-lint check, target `<root>/wiki/sources/lint-*.md 8` (the user, CS-Q284).
- **Age (CO-Q221 (a)):** from the newest `YYYY-MM-DD` in the matching files' names, not modification times, which a git clone, pull or checkout rewrites. A match with no date in its name fails, saying so; no match fails.
- Selftest checks, shown failing first.

**Context:**
- POSIX sh, run on FreeBSD 15.1 and expected to run on Linux (`date -j -f` or `date -d`).
- **Live outputs,** `/shared/agentic-workflow/files/coach/310-live/`: `selftest-checks-on-old-doctor.txt` (5 FAIL, "unknown kind 'fresh'"), `selftest-fixed.txt` (passed), `doctor-live.txt` (real lint files: held on the wiki's current names; failed on a clone 735 commits behind, newest 14 days old).

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:** the glob with spaces or no match; `set -f` around the line's split; `\>` in `test`; a date that doesn't parse (e.g. 2026-13-40); a name holding two dates; the day boundary and time zones; the age at exactly the limit; `break` inside an `||` list.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
