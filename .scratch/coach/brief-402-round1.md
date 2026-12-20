Ceremony: script (the user, "CS-Q372: Yes", 20 Dec 2026 17:18)

# Brief: task 402, review round 1's four fixes

**Goal:** fix the four findings of `tools/team-waiting.ts`'s review, as the user answered them (CO-Q337 to CO-Q340, (a) each, the user, "Yes", coach pane, 20 Dec 2026 17:08 UTC).

## Rules

- **Read whole, first:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/agentic_workflow/docs/rules.md`, and `docs/writing.md` beside it.
- **Skills:**
    - `~/.agents/skills/implement/SKILL.md`, stopping before its `code-review`;
    - `~/.agents/skills/tdd/SKILL.md`.
- **The findings:** `/shared/agentic-workflow/files/coach/402-review-findings.md`
- **The reviewer's text:** `.scratch/coach/review-402-waiting-ts.task-1.md`
- **The first brief:** `.scratch/coach/brief-402.md`

## Where

- **Worktree, yours alone:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/402-waiting-ts`
- **Branch:** `feat/402-waiting-ts`, at `5b7e007`.

## The fixes

1. **CO-Q337:** read each remote seat's status inside its own `try`. A failure of any kind, `String()` of a hostile value included, marks only that seat unreadable, as the sh version did.
2. **CO-Q338:** delete `existsSync` and `isReadableFile`. Read once, and tell `ENOENT` (absent, as today) from any other error.
    - **Another error** becomes a row naming the file and the error, never silence.
    - **This covers** `tools/remote`, the status folder and `board.conf`.
3. **CO-Q339:** delete the second `list-windows` call. Pass the local window names from the main loop's one read into `remoteRows`.
4. **CO-Q340:** catch `EPIPE` on the output, and exit quietly.
5. **Sweep the class (rule 6):** find any other test-then-read, or any other unguarded conversion of a value read from a file, and fix it the same way. Name each in the report.

## Checks

- **The selftest, unchanged:** `sh tools/team.sh selftest`, 0 FAIL. Run it in the background, logging to `/shared/agentic-workflow/files/coach/402-live/selftest-round1.log`. Don't change a check. If one would need changing, stop and report it: rule 14.
- **The live run:** `team.sh waiting` on the team's real files, through the symlinked `tools/` as before. Save it as `/shared/agentic-workflow/files/coach/402-live/live-after-round1.txt`, and compare it with `live-before-ddc5e56.txt`: identical.
- **Each finding reproduced, before and after:** a hostile status file, an unreadable `tools/remote` or `board.conf` (mode 000 on a copy), and `team.sh waiting | head -1`. Use throwaway copies of the files, never the team's real ones. Save to `/shared/agentic-workflow/files/coach/402-live/round1-cases.log`

## Commit

- **Commit** on `feat/402-waiting-ts` only the files you changed. Subject: `fix(team): task 402's review round 1: … (CO-Q337 to CO-Q340 (a), the user, "Yes", coach pane, 20 Dec 17:08 UTC)`.
- **Don't push.**

## Report

Under 250 words:

- the commit hash;
- the selftest counts and log;
- whether the live run is identical;
- each case before and after;
- the sweep's hits.
