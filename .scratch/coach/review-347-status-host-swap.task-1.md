## Spec

- **Medium — `tools/team.sh:270,297`**. Rounding before comparison makes 74.6% trigger the 75% warning and displays 99.6% as full. Compare the original percentage in Node and preserve decimals for display. Add a below-threshold decimal check.
- **Medium — `tools/team.sh:279–280`**. `TEAM_SWAP_WARN=60.5` silently becomes 75, suppressing warnings at 65%. Accept finite decimal thresholds and retain the fallback for invalid input.
- **Low — `tools/team.sh:298`**. Full swap does not guarantee an immediate process kill. Delete the categorical prediction to avoid misleading the operator.

## Standards

- **Low — `tools/team.sh:261–294`**. Starting Node per host adds latency every turn. Process all host files in one Node invocation and delete the shell field-splitting block.
- **Low — `tools/team.sh:1372–1375`**. `host_file` obscures its write operation and `st_host_flag` abbreviates selftest. Rename them `write_host_fixture` and `selftest_host_flag` per `docs/writing.md`.

Three spec findings and two standards findings. The missed decimal override is the most consequential.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed both changed files and identified five findings with impact and fixes."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 7c02da5 7837d76",
      "result": "passed",
      "summary": "Reviewed both files."
    },
    {
      "command": "sh -n (both scripts from 7837d76)",
      "result": "passed",
      "summary": "Shell syntax valid."
    }
  ],
  "validationOutput": [
    "Existing live log passed the 8%, override and stale-reading checks."
  ],
  "residualRisks": [
    "Selftest results incomplete at review time. Node startup cost unmeasured."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds HOST warnings, selftest fixtures and a live verification script.",
  "reviewFindings": [
    "Medium: premature percentage rounding and ignored decimal thresholds.",
    "Low: misleading prediction, repeated Node startup and naming."
  ],
  "manualNotes": "Read-only review. Neither selftest nor pi was run. No files written."
}
```