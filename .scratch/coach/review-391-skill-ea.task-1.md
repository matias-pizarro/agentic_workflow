## Standards

No findings. The changes follow `docs/writing.md` and introduce no unnecessary work.

## Spec

No findings. Commit `2a0a1c5` and the held diagram patch cover every skill installation and loading reference. `tools/team.sh:893` preserves all six `%s` placeholders, quoting, arguments and the role phrase checked at line 1673.

**Residual risk:** The diagram still names the obsolete skill until the held patch is committed.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Zero standards or spec findings across the commit and held patch."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 31a6f1c 2a0a1c5",
      "result": "passed",
      "summary": "Three targeted substitutions."
    },
    {
      "command": "git apply --check /shared/agentic-workflow/files/coach/391-live/diagram.patch",
      "result": "passed",
      "summary": "Both diagram changes apply cleanly."
    },
    {
      "command": "bash -n tools/team.sh",
      "result": "passed",
      "summary": "Valid shell syntax."
    }
  ],
  "validationOutput": [
    "Six placeholders before and after.",
    "Updated SVG parses as XML."
  ],
  "residualRisks": [
    "The diagram patch awaits visual approval and commit."
  ],
  "noStagedFiles": true,
  "diffSummary": "Read-only review of five files.",
  "reviewFindings": [
    "No blockers or other findings."
  ],
  "manualNotes": "Repository-wide search confirmed remaining role references are intentional. No live installation or full selftest was run."
}
```