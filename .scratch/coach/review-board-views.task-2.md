- **High · Failed reads.** “Every failed read shows in red, in its table’s place, and never as an empty table.” `tools/board.mjs:375–395, 432–450, 475–477, 973–978, 1031–1034` turns per-worktree Git failures into `?` cells, treats a missing runs directory as empty, and suppresses failed run-directory stats and tmux seat lookups. Report these as read errors and replace the affected table with the error when no valid rows exist.
- **Medium · Missing layout and print coverage.** “Window 0 as a 2×2 grid” and “each view also prints once as a Markdown table.” `tools/board.mjs:1010–1023, 1124–1129` creates six panes with mismatched row boundaries, confirmed by `out2/panes.txt`. Printing tasks omits runs, and PRs and closed tasks require separate commands. Render and print the paired tables together in their respective views.
- **Medium · Missing main worktrees.** “For every worktree of the repos `BOARD_REPOS` names.” `tools/board.mjs:377` drops the first checkout from every repo. Remove `.slice(1)`.
- **Medium · Incomplete PR results.** “Open PRs and those merged in the last 7 days.” `tools/board.mjs:518–521` reads only the first 100 open and closed PRs. Paginate both reads and apply the cutoff using `merged_at`.
- **Medium · Incorrect comment attribution.** “With who commented last and whether the closing comment @mentions someone.” `tools/board.mjs:541–543, 569–581` derives both fields from the final returned comment within an arbitrary ±1-hour window. A later follow-up can be reported as the closing comment, and a task with older comments can show “no comment.” Select the latest commenter by timestamp and identify the closing comment separately.
- **Low · Over-build.** “Each seat’s pi-subagents runs not yet ended.” `tools/board.mjs:415–423, 445–453, 460–466` adds PID probes and fabricates “starting” rows for up to an hour without status records. Delete both heuristics and use recorded run state.

```acceptance-report
{
  "criteriaSatisfied": [{"id":"criterion-1","status":"satisfied","evidence":"Six spec-linked findings with source lines, impact, and fixes."}],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [{"command":"git diff --merge-base e406533 --check","result":"passed","summary":"No whitespace errors."}],
  "validationOutput": ["Reviewed the merge-base diff and existing tmux pane capture."],
  "residualRisks": ["Live service checks were not rerun."],
  "noStagedFiles": true,
  "diffSummary": "Board views, Markdown output, and a live-check script.",
  "reviewFindings": ["High: tools/board.mjs:432 suppresses read failures."],
  "manualNotes": "Read-only review. Findings are supplied here for runtime persistence."
}
```