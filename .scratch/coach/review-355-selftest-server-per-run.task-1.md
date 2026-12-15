## Standards

- **Low — `tools/team.sh:1125–1128`.** The parenthetical interrupts the list of isolated resources and obscures the race. Replace it with a separate sentence explaining that the previous server may still be shutting down.

## Spec

No blockers. `tools/team.sh:1706–1712` assigns and exports the invoking shell’s PID-based server name. Subshells and child scripts inherit it. The guard names the correct server. `teamtest-none` intentionally tests an unavailable server.

- **Low — `tools/team.sh:1706–1707`.** SIGKILL bypasses cleanup, leaving a server that subsequent runs no longer flag. Document how to identify and remove an abandoned server. Avoid automatically killing potentially active runs.

The existing restart at `tools/team.sh:1865–1867` waits one second. Treat its remaining timing risk as separate follow-up work. No over-build found.

**Summary:** Standards 1 low, spec 1 low operational risk. The brief is met.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the named diff, server propagation, cleanup, restart and supplied logs."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 34bb046 de091aa",
      "result": "passed",
      "summary": "Only tools/team.sh changed."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Supplied race.log reports 4/40 failures with a shared name and 0/40 with separate names.",
    "Supplied live.log reports both de091aa runs passed."
  ],
  "residualRisks": [
    "SIGKILL can leave an abandoned server.",
    "The existing in-run restart relies on a one-second delay."
  ],
  "noStagedFiles": true,
  "diffSummary": "Per-run tmux server name, matching diagnostic and documentation.",
  "reviewFindings": [
    "No blockers.",
    "Low: tools/team.sh:1125 simplify the race explanation.",
    "Low: tools/team.sh:1706 document abandoned-server recovery."
  ],
  "manualNotes": "Read-only review. No selftest or pi executed. No files written."
}
```