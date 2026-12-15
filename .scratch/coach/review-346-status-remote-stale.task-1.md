- **Medium — `tools/team.sh:1911,1279`.** `waiting` silently omits seats with missing files, and the selftest requires that omission. The brief asks both commands to mark missing files. Add a row and reverse the assertion.
- **Medium — `tools/team.sh:168–199,1906`.** The regex accepts malformed JSON containing a recognizable state and timestamp. Escaped quotes stay encoded, and `echo` can interpret backslashes in `ask`. Use a JSON parser and `printf`. Keep decoded unit separators out of the row protocol and preserve pipe escaping.
- **Medium — `tools/team.sh:203`.** An unreadable `tools/remote` produces a shell error whose exit status the caller’s pipeline masks. Report explicitly that remote coverage is unavailable. The loop handles a missing final newline. Strip CR from CRLF locations.
- **Low — `tools/team.sh:163–165,199`.** Config precedence differs from the board for duplicate keys, leading spaces in values, and an explicitly empty environment variable. Match the board’s lookup. Both readers treat future timestamps as current, so clock skew can delay stale alerts.
- **Low — `tools/team.sh:175–187`.** The extra server-wide tmux query can hide a remote seat when a different local session has a same-name window. Pass the caller’s window snapshot, as the board uses its current session. Linux also attempts BSD `date` for every parsed seat. Select the date implementation once.
- **Low — `tools/team.sh:180,1900,1954`.** Rename `us` to `separator`, delete “a stale one loudly,” and remove the unsupported claim that a missing file was never written.

`waiting` retains exit 1 on its initial tmux failure.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the specified commit diff and reported line-specific findings, operator impact, fixes, and residual risks."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --no-ext-diff 1109117 4606c81",
      "result": "passed",
      "summary": "Inspected all three changed files."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    },
    {
      "command": "selftest and live pi run",
      "result": "not-run",
      "summary": "Read the existing logs only."
    }
  ],
  "validationOutput": [
    "Existing red log records eight failures. Green log records a pass. The live log for 4606c81 shows both commands reporting current and then STALE 11m."
  ],
  "residualRisks": [
    "FreeBSD behavior, clock skew, and unreadable roster behavior were assessed by inspection without a fresh runtime check."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds remote status-file rows to status and waiting, with selftest coverage, README documentation, and a live-check script.",
  "reviewFindings": [
    "medium: tools/team.sh:1911 - waiting omits missing files",
    "medium: tools/team.sh:168 - malformed JSON can pass as current",
    "medium: tools/team.sh:203 - unreadable roster failure is masked",
    "low: tools/team.sh:163 - config precedence differs from the board",
    "low: tools/team.sh:199 - future timestamps delay stale alerts",
    "low: tools/team.sh:181 - server-wide rescan can suppress remote rows",
    "low: tools/team.sh:180 - naming and comments need cleanup"
  ],
  "manualNotes": "One read-only pass against 1109117..4606c81. Findings are returned here for persistence to the authoritative path. No files were written."
}
```