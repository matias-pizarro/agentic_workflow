**Spec review passed.** No operator-impact findings or over-build. `table()` uses the same fixed-column width for layout, headers, and body cells, reserving one terminal column for the sort mark. [tools/board.mjs](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/245-board-sort-mark/tools/board.mjs:635)

The 135-column tmux captures confirm all nine listed cases. The task says eight, but its list contains nine. For example, `Stat…` became `State▲` and `BLOCKED B…` became `BLOCKED BY▼`. All 34 after headers contain exactly one sort mark and no ellipsis.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the fixed-column width calculation and verified all nine listed cases against the before and after captures."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 741242d HEAD -- tools/board.mjs",
      "result": "passed",
      "summary": "Confirmed one shared minimum width for fixed-column layout and rendering."
    },
    {
      "command": "python3 capture comparison",
      "result": "failed",
      "summary": "Python was unavailable. The comparison was rerun in Node."
    },
    {
      "command": "node --input-type=module (capture assertions)",
      "result": "passed",
      "summary": "Verified nine before and after pairs and checked all 34 after headers."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Seats 1/1, Worktrees 4/4, Tasks 2/2, Closed 2/2."
  ],
  "residualRisks": [
    "The live captures cover 135 columns and one captured sort direction per listed case."
  ],
  "noStagedFiles": true,
  "diffSummary": "Fixed columns use the greater of their configured width and title width plus one.",
  "reviewFindings": [
    "No blockers or operator-impact findings."
  ],
  "manualNotes": "The task calls out eight columns and enumerates nine. Reviewed all nine using the existing live captures. No files were written."
}
```