## Standards findings

- **Medium — Patch drift.** All five markers match warden’s `ea7af766` expressions, but the extension has no parity check. If warden revises a replacement, a correctly patched Pi can still warn. Compare the markers with the bundle replacements during release verification. Correct the source reference to lines 64–68. [clipboard-check.ts:21](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/267-clipboard-patch-warning/tools/extensions/clipboard-check.ts:21)
- **Low — Unused export under rule 8.** No repository caller imports `SITES`. Delete `export` so the marker list stays private. [clipboard-check.ts:22](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/267-clipboard-patch-warning/tools/extensions/clipboard-check.ts:22)
- **Low — Installer comment layout under rule 17.** The new entry extends a running inventory and strands “It also copies” at the end of a long line. Put the installed groups in short labeled bullets, as neighboring extension headers do. [install.mjs:5](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/267-clipboard-patch-warning/tools/extensions/install.mjs:5)

The saved Pi 1.8.0 captures show a warning only for the unpatched run with `DISPLAY` set. Both filesystem catch paths report “not checked.” Those paths were verified by inspection. The diff adds no host access or writes to the startup check under rule 3.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Three line-referenced findings with impact and fixes, plus saved-run evidence and residual risks."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 68dc09f edeb045",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "git diff --cached --quiet",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Warden's pinned script and the extension agree on all five replacements.",
    "Saved captures show 5 of 5 missing with DISPLAY and silence in both controls."
  ],
  "residualRisks": [
    "Future warden replacements can drift from the extension markers.",
    "Filesystem failure handling was inspected without a live failure run."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed the startup clipboard check and its installer registration.",
  "reviewFindings": [
    "medium: tools/extensions/clipboard-check.ts:21 - copied markers lack a parity check",
    "low: tools/extensions/clipboard-check.ts:22 - unused export",
    "low: tools/extensions/install.mjs:5 - flattening of the installer comment inventory"
  ],
  "manualNotes": "Reviewed the pinned diff, documented standards, neighboring extensions, warden's script, and saved live captures. Returned the artifact inline for runtime persistence in read-only mode."
}
```