Reviewed `e9e6080..2c3975f`. The supplied live capture shows timestamped stacks for both crash types, and the panes exited. Four edge cases remain.

| Impact | Location | Finding and fix |
|---|---|---|
| Medium | `tools/board.mjs:1244–1249` | A throwing `stack` getter or string conversion can abort the handler before it records the crash. Forced exit can also truncate buffered stderr. Guard formatting with a fixed fallback and write stderr synchronously. |
| Medium | `tools/board.mjs:1241–1248,1278,1301` | An empty `TEAM_SPOOL` disagrees with `team.sh`’s fallback, and pane launches omit the caller’s override. A missing or unwritable spool silently loses the record. Forward the override, match shell fallback semantics, and report append failures on stderr. |
| Low | `tools/board.mjs:851–866,1245` | stderr is printed while the alternate screen is active, so the diagnostic can disappear with that screen. Restore terminal state before printing, without invoking sibling-pane cleanup. |
| Low | `tools/board.mjs:1241,1257–1262,1314` | The default seats pane logs as `both`. Map its label to `seats` and delete the eager tmux lookup by resolving the spool on failure. Rename `teamSh` to `teamScript`. |

Registration before `loadConf()` covers startup failures once installed. `--once` and `open` gain fatal diagnostics while their normal paths remain unchanged. Split panes register independently.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the specified commit range against the brief, live capture, spool rules, and CLI dispatch. Reported four findings with impact and fixes."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff e9e6080 2c3975f -- tools/board.mjs",
      "result": "passed",
      "summary": "Inspected the requested patch at HEAD 2c3975f."
    },
    {
      "command": "node --check tools/board.mjs",
      "result": "passed",
      "summary": "Syntax check passed."
    },
    {
      "command": "git diff --check e9e6080 2c3975f",
      "result": "passed",
      "summary": "Diff whitespace check passed."
    }
  ],
  "validationOutput": [
    "Supplied live capture shows a worktrees rejection and a seats exception logged with timestamps and stacks. The installed board produced no crash log in the supplied comparison."
  ],
  "residualRisks": [
    "Formatting failures or buffered stderr can lose diagnostics.",
    "Custom or unavailable spool paths can lose the persistent record.",
    "Alternate-screen output may disappear, and the primary seats pane is mislabeled in both mode."
  ],
  "noStagedFiles": true,
  "diffSummary": "The reviewed commit adds fatal exception and rejection handlers to the board CLI.",
  "reviewFindings": [
    "medium: tools/board.mjs:1244 - formatting or buffered stderr can lose the crash diagnostic",
    "medium: tools/board.mjs:1242 - spool resolution and launch propagation can lose the persistent record",
    "low: tools/board.mjs:851 - fatal output can disappear with the alternate screen",
    "low: tools/board.mjs:1257 - both mode mislabels the seats pane, and eager spool lookup is unnecessary"
  ],
  "manualNotes": "Reviewed in read-only mode. Live fault evidence came from the supplied capture. Edge cases were evaluated by inspection."
}
```