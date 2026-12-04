The diff passes the live no-bot case. `before.txt` shows zero notices for `s1`. `after.txt` shows one queued notice naming `far`, `no bot for s1`, and the matching failed file. Both runs preserve the failed message and list it in `team.sh status`. The harness stops at queueing and exercises neither refused keys nor Zulip POST errors.

- **Medium — A Zulip error can suppress the notice.** The bridge puts error text directly into `team.sh send`, whose approval-claim filter can reject it. Use a fixed error description when the raw error cannot pass the filter and keep the raw error in the bridge log. [tools/zulip-bridge](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/254-bridge-failed-send/tools/zulip-bridge:188), [tools/team.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/254-bridge-failed-send/tools/team.sh:1458)
- **Low — Notice failures lose their cause.** The fallback logs the failed attempt and keeps the loop running, but discards diagnostics such as a registry read error. Capture stderr as the inbound path does and include it in the fallback log. [tools/zulip-bridge](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/254-bridge-failed-send/tools/zulip-bridge:188)
- **Low — The notice prescribes an unrequested workaround.** Delete “send it through the lead until this is fixed” and compute the normalized error once for the file and notice. Replace the “never silent” comment and wrap the doc’s second list item so it distinguishes queueing from pane delivery and mentions the fallback log. [tools/zulip-bridge](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/254-bridge-failed-send/tools/zulip-bridge:183), [docs/zulip-bridge.md](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/254-bridge-failed-send/docs/zulip-bridge.md:8)

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Compared the committed diff with task 254 and checked both live transcripts. Reported findings and remaining coverage gaps."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 68dc09f 45d0a1e",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "sh -n tools/zulip-bridge",
      "result": "passed",
      "summary": "Bridge shell syntax parses."
    }
  ],
  "validationOutput": [
    "before.txt shows zero notices. after.txt shows one matching notice. Both show a preserved failed file and a FAILED status line."
  ],
  "residualRisks": [
    "Pane delivery, refused keys, Zulip POST errors, and notice-command failure were not exercised in the supplied run."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds a sender notice after the bridge archives an outbound failure and documents the behavior.",
  "reviewFindings": [
    "medium: tools/zulip-bridge:188 - Raw Zulip error text can trigger the send approval-claim filter.",
    "low: tools/zulip-bridge:188 - The fallback logs failure but discards its cause.",
    "low: tools/zulip-bridge:183 and docs/zulip-bridge.md:8 - Delete out-of-scope relay advice, reuse error formatting, and clarify queueing and fallback behavior."
  ],
  "manualNotes": "Reviewed HEAD 45d0a1e against 68dc09f. Read the supplied run script and transcripts without rerunning the harness or writing files. The final response is the artifact for runtime persistence."
}
```