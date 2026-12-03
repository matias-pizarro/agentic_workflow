No standards findings. The local `fixedW()` helper in `tools/board.mjs:635` keeps width budgeting and rendering in agreement using the board’s existing `width()` and `fit()` helpers. There is nothing to delete under rule 8. The three-line comment at `tools/board.mjs:631` follows the adjacent function-comment pattern and states why the extra column is reserved.

The supplied 135-column tmux captures show full titles and sort marks for all nine affected columns named in the brief, despite the brief counting eight. At narrower widths, a long flexible heading can still truncate, and the added fixed width leaves less room for flexible cells.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the diff against rules 8 and 17, docs/writing.md, and neighboring board code. Compared the supplied before and after captures and recorded the narrow-width risk."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 741242d HEAD -- tools/board.mjs",
      "result": "passed",
      "summary": "Reviewed the fixed-column width calculation and comment."
    },
    {
      "command": "git diff --check 741242d HEAD -- tools/board.mjs",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "git --no-optional-locks status --porcelain",
      "result": "passed",
      "summary": "No staged or unstaged changes reported."
    }
  ],
  "validationOutput": [
    "Supplied 135-column tmux captures show complete sorted titles and marks for all nine listed headers."
  ],
  "residualRisks": [
    "Narrow-terminal behavior was assessed from the code. Long flexible headings can still truncate, and the wider fixed columns reduce space for flexible cells."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reserves one sort-mark cell in each fixed heading and uses that width for both budgeting and rendering.",
  "reviewFindings": [],
  "manualNotes": "Read-only standards review. The live captures were inspected without rerunning tmux. The brief says eight affected columns and lists nine."
}
```