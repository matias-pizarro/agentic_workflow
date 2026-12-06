The patch fixes the reproduced bridge crash and queues a pane-backed refresh report with the correct sender. The recorded live run handled a retire request that was refused for lack of a checkout, stayed up, and delivered the next message. The remote-report selftest went from 1 failure to passing. It verifies the outbox entry. Delivery to the remote lead was unverified.

- **Medium. [tools/team.sh](tools/team.sh#L607)** loses the remote report if the refreshed seat’s pane disappears. The fallback parser cannot extract a sender from `refresh <seat>:`. Pass the known seat to the outbox as the sender and delete the pane lookup. A local lead still uses the local queue when `TEAM_REMOTE` has no lead entry.
- **Low. [tools/team.sh](tools/team.sh#L1039)** adds `outbox_starts`, which matches a substring anywhere in the body. Have the selftest read the handoff path from the request and compare the complete report with `outbox_holds`. Delete the duplicate helper.
- **Low. [tools/zulip-bridge](tools/zulip-bridge#L225)** says the variables are private, but the function still assigns in the caller’s shell. Use a subshell function body, spell out `resolved_path` and `resolved_root`, and drop the comment tied to `_r`. `api` also overwrites `_m`, but both loops consume the current message before that call and replace `_m` on the next read.
- **Low. [run.sh](.scratch/coach/298-live/run.sh#L23)** uses a fixed tmux server name and can tear down another run’s server. Give each run its own server name and install cleanup after successful startup. Expand `_count` to `attempt`.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed 8ef7d30..16d771f against the brief, checked recorded runs, and reported four findings with impact and fixes."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 8ef7d30 16d771f",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "sh -n on the three reviewed scripts",
      "result": "passed",
      "summary": "All three parsed."
    },
    {
      "command": "Read-only sh and bash --posix function-assignment probes",
      "result": "passed",
      "summary": "Both shells exposed the assigned value to nested shell functions. External environment visibility differed."
    },
    {
      "command": "Live Zulip run and team selftest",
      "result": "not-run",
      "summary": "Reviewed existing transcripts without rerunning write-producing checks."
    }
  ],
  "validationOutput": [
    "Old bridge exited rc=5. Fixed bridge stayed up and the next message appeared in the seat pane.",
    "Recorded selftest failed on the old report path and passed with the fix."
  ],
  "residualRisks": [
    "A missing pane still prevents the remote refresh report from being queued.",
    "Successful lifecycle execution and end-to-end remote refresh report delivery were unverified."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed bridge path handling, remote refresh reporting, its selftest, and the live harness. No files written.",
  "reviewFindings": [
    "medium: tools/team.sh:607 - Missing pane suppresses the remote report.",
    "low: tools/team.sh:1039 - Duplicate helper checks a substring anywhere in the body.",
    "low: tools/zulip-bridge:225 - Comment claims scope the function does not enforce.",
    "low: .scratch/coach/298-live/run.sh:23 - Fixed tmux server name makes concurrent runs unsafe."
  ],
  "manualNotes": "The host sh exposes the temporary TMUX_PANE assignment to reporter, which passes it explicitly to tmux with -t. The local queue does not need sender discovery."
}
```