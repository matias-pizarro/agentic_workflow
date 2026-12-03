## Standards violations

- **Medium · Failed reads.** `tools/board.mjs:384` leaves worktree failures in row text, so `--once` can exit 0. At `:449`, a failed run-directory `stat` silently drops the run. At `:477`, failed tmux enumeration becomes an empty seat map. At `:977`, a failed initial read still draws an empty table beneath the error. Propagate failures through `errors` and suppress tables when no valid rows are available. [.scratch/coach/task-board-views.md](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-views/.scratch/coach/task-board-views.md:22)
- **Low · Rule 17.** `tools/board.mjs:48–71` puts view commands, pane layout, and `--once` usage in one block. The brief at `:5–28` likewise has no section headings separating behavior from verification. Give both visible sections, and update the conflicting two-pane usage at `tools/board.mjs:7–8`. [docs/rules.md](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-views/docs/rules.md:251)

## Judgment calls

- **Medium · Speculative Generality.** `tools/board.mjs:570` adds `if (!commentCache.has(key))`. Closed-task panes can indefinitely miss a later closing comment or mention edit. Delete the cache and read comments on refresh.
- **Low · Rule 8 over-build.** `tools/board.mjs:373` checks `rev-parse --verify --quiet` before the actual revision read, skipping otherwise readable fields when the base is missing. Delete the preflight and report the `rev-list` failure. At `:996`, delete `setInterval(paint, 60000)`, which repaints unchanged age strings. [docs/rules.md](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-views/docs/rules.md:136)
- **Low · Duplicated Code.** `tools/board.mjs:560–563` repeats `for (let page = 1, pages = 1; page <= pages; page++)` and `pages = r.pages` from `:320–323`. Share the pagination loop while keeping each view’s query explicit.

```acceptance-report
{
  "criteriaSatisfied": [{"id":"criterion-1","status":"satisfied","evidence":"Line-cited violations and judgment calls above include impact and fixes."}],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {"command":"git diff --check --merge-base e406533","result":"passed"},
    {"command":"node --check tools/board.mjs","result":"passed"},
    {"command":"sh -n .scratch/coach/board-views-live/run.sh","result":"passed"}
  ],
  "validationOutput": ["Whitespace and syntax checks passed."],
  "residualRisks": ["Live behavior was not rerun."],
  "noStagedFiles": true,
  "diffSummary": "Board views, brief, and live-check script.",
  "reviewFindings": ["Medium: failed reads and stale closing-comment data. Low: layout, redundant checks, and duplicated pagination."],
  "manualNotes": "Reviewed the merge-base diff read-only. This response is the artifact for runtime persistence."
}
```