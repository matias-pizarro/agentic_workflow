The board queues a request through the existing `seatActions` and `runTeam` pattern and performs no deletion itself. The saved tmux run shows cancellation, no selection, successful queueing, and a visible send failure. Rules 3 and 13 raise no separate issue with the local send.

- **High · `tools/board.mjs:883–891`** — `git branch -d` can succeed when a branch is merged into its configured upstream but still has commits outside the integration base. Removing a detached worktree can also leave its commits without a branch. Before removal, verify that the current tip is reachable from the integration base or retain it under a ref and ask the operator.
- **Medium · `tools/board.mjs:884,891`** — `clean()` strips control characters but leaves spaces and shell metacharacters. A seat pasting the suggested commands could act on the wrong path or execute shell syntax. Pass paths and branch names as literal arguments and verify the target before acting.
- **Low · `tools/board.mjs:80–84,879–882`** — The header folds `D` into the seat-action paragraph, then the helper repeats the workflow. Give worktree actions their own comment block under rule 17 and delete the duplicate helper comment. Drop the unused `deletionRequest` export under rule 8.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the specified diff, standards, existing action pattern, and six saved live scenarios. Findings include line references, impact, and fixes."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 741242d 47dadc7 -- tools/board.mjs",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "node --check tools/board.mjs",
      "result": "passed",
      "summary": "Syntax valid."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Saved tmux artifacts cover confirmation, cancellation, named and detached requests, no selection, and a send failure."
  ],
  "residualRisks": [
    "Saved artifacts end at queueing and do not verify how a receiving seat handles dirty worktrees or commits outside the integration base."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds a Worktrees D confirmation that queues a deletion request through team.sh send lead.",
  "reviewFindings": [
    "high: tools/board.mjs:883 - suggested removal can leave commits outside the integration base without a retained local ref",
    "medium: tools/board.mjs:891 - suggested commands interpolate arguments without shell quoting",
    "low: tools/board.mjs:879 - duplicated comments and an unused export"
  ],
  "manualNotes": "Reviewed commit range 741242d..47dadc7 in read-only mode. The report is returned here for runtime persistence."
}
```