# Review: `team.sh waiting` in TypeScript on Node (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/402-waiting-ts` (read only).

**The diff:** `git -C <repo> diff ddc5e56 5b7e007`

**The brief:** `.scratch/coach/brief-402.md` in the repo. In short: the first step of a pilot porting `team.sh` to TypeScript, one subcommand at a time. `waiting` must keep the same arguments, output and exit codes. Node 24.22 runs the `.ts` file as written, with no npm dependency and no build step. The undo is reverting the commit.

**Evidence already run:** `/shared/agentic-workflow/files/coach/402-live/`

- the selftest: 241 ok, 0 FAIL before and after, and 12 FAIL with an empty stub;
- the live output before and after, byte-identical;
- `compare-odd-inputs.log`: old and new on 10 odd inputs.

**Weigh as findings, beside gaps:**

- **Spec:** same output, exit codes and arguments as the sh version; nothing built beyond `waiting`.
- **Over-build:** a sh quirk reproduced that no caller depends on, or code a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - raw bytes against UTF-8, control characters, CRLF;
    - the symlinked `tools/` path (`wiki/tools/team.sh` calls it through a symlink);
    - a missing or unreadable file, read as yes, no or failed, never failed read as absent;
    - a reader closing the pipe early (`team.sh waiting | head`): the worker reports Node prints a stack trace where sh stopped quietly;
    - Node missing or too old on the host.
- **The pilot's measure:** which of the sh version's fix classes (text, pipes, process plumbing) this code no longer has, and which it brought along.
- **Impact:** rate each finding high, medium or low, by what goes wrong for a seat or for the operator reading `waiting`'s table.
- **Layout and names:** `docs/writing.md`, "Names in code"; TypeScript that Node's type stripping accepts.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
