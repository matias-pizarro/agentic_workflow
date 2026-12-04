## Standards review

The recorded no-bot run shows one notice queued for the sender, up from zero before `45d0a1e`. Both runs show the original message as `FAILED`. Four findings remain.

- **High · Notice can leave the host.** The bridge passes `from=` directly to `team.sh send`, which routes remote names back through the outbox. A stale sender entry can turn a local failure notice into another failed post and repeat the cycle. Check that the sender is local in a subshell so a registry read failure is logged and the bridge keeps running. [tools/zulip-bridge:188](./tools/zulip-bridge#L188) · [tools/team.sh:245](./tools/team.sh#L245)
- **Medium · Notice failures lose their cause.** The call discards stderr. A refusal logs only a generic message, and a tmux startup warning can accompany a successful exit, leaving the notice queued without a deliverer. Follow the inbound stderr-capture pattern and log warnings even when the command succeeds. [tools/zulip-bridge:188](./tools/zulip-bridge#L188) · [tools/zulip-bridge:313](./tools/zulip-bridge#L313) · [tools/team.sh:273](./tools/team.sh#L273)
- **Medium · Zulip error text can suppress the notice.** The notice copies the API error body into text checked by `team.sh`’s approval-claim filter. Use a bridge-authored error summary in the notice and keep raw details in the failed file and log. [tools/zulip-bridge:99](./tools/zulip-bridge#L99) · [tools/zulip-bridge:187](./tools/zulip-bridge#L187) · [tools/team.sh:1458](./tools/team.sh#L1458)
- **Low · Over-build and layout.** Rule 8 favors deleting the unrequested instruction to resend through the lead and reusing a single normalized error string. Rule 17 and `docs/writing.md` favor nested bullets under step 2 for failure timing, the attempted notice and status. Replace the comment’s “never silent” guarantee with what the bridge attempts. [tools/zulip-bridge:183](./tools/zulip-bridge#L183) · [docs/zulip-bridge.md:8](./docs/zulip-bridge.md#L8)

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Four impact-rated findings cite changed lines and existing patterns. The recorded before/after run confirms the local no-bot queue behavior."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 68dc09f 45d0a1e",
      "result": "passed",
      "summary": "No whitespace errors reported."
    },
    {
      "command": "sh -n tools/zulip-bridge",
      "result": "passed",
      "summary": "Shell syntax check passed."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Recorded before/after evidence showed 0 then 1 notices queued for s1. Both runs displayed FAILED."
  ],
  "residualRisks": [
    "The recorded run proves queueing only. Pane delivery, failed notice handling, refused keys and Zulip HTTP errors were not exercised."
  ],
  "noStagedFiles": true,
  "diffSummary": "The reviewed commit adds a best-effort sender notice after archiving a failed outbound post and updates the bridge documentation.",
  "reviewFindings": [
    "high: tools/zulip-bridge:188 - remote sender routing can feed failed notices back into the bridge",
    "medium: tools/zulip-bridge:188 - stderr is discarded, including warnings on successful queueing",
    "medium: tools/zulip-bridge:187 - raw API error text can cause team.sh to reject the notice",
    "low: tools/zulip-bridge:183 and docs/zulip-bridge.md:8 - remove unnecessary wording and duplication, and expose failure behavior in the layout"
  ],
  "manualNotes": "Reviewed 68dc09f..45d0a1e against rules 3, 8 and 17, the writing guide and adjacent shell patterns. Read existing run evidence without rerunning the fixture. The review was read-only and the complete artifact is returned here for runtime persistence."
}
```