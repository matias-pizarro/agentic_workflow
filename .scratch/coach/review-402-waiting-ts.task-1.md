## Spec

- **High — `tools/team-waiting.ts:155–162`.** A status containing `"ask":{"toString":null}` throws during conversion, losing the entire table. Reproduced on Node 24.22.3. The shell marked only that seat unreadable. Catch conversion failures per seat.
- **High — `tools/team-waiting.ts:115–117,142,172–176`.** Failed lookups can hide remote seats or report missing status files. A roster read failure after the precheck can abort the table. Delete `existsSync` and `isReadableFile`. Catch actual reads, distinguish `ENOENT`, and surface other failures.
- **Low — `tools/team-waiting.ts:237`.** A closed pipe produces a stack trace and exit 1. The shell stopped quietly with 141. Handle `EPIPE` accordingly.

## Standards

- **Medium — `tools/team-waiting.ts:174–175,210–215`.** A second `list-windows` can fail or disagree with the first, duplicating local seats as remote. Delete it and collect local names from the first result before skipping the lead (rule 8).

Names and erasable TypeScript look sound. The symlink handoff preserves wiki data paths. Missing or incompatible Node now prevents every `waiting` invocation.

**Pilot:** Internal pipelines and per-seat subprocesses disappear. Byte conversion, shell field splitting, integer quirks and output-pipe handling remain.

**Evidence:** Both selftests passed 241 checks, live hashes match, and all ten odd-input comparisons matched.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Four findings with impact, source locations and fixes. Two failures reproduced."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff ddc5e56 5b7e007",
      "result": "passed",
      "summary": "Reviewed both changed files."
    },
    {
      "command": "sha256sum live*.txt and inspect supplied selftest and comparison logs",
      "result": "passed",
      "summary": "Identical live output, 241 passing checks before and after, ten matching comparisons."
    },
    {
      "command": "node --check tools/team-waiting.ts",
      "result": "failed",
      "summary": "Syntax-check mode rejected the type alias. Runtime import successfully stripped the types."
    },
    {
      "command": "Node in-memory malformed-status and closed-pipe probes",
      "result": "passed",
      "summary": "Reproduced TypeError and EPIPE. Closed-pipe shell comparison exited 141."
    },
    {
      "command": "git diff --check ddc5e56 5b7e007",
      "result": "passed",
      "summary": "No whitespace errors."
    }
  ],
  "validationOutput": [
    "Node v24.22.3",
    "Baseline and after: 241 ok, 0 FAIL",
    "Empty stub: 12 FAIL",
    "Live SHA-256 d439d99a5d12f410dc7446c5d5ce2a654ca60fe652ec0d9b199850d2b7e76c08"
  ],
  "residualRisks": [
    "Malformed remote fields can suppress the entire table.",
    "Failed filesystem and tmux reads can misrepresent remote seats.",
    "Missing or incompatible Node prevents waiting from running.",
    "Full selftests were verified from supplied logs rather than rerun."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed commit 5b7e007, 249 insertions and 55 deletions across two files. No reviewer edits.",
  "reviewFindings": [
    "high: tools/team-waiting.ts:155–162 - conversion exception aborts table",
    "high: tools/team-waiting.ts:115–176 - failed reads confused with absence or uncaught",
    "medium: tools/team-waiting.ts:174–175 - redundant tmux snapshot can duplicate seats",
    "low: tools/team-waiting.ts:237 - uncaught EPIPE changes diagnostics and exit status"
  ],
  "manualNotes": "Read-only review. Verified supplied evidence and exercised isolated runtime failures without writing files. The symlink handoff and naming conventions passed inspection."
}
```