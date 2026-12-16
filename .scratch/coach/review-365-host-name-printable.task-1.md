## Spec

- **High — `tools/team.sh:292`**. FreeBSD `sh` under `C.UTF-8` accepts a filename containing raw `0x9b`, a terminal CSI control. Reproduced with `bad\2332m`. Validate in a subshell with `LC_ALL=C`, which rejected it.
- **High — `tools/team.sh:2034–2040,2097`**. Local seats’ `@ask` and `@status-line` reach the terminal unfiltered. `open-questions.ts:110–128` publishes the original text. Sanitize these fields and replace `echo` with `printf`.
- **Medium — `tools/team.sh:158,190,2062,2110,2136`**. The filters retain C1 controls. FreeBSD `tr` also aborts on malformed UTF-8, and byte-oriented truncation can split characters. Decode, remove controls using `board.mjs:720`’s approach, and truncate by Unicode code point.

## Standards

- **Low — `tools/team.sh:1429–1434`**. Both checks pass when previews disappear. `status_printable` also accepts command failure. Replace both helpers with one checking success, both cleaned previews and absence of ESC.

The supplied live log confirms ordinary ESC removal and preservation of `sandbox-host-1`. No selftest or pi ran.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Four findings with locations, impact and fixes."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 44185f6 e549466",
      "result": "passed",
      "summary": "Reviewed tools/team.sh."
    },
    {
      "command": "git diff --check 44185f6 e549466",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "FreeBSD sh and tr byte probes",
      "result": "passed",
      "summary": "Confirmed raw CSI acceptance and malformed UTF-8 truncation."
    }
  ],
  "validationOutput": [
    "Accepted filename bytes 62 61 64 9b 32 6d.",
    "FreeBSD tr reported Illegal byte sequence."
  ],
  "residualRisks": [
    "Linux behavior was not executed.",
    "Terminal control injection remains possible."
  ],
  "noStagedFiles": true,
  "diffSummary": "Host validation, message filtering and regression checks.",
  "reviewFindings": [
    "high: tools/team.sh:292 - raw CSI bypass",
    "high: tools/team.sh:2034,2097 - unfiltered seat text",
    "medium: tools/team.sh:158,190 - incomplete control filtering",
    "low: tools/team.sh:1429 - false-positive regression checks"
  ],
  "manualNotes": "Read-only review. Inspected supplied live evidence. No files written, selftest or pi executed."
}
```