- **Medium — `tools/team.sh:829–830`.** `got=$(… awk …)` discards the parser’s exit status. A parser failure can look like an absent mount or pass if it emits the expected type before exiting unsuccessfully. Check the assignment’s status before comparing the type and report a parse failure explicitly. The review brief requires failed reads to fail.
- **Low — `tools/team.sh:826`, `docs/rules.md:136–138` (rule 8).** `[ "$target" = / ] || target=${target%/}` adds undocumented, partial normalization. One trailing slash is accepted, but two are treated differently, and the diagnostic can omit what the operator typed. Delete the normalization and match the specified mount-table field literally.
- **Low — `tools/team.sh:763–767`, `docs/rules.md:252–258` (rule 17).** The comment runs `report size 0 (CS-Q201); jail <name>, the jail's` together. Give each check kind its own comment entry so operators can scan the syntax. The task brief already uses headings and labeled bullets.

```acceptance-report
{
  "criteriaSatisfied": [{"id":"criterion-1","status":"satisfied","evidence":"Three rated findings with source lines, impact, and fixes"}],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {"command":"sh -n (both scripts) and git diff --check","result":"passed"},
    {"command":"shellcheck -s sh (base and current)","result":"failed","summary":"Same 13 diagnostics; none added"}
  ],
  "validationOutput": ["Existing live logs show expected outcomes for all four cases and 13 full-suite checks held."],
  "residualRisks": ["The supplied logs do not exercise mount read failure, parser failure, or stacked mounts."],
  "noStagedFiles": true,
  "diffSummary": "Adds mounted handling, a live-check runner, and a task brief.",
  "reviewFindings": ["Medium: unchecked parser status", "Low: partial path normalization", "Low: comment layout"],
  "manualNotes": "Reviewed source and existing live logs read-only; returned the artifact here for runtime persistence."
}
```