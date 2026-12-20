Ceremony: script (the user, "CS-Q372: Yes", 20 Dec 2026 17:18)

# Brief: task 402, `team.sh waiting` in TypeScript on Node, behind the same CLI

**Goal:** the first step of the `team.sh`-to-TypeScript pilot. Port the one subcommand `team.sh waiting` to a TypeScript file run by Node, so `team.sh waiting` hands off to it, with the same arguments, output and exit codes as today.

## Rules

- **Read whole, first:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/agentic_workflow/docs/rules.md` and `docs/writing.md` beside it, "Names in code" above all.
- **Why the pilot:** task 395's findings, option (b): `/shared/agentic-workflow/files/architect-views/shell-port-evaluation.md`
- **Skill:** `~/.agents/skills/tdd/SKILL.md` for the red-green loop on the selftest.

## Where

- **Worktree, yours alone:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/402-waiting-ts`, branch `feat/402-waiting-ts`, off `integration` `ddc5e56`.
- **The code today:** `tools/team.sh`, the `waiting)` case at about line 2099, and every helper it calls. It already calls `node` inline in three places (lines about 160 to 290): read how they find and run Node.
- **The selftest:** `sh tools/team.sh selftest`. It runs about 241 checks on a private tmux server in 2 to 4 minutes. Run it in the background with its output to a log under `/shared/agentic-workflow/files/coach/402-live/`, and read the log.

## What to build

1. **Before any change:** run the selftest on `ddc5e56` and keep its log as the baseline. Note which checks cover `waiting`.
2. **`tools/team-waiting.ts`,** or a name that fits the folder: the `waiting` subcommand, reading the same files and environment `waiting` reads today.
    - **Node 24.22** runs it as written, with no flag and no build step. Use only Node's standard library: no npm dependency, no `tsc`.
    - **Types:** use only the TypeScript that Node's type stripping accepts: no `enum`, no `namespace`, no parameter properties.
    - **Output:** byte for byte the same as the sh version, for every case the selftest checks.
3. **`team.sh waiting`** runs `node <dir>/team-waiting.ts "$@"` and exits with its status. The sh code it replaces is deleted, not kept beside it. The undo is reverting the commit.
4. **The selftest, unchanged,** passes in full on the new code: 0 FAIL. Don't change a check. If one seems to need changing, stop and report it, naming the check: rule 14 makes that the user's decision.
5. **A live run:** `team.sh waiting` against this team's real status files, before (on `ddc5e56`) and after. Save both outputs under `/shared/agentic-workflow/files/coach/402-live/`; they must be identical.

## Commit

- **Commit** on `feat/402-waiting-ts` only the files you changed, with a subject like `feat(team): waiting in TypeScript on Node, behind the same CLI (task 402; CS-Q372, the user, 20 Dec 17:18)`.
- **Don't push.** Coach pushes after reading the result.

## Report

Under 300 words, back to coach:

- the commit hash;
- the selftest counts, baseline and after, with both log paths;
- the live run's two output paths, and whether they are identical;
- lines removed from `team.sh` and lines added in the `.ts` file;
- anything that surprised you, such as a sh behaviour you had to reproduce on purpose, for the pilot's measure.
