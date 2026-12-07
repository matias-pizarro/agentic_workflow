The standard 8-day check works in the supplied live logs. Fix two date-selection issues before relying on it for arbitrary matching filenames.

- **Medium, Spec** [tools/team.sh:862](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/310-doctor-fresh/tools/team.sh:862) — `head -1` ignores newer dates later in a basename, potentially reporting a fresh lint as stale. Compare every date token.
- **Medium, Spec** [tools/team.sh:870](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/310-doctor-fresh/tools/team.sh:870) — FreeBSD normalizes `2026-02-30` to March 2, which can falsely satisfy freshness. Require the parsed UTC date to round-trip to the original token.
- **Low, Spec** [tools/team.sh:795](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/310-doctor-fresh/tools/team.sh:795) — The parser splits glob paths containing spaces. Preserve the middle field and suppress field splitting during glob expansion at line 858. Use `-f` at line 859 so a dated directory cannot satisfy the check.
- **Low, Standards** [tools/team.sh:855](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/310-doctor-fresh/tools/team.sh:855) — Delete `matched`. After checking `got`, an empty `newest` already signals no match. Rename `dated`, `then`, and `_when` to describe their values.

The filename-based age, no-match and undated failures, and fail-first selftests are evidenced. The `set -f` split preserves the wildcard for later expansion. FreeBSD checks confirmed `\>` and `break` behave as intended. A file becomes stale at exactly eight days at UTC midnight.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the pinned diff against task 310, inspected the fail-first and live logs, and checked FreeBSD shell and date behavior."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 6d5b3ae 7419814",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "git show 7419814:tools/team.sh | sh -n",
      "result": "passed",
      "summary": "Shell syntax accepted."
    },
    {
      "command": "date -j -u -f '%F %T' '2026-02-30 00:00:00' '+%F %s'",
      "result": "passed",
      "summary": "Reproduced normalization to March 2 on FreeBSD 15.1."
    }
  ],
  "validationOutput": [
    "Five fresh checks failed against the old doctor. The fixed selftest log passed.",
    "The live check passed with current lint names and failed with a newest lint dated 14 days earlier."
  ],
  "residualRisks": [
    "Linux execution was unverified. Full selftest evidence came from the supplied logs.",
    "The supplied fixtures omit impossible dates, multiple dates in one name, and the exact eight-day boundary."
  ],
  "noStagedFiles": true,
  "diffSummary": "The reviewed commit adds the fresh doctor kind and selftests in tools/team.sh.",
  "reviewFindings": [
    "medium: tools/team.sh:862 - later dates in a filename are ignored",
    "medium: tools/team.sh:870 - FreeBSD can normalize an impossible date",
    "low: tools/team.sh:795 - whitespace breaks the glob field",
    "low: tools/team.sh:859 - matching directories are accepted",
    "low: tools/team.sh:855 - redundant match state and unclear date names"
  ],
  "manualNotes": "Reviewed in read-only mode. FreeBSD shell probes confirmed the comparison, loop break, and strict age threshold."
}
```