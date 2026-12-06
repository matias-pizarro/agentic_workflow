## Spec

- **High — `.scratch/coach/300-live/run.sh:13`.** Recursively deletes the caller’s path. Delete the `rm -rf` and allocate a fresh directory with `mktemp -d`.
- **Medium — `tools/extensions/install.mjs:136`.** A JSON array root reports success without saving rules. A string `permissions.deny` becomes individual characters. Validate the settings root, `permissions`, and deny array before merging. Missing settings initialize correctly. Empty, unreadable, and invalid JSON files produce an error.
- **Medium — `tools/extensions/install.mjs:127`.** A dangling settings symlink is replaced. Detect links before resolving and fail explicitly if the target is missing.
- **Medium — `tools/extensions/install.mjs:142`.** The fixed temporary path can expose settings before `chmod` and collide with another installer. Create an exclusive, private temporary file, preserve the existing mode before rename, and serialize concurrent merges.
- **Medium — `.scratch/coach/300-live/run.sh:28`.** The pipeline masks CLI failures, and any missing token passes the denial check. Require successful execution and verify attachment and Read outcomes in structured output.
- **Low — `tools/extensions/claude-read-deny.json:15`.** Delete the two `auth.json` rules already covered by the global rule. Confirm scope for the two Chromium rules at line 10, which block whole profiles beyond the inventory.

## Standards

- **Low — `tools/extensions/install.mjs:125`.** Use `claudeSettingsPath` and `resolvedClaudeSettingsPath` to distinguish the paths.
- **Low — `docs/commands.md:3`.** Give installer effects a short installation section.

The rules cover the supplied inventory, and the README documents the Pi tool boundary. The saved CLI run shows decoy refusals, ordinary-file access, and an idempotent merge. Bridge behavior remains unverified.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed both axes with line-specific findings, inspected saved CLI output and settings, and reproduced two malformed merge cases in memory."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {"command": "git diff --check 8ef7d30 b432d82", "result": "passed", "summary": "No whitespace errors."},
    {"command": "sh -n .scratch/coach/300-live/run.sh", "result": "passed", "summary": "Shell syntax valid."},
    {"command": "node --check tools/extensions/install.mjs", "result": "passed", "summary": "JavaScript syntax valid."},
    {"command": "git diff --cached --name-only", "result": "passed", "summary": "No staged files."}
  ],
  "validationOutput": [
    "In-memory merge reproduced serialization to [] and character splitting of a string deny.",
    "Saved settings show 18 new rules and preserve the original theme, allow rule, and deny rule."
  ],
  "residualRisks": [
    "The saved run used Claude Code 2.1.332 CLI. The bridge path and unexercised inventory rules were reviewed statically.",
    "The live harness can accept a failed CLI invocation as a refusal."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed the installer, deny list, documentation, and live harness at b432d82 against 8ef7d30.",
  "reviewFindings": [
    "High: run.sh:13 deletes the caller-supplied path.",
    "Medium: install.mjs:136 accepts malformed settings shapes.",
    "Medium: install.mjs:127 replaces dangling settings symlinks.",
    "Medium: install.mjs:142 uses a shared temporary path with delayed mode preservation.",
    "Medium: run.sh:28 masks CLI failures.",
    "Low: claude-read-deny.json:10 and :15 add broad or redundant rules.",
    "Low: install.mjs:125 and docs/commands.md:3 have naming and layout issues."
  ],
  "manualNotes": "Read-only review. Inspected the archived live run and before/after settings. The live harness was not rerun."
}
```