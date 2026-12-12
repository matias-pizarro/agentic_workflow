- **Medium · `tools/team.sh:1619`** — A failed warning write aborts the report under `set -e`. With stderr closed, the extracted handler exited 2 before calling `enqueue`. Use `printf '%s\n'` and tolerate warning-write failure so `enqueue` determines the exit status. Drop “sent anyway” because the warning precedes enqueue.
- **Medium · `tools/team.sh:255`, `tools/extensions/open-questions.ts:208`** — Both miss `src/file.ts:12`, `[src/file.ts]`, and `src/archive.7z`, and both flag a backticked `pointer=/shared/file.md`. Strip wrappers before field prefixes, handle line suffixes, and remove the undocumented extension restrictions while preserving the version exclusions.
- **Low · `tools/team.sh:256`, `tools/extensions/open-questions.ts:215`** — Both flag `w/` in ordinary prose. Exclude that shorthand explicitly while retaining directory matches.
- **Low · `tools/extensions/open-questions.ts:209`** — A Markdown label containing U+2028 makes the pane flag an absolute destination that the shell correctly ignores. Use a character class that spans Unicode line separators in the link rewrite.
- **Low · `tools/extensions/open-questions.ts:204`, `tools/team.sh:1103`** — Delete the unused `relativePaths` export and rename `err` to `report_stderr`.

The recorded pane run passed. The older baseline log shows two warning checks failing before implementation. The named red log ends before those checks, and the green log was absent.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed afff457..77d146d and reported severity, locations, fixes, and verification limits."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check afff457 77d146d",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "git diff --cached --quiet",
      "result": "passed",
      "summary": "No staged files."
    },
    {
      "command": "node in-memory probes of both matchers and the report handler from 77d146d",
      "result": "passed",
      "summary": "Reproduced matcher findings and closed-stderr abort. With stderr open, the handler passed leading-dash, multiline text with shell metacharacters intact to the enqueue stub and returned its status."
    },
    {
      "command": "team.sh selftest",
      "result": "not-run",
      "summary": "The selftest writes state. Existing logs were inspected."
    }
  ],
  "validationOutput": [
    "pi-run.log recorded a relative-path notice and no new notice for full paths.",
    "The older baseline log recorded both warning assertions failing on the old report handler."
  ],
  "residualRisks": [
    "The final selftest result and FreeBSD matcher behavior remain unverified. The named green log was absent and the named red log ended before the new checks."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds relative-path notices to the pane and report command, with documentation, selftest assertions, and a live-run script.",
  "reviewFindings": [
    "medium: tools/team.sh:1619 - Failed stderr write suppresses enqueue and changes exit status.",
    "medium: tools/team.sh:255 and tools/extensions/open-questions.ts:208 - Common path references are missed and wrapped absolute pointers are flagged.",
    "low: tools/team.sh:256 and tools/extensions/open-questions.ts:215 - Both matchers flag w/.",
    "low: tools/extensions/open-questions.ts:209 - Matchers disagree on Markdown labels containing U+2028.",
    "low: tools/extensions/open-questions.ts:204 and tools/team.sh:1103 - Unused export and abbreviated variable name."
  ],
  "manualNotes": "Reviewed the named commit range and ran read-only probes. The report-handler probe stubbed enqueue. No files were written."
}
```