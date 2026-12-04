**Task 267 passes the recorded Pi 1.8.0 startup cases.** The installer includes `clipboard-check.ts`, and all five replacement strings match warden’s script. `1-patched.txt` shows no clipboard warning. `2-unpatched.txt` reports 5 of 5 sites missing and gives the requested script and `FAIL` guidance. `3-unpatched-no-display.txt` shows no clipboard warning. The run loaded the extension directly, so installer wiring was verified by inspection.

- **Low · `tools/extensions/clipboard-check.ts:21`** — The five copied strings can drift when warden updates the patch, causing a false warning after a successful repair. Add a parity check where both repos are available and correct the source reference to lines 64–68.
- **Low · `tools/extensions/clipboard-check.ts:49`** — The first chunk mentioning `readClipboardText` wins. A future bundle with an earlier reference-only chunk could warn even when the implementation is patched. Keep selection aligned with warden and identify the implementation in both checks if the marker becomes ambiguous. The recorded bundle has one match.
- **Low · `tools/extensions/clipboard-check.ts:22,34,58`** — Remove the unused named exports and the `async` modifier on the synchronous callback. The header’s grouped comment layout is readable. Reflow the installer comment at `tools/extensions/install.mjs:12` so “It also copies” starts the next paragraph.

Both read-error paths explicitly report `not checked`. The captures do not exercise those paths.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Compared the committed diff with task 267 and warden’s five replacement strings, then inspected the live-run harness and all three captures."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 68dc09f edeb045",
      "result": "passed",
      "summary": "Inspected the startup check and installer entry."
    },
    {
      "command": "Read the patch script, run.sh, and three captures; search bundle chunks for readClipboardText",
      "result": "passed",
      "summary": "All five replacements matched, the recorded bundle had one candidate chunk, and all three captures behaved as expected."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Patched with DISPLAY: quiet. Unpatched with DISPLAY: 5 of 5 missing and repair guidance. Unpatched without DISPLAY: quiet."
  ],
  "residualRisks": [
    "Copied replacement strings can drift.",
    "Chunk selection assumes the first marker match contains the implementation.",
    "Installer execution and failed reads were not exercised in the recorded run."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds a FreeBSD clipboard patch warning at interactive Pi startup and registers it with the installer.",
  "reviewFindings": [
    "Low: clipboard-check.ts:21 — copied strings can drift from warden.",
    "Low: clipboard-check.ts:49 — first marker match may become ambiguous.",
    "Low: clipboard-check.ts:22,34,58 and install.mjs:12 — remove unused exports and async, and reflow installer commentary."
  ],
  "manualNotes": "Read-only review. Installer wiring and error handling were checked statically, and live behavior was assessed from the existing tmux captures."
}
```