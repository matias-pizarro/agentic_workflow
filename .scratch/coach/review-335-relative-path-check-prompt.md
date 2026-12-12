# Review: a path not given from / is flagged (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/335-relative-path-check` (read only).

**The diff:** `git -C <repo> diff afff457 77d146d`: `tools/team.sh` (`relative_paths`, the `report)` case, four selftest checks and `warns_with`), `tools/extensions/open-questions.ts` (`relativePaths` and its notice), `docs/commands.md` (one table cell), `.scratch/coach/335-live/run.sh` (the live run).

**The brief (Vikunja task 335, `script`):**
- **Why:** seats keep handing the operator repo-relative paths (`.scratch/net-cutover/checklist.md`), against rules.md, Team mechanics, "Pointers and pages", "Full paths": a path is given in full, from `/`. A reminder to every seat held under half an hour.
- **What counts as a path:** a word holding a `/` that ends in a file extension or a `/`, not starting with `/`, `http://` or `https://`. Branch and ref names (`feat/325-x`, `origin/integration`, `refs/tags/v2.39.0`) don't match.
- **`open-questions.ts`:** a reply holding a `❓` question gets a notice in the pane naming each such path.
- **`team.sh report`:** a warning on stderr naming each such path, before the report is queued; the report still goes.
- **Checks:** selftest checks for the report's warning, shown failing first.

**Context:**
- **Live output:** `/shared/agentic-workflow/files/coach/335-live/`: `pi-run.log` (a real pi with this `open-questions.ts`: the notice for a relative path, none for full paths), `selftest-red.log` (the checks on a copy without the warning), `selftest-green.log`.
- **The two matchers** are meant to give the same words for the same text: one in sh/sed/grep/awk (FreeBSD's tools, also run on Linux), one in TypeScript.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - the two matchers disagreeing on some text;
    - false positives an agent writes often (a STATUS line's `pointer=`, a Markdown link to a full path, IP ranges like `10.130.0.0/16`, versions, `w/`, `and/or`, times);
    - false negatives a seat writes often (`path:line`, a path in backticks followed by punctuation, a quoted path);
    - a report text holding shell metacharacters, `-` first, or several lines;
    - the report still queued when the warning prints, and its exit status unchanged.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
