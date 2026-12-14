Reviewed `c621964` → `552a9ab` in one read-only pass.

- **High** — `tools/team.sh:862` can report success when the current log cannot be opened. The empty `wc` result becomes a negative contribution. Capture and check the count before using it in arithmetic.
- **Medium** — `tools/team.sh:861` masks a failed `git cat-file` behind a successful `wc`. A missing or unreadable historical blob can count as zero and trigger a false lint alert. Check the blob read independently.
- **Medium** — `tools/team.sh:958` can use a stale baseline when a committed lint was deleted and recreated untracked. The history query still finds its old addition. Require the path to exist in `HEAD` and define whether a rename resets the baseline.
- **Medium** — `tools/team.sh:852` counts a file twice when two log globs match it. Count each matched path once.
- **Low** — `.scratch/coach/345-live/run.sh:35` overwrites December’s page if it already exists, and line 36 accepts any failure. Use an unused monthly filename and assert the exact 150-line diagnostic.

The live log confirms 149 holds, 150 fails, and a new lint resets the count. The red log was still running, and the green log was absent when read.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed both changed files, reported five findings with impact and fixes, and recorded incomplete selftest evidence."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check c621964 552a9ab",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "sh arithmetic probes",
      "result": "passed",
      "summary": "Confirmed an unreadable input produced growth of -150 and a space-padded count was accepted."
    }
  ],
  "validationOutput": [
    "Live log ended with exit=0 and recorded the expected threshold and reset behavior."
  ],
  "residualRisks": [
    "Red and green selftest outcomes remained unverified at review time."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds doctor log-growth checking, shares date selection with fresh, and adds selftests and a live runner.",
  "reviewFindings": [
    "high: tools/team.sh:862 unchecked current log read",
    "medium: tools/team.sh:861 masked historical blob read failure",
    "medium: tools/team.sh:958 stale baseline for a deleted and untracked replacement lint",
    "medium: tools/team.sh:852 overlapping globs double-count logs",
    "low: .scratch/coach/345-live/run.sh:35 fragile threshold fixture and assertion"
  ],
  "manualNotes": "Reviewed the named revisions and available logs. Signed count differences match the brief for shrinking or rewritten logs. No files were written."
}
```