# Board views: the code-review pass, its 11 findings

**board-views · code-review round 1 · findings so far 11 · questions so far 11 (CO-Q135 to CO-Q145)**

The review ran on 59eb999, as two GPT reviewers: Standards and Spec. Their reports, verbatim:
- `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-views/.scratch/coach/review-board-views.task-1.md` (Standards)
- `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-views/.scratch/coach/review-board-views.task-2.md` (Spec)

**The threshold** for every impact below is the brief's: each view shows what you track, and a failed read is never shown as an empty table. The impact ratings are mine, not the reviewers'.

## Recommended at a glance

| ID | Finding | Impact | Effort | Recommended |
|---|---|---|---|---|
| CO-Q135 | F1 failed reads that look empty | medium | low | fix |
| CO-Q136 | F2 the grid's rows don't line up | low | very low | fix now |
| CO-Q137 | F3 main checkouts left out | low | very low | fix the brief's wording |
| CO-Q138 | F4 comment attribution | medium | very low | fix now |
| CO-Q139 | F5 the comment cache | low | very low | delete |
| CO-Q140 | F6 the "starting" rows | low | very low | delete |
| CO-Q141 | F7 the PID probe | low | very low | keep (no change) |
| CO-Q142 | F8 the base-ref preflight | low | very low | delete |
| CO-Q143 | F9 the minute repaint | low | very low | keep (no change) |
| CO-Q144 | F10 duplicated paging and layout | low | very low | fix now |
| CO-Q145 | F11 only the first 100 PRs | low | low | backlog |

## F1 · Failed reads that look like empty tables or plain cells

- **Done:** both reviewers read the failure paths.
- **Expected:** every failed read shows in red, in its table's place (the brief).
- **Instead:**
    - a worktree whose git reads fail shows `?` cells and "ask: unreadable", but `--once` still exits 0;
    - a failed `tmux list-panes` leaves every run's seat as `?`, with no error;
    - a pane whose first read fails draws an empty table under the red line;
    - a missing runs folder shows as "0 runs", which is right when no run ever started, and wrong when `PI_SUBAGENTS_TEMP_ROOT` points elsewhere.
- **Impact:** medium. In the last two cases you read "nothing there" when the board couldn't look.
- **Root cause (hypothesised):** errors were collected per source, but not for these partial reads.
- **Solutions, effort and tradeoffs:**
  - (a) Add each to the source's errors (red, and exit 1 for `--once`); draw no table until a read has worked; say "no runs folder yet" in grey for a missing runs folder. Effort: low. Tradeoff: none.
  - (b) Leave it. Effort: none. Tradeoff: the cases above.

## F2 · The grid's rows don't line up

- **Done:** the live run's pane list (`/agents/sessions/freebsd/sandbox/runs/coach-board-views/out2/panes.txt`).
- **Expected:** a 2×2 grid (CO-Q123).
- **Instead:** the left column splits at row 26 (seats over worktrees) and the right at row 33.
- **Impact:** low. It's a look, and nothing is lost.
- **Root cause (hypothesised):** the left split at 60% for the longer worktree list.
- **Solutions, effort and tradeoffs:**
  - (a) Split both columns at 50%. Effort: very low. Tradeoff: the 34 worktrees get 30 rows, so they scroll.
  - (b) Keep the 40/60 split. Effort: none. Tradeoff: not a true 2×2.

## F3 · Main checkouts left out

- **Done:** the Spec reviewer read `.slice(1)`, which skips each repo's main checkout.
- **Expected:** the brief says "every worktree of the repos".
- **Instead:** the main checkouts (src and the agentic_workflow clone, both on `integration`) are left out.
- **Impact:** low. A main checkout can't be removed, so listing it would recommend "delete: merged" for something no one can delete.
- **Root cause (hypothesised):** the brief's wording, not the code.
- **Solutions, effort and tradeoffs:**
  - (a) Fix the brief: "every worktree but the main checkouts", as your lead's tables of 2 Dec counted them. Effort: very low. Tradeoff: none.
  - (b) List them too, with "main checkout" as their rationale. Effort: very low. Tradeoff: two rows that never change.

## F4 · The closing comment and its author

- **Done:** the Spec reviewer read `closingComment()`.
- **Expected:** who closed it, and whether the owner was told (CO-Q122 (a), CO-Q126).
- **Instead:** the last comment within an hour of the closing is taken. A follow-up comment within that hour counts as the closing one, and a closing comment written over an hour away shows "no comment".
- **Impact:** medium. A wrong "@OWNER no" or "no comment" sends the lead after a task that's fine.
- **Root cause (hypothesised):** an arbitrary window.
- **Solutions, effort and tradeoffs:**
  - (a) Take the comment nearest in time to the closing, with no window; show "no comment" only when the task has none. Effort: very low. Tradeoff: on a task closed without a comment, an older comment stands in.
  - (b) Leave it. Effort: none. Tradeoff: the misreadings above.

## F5 · The comment cache

- **Done:** the Standards reviewer flagged the cache keyed by task and closing time.
- **Expected:** a mention added later shows.
- **Instead:** comments are read once per closing and never again.
- **Impact:** low. A comment edited or added later isn't seen until the board restarts.
- **Root cause (hypothesised):** I saved reads that cost little: about 55 reads every 5 minutes.
- **Solutions, effort and tradeoffs:**
  - (a) Delete the cache, reading the comments at each 5-minute read. Effort: very low. Tradeoff: about 11 more requests a minute to Vikunja.
  - (b) Keep it. Effort: none. Tradeoff: stale comments.

## F6 · The "starting" rows

- **Done:** the Spec reviewer flagged rows made up for run folders without a `status.json`.
- **Expected:** runs as pi-subagents records them.
- **Instead:** a folder without a status shows as "starting" for an hour.
- **Impact:** low. Such a folder is a run that never started; the row is noise.
- **Root cause (hypothesised):** over-build.
- **Solutions, effort and tradeoffs:**
  - (a) Delete those rows. Effort: very low. Tradeoff: none.
  - (b) Keep them. Effort: none. Tradeoff: noise.

## F7 · The PID probe

- **Done:** the Spec reviewer asked to delete the check that a running run's process is alive.
- **Expected:** runs as recorded.
- **Instead:** a run whose process is gone shows "running (pid gone)" in red.
- **Impact:** low either way. Without the probe, a run that crashed keeps showing as in flight forever, which is the misreading the brief rules out.
- **Root cause (hypothesised):** the reviewer weighed it as over-build.
- **Solutions, effort and tradeoffs:**
  - (a) Keep it, no change. Effort: none. Tradeoff: one `kill -0` per run in flight.
  - (b) Delete it. Effort: very low. Tradeoff: crashed runs stay "running".

## F8 · The base-ref preflight

- **Done:** the Standards reviewer flagged `rev-parse --verify` before reading each worktree.
- **Expected:** rule 8: no check before a step that reports its own failure.
- **Instead:** a repo without `origin/integration` gets one error line, and none of its rows.
- **Impact:** low.
- **Root cause (hypothesised):** over-build.
- **Solutions, effort and tradeoffs:**
  - (a) Delete the preflight, so each row's "commits ahead" read fails on its own and shows "ask: unreadable: commits ahead". With F1 (a), that also goes red. Effort: very low. Tradeoff: one red line per row instead of one per repo.
  - (b) Keep it. Effort: none. Tradeoff: none known.

## F9 · The minute repaint

- **Done:** the Standards reviewer asked to delete the repaint every minute.
- **Expected:** no work without a change.
- **Instead:** each pane repaints every minute.
- **Impact:** low. The ages ("0h 17m") change every minute, and the PR and closed-task reads come only every 5 minutes, so without the repaint the ages lag by up to 5 minutes.
- **Root cause (hypothesised):** the reviewer missed that ages move.
- **Solutions, effort and tradeoffs:**
  - (a) Keep it, no change. Effort: none. Tradeoff: one repaint a minute.
  - (b) Delete it. Effort: very low. Tradeoff: ages lag.

## F10 · Duplicated paging, and the layout of the header comment and the brief

- **Done:** the Standards reviewer found:
    - two copies of the Vikunja paging loop;
    - the header comment's usage still describing two panes;
    - the new header block and the brief with no visible parts (rule 17).
- **Expected:** one paging helper, and text whose layout shows its parts.
- **Instead:** as above.
- **Impact:** low.
- **Root cause (hypothesised):** written in one pass.
- **Solutions, effort and tradeoffs:**
  - (a) One helper for paging; the usage lines updated; the header block in labelled parts; the brief under `##` sections. Effort: very low. Tradeoff: none.
  - (b) Backlog it. Effort: a backlog entry. Tradeoff: costs more than the fix.

## F11 · Only the first 100 PRs read

- **Done:** the Spec reviewer read the two PR requests.
- **Expected:** every open PR, and every PR merged in 7 days.
- **Instead:** 100 open PRs at most, and merges only among the 100 closed PRs updated last.
- **Impact:** low. Our two repos have no PRs today (read 20:21), and a repo would need over 100 to miss any.
- **Root cause (hypothesised):** no paging.
- **Solutions, effort and tradeoffs:**
  - (a) Backlog it. Effort: a backlog entry. Tradeoff: a busy repo shows an incomplete list.
  - (b) Page through GitHub's `Link` header now. Effort: low. Tradeoff: more code for a case that doesn't occur here.
