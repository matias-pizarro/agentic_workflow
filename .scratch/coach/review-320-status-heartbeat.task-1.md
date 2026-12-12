The recorded Pi run confirms the core brief: two refreshes about five minutes apart, a stale row after Pi stopped, and immediate recovery with the previous fields before another turn. Reload and mount failures were reviewed by inspection.

- **Medium** `open-questions.ts:164,490` — Renaming a window sends its cached fields to the new filename, where they can overwrite another seat’s record. Same-name writers on different hosts also overwrite each other. Bind the heartbeat to a stable, unique seat identity. If renames are supported, reload the destination’s fields before publishing.
- **Medium** `open-questions.ts:487–490` — Startup and periodic writes discard errors. A failed mount can make a live seat appear stale without explaining why. Report the first failure and subsequent recovery.
- **Low** `open-questions.ts:479–494` — Pi shuts down the old timer before reload starts its replacement. An unresolved pane name at startup or reload leaves zero timers, even if a later turn writes successfully. Arm the retry independently of the initial lookup. `new`, `resume`, and `fork` can also republish cached fields and restart the clock. Keep one schedule per extension lifetime.
- **Low** `open-questions.ts:52,492` — `unref()` permits exit. A crash or blocked event loop stops refreshes, while a stuck turn with a responsive event loop can remain current. Describe freshness as evidence of recent writes.
- **Low** `open-questions.ts:143–148,482` — Delete the redundant existence check and per-field coercions. Read once and preserve valid stored fields. Rename `s` to `status` and script `fails` to `failure_count` (`run.sh:20`).

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the requested diff, recorded live run and Pi lifecycle code. Findings include impacts and fixes."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {"command": "git diff --check e9e6080 HEAD", "result": "passed", "summary": "No whitespace errors"},
    {"command": "sh -n .scratch/coach/320-live/run.sh", "result": "passed", "summary": "Script syntax valid"}
  ],
  "validationOutput": ["Prior live run passed idle, stop and restart checks."],
  "residualRisks": ["The live run used a local folder and did not exercise rclone, reload, pane renames or concurrent writers."],
  "noStagedFiles": true,
  "diffSummary": "Reviewed heartbeat, README and live-run script. No edits made.",
  "reviewFindings": ["Medium: seat identity collisions and silent write failures.", "Low: timer recovery, freshness wording and unnecessary parsing."],
  "manualNotes": "Read-only review. Live run log inspected."
}
```