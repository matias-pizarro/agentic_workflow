The saved pi 1.8.0 and tmux 3.8 runs show that the branch preserves three message lines and keeps `/reload` as text. The same multiline check failed against the old delivery path. `/draft` now preserves interior line breaks, and the writing guide removes the one-line rule. Two delivery issues should block merge.

- **High — `tools/team.sh:296`.** The input-box check reads the pane’s appearance. The pane can change programs before delivery, and `paste-buffer -p` sends an unbracketed paste when the target has disabled bracketed paste. Message line breaks then become Enter keystrokes. Require bracketed-paste mode at delivery and defer when it is off. Chaining the commands removes a shell round trip, but does not make the earlier screen check atomic.
- **Medium — `tools/team.sh:297`.** tmux treats a trailing semicolon in an argument as a command separator, even with shell quoting and `--`. A tmux failure also falls through to the success log and queue deletion. Load the payload through stdin or a file, keep it out of the tmux command arguments, and retain failed entries with the actual error. This also avoids the argv limit. `--` handles leading hyphens, and `team-$$` separates ordinary deliverer processes.
- **Medium — `tools/team.sh:292`, `tools/zulip-bridge:320`.** Command substitution removes trailing newlines, and the bridge retains tabs despite the brief’s requirement to strip every control character except newline. Preserve trailing line feeds, remove tabs in the bridge, and explicitly reject or handle messages that sanitize to empty. The byte-filter probe preserved UTF-8.
- **Low — `tools/team.sh:134`, `tools/team.sh:1653`.** Ordinary multiline input is detected, but a message line resembling the box border can hide earlier draft text from both delivery and status. Use an editor-state signal or defer on ambiguous captures.
- **Low — `tools/zulip-bridge:256`, `tools/extensions/draft.ts:54`, `.scratch/coach/315-live/run.sh:57`.** Preserved tabs become lifecycle argument separators where they were previously stripped. Keep lifecycle parsing behavior stable. Rename `line` to `message` and delete the live runner’s same-directory copy fallback, which cannot preserve artifacts before cleanup.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed 171fa26 through 4cadfcd and reported five rated findings with fixes and remaining validation gaps."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 171fa26 4cadfcd",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "sh -n for all four changed shell scripts",
      "result": "passed",
      "summary": "Shell syntax checks passed."
    },
    {
      "command": "LC_ALL=C tr sanitizer probe",
      "result": "passed",
      "summary": "ESC removed and UTF-8, tab, and newline preserved."
    },
    {
      "command": "Live pi and Zulip selftests",
      "result": "not-run",
      "summary": "Inspected saved outputs in the read-only review."
    }
  ],
  "validationOutput": [
    "Saved selftest failed the multiline check on old delivery and passed on branch delivery.",
    "Saved branch bridge run preserved the three lines and showed /reload as text."
  ],
  "residualRisks": [
    "Saved runs do not cover a pane with bracketed paste disabled, concurrent operator input, failed tmux commands, or payloads at the argv limit."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed six branch files covering delivery, bridge cleanup, draft relay, writing guidance, and live validation.",
  "reviewFindings": [
    "blocker: tools/team.sh:296 - unbracketed delivery can turn message text into keystrokes.",
    "blocker: tools/team.sh:297 - command parsing or execution can corrupt or silently drop a queued message.",
    "medium: tools/team.sh:292 - trailing line feeds are discarded and the bridge retains tabs.",
    "low: tools/team.sh:134 - rule-shaped draft lines can mislead delivery and status.",
    "low: tools/zulip-bridge:256 - lifecycle tokenization changes; draft naming and live artifact fallback also need cleanup."
  ],
  "manualNotes": "Reviewed tmux 3.8 command-sequence documentation, the local and remote message paths, and the saved comparison logs. No files were edited."
}
```