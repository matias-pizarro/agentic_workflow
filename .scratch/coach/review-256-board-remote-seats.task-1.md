Task 256’s live run demonstrated remote status display, three beep-shim calls on a transition to `waiting-for-PM`, silence after `/mute seatone`, and a stale row. The review found two medium-impact defects.

| Impact | Location | Finding and fix |
|---|---|---|
| Medium | `tools/board.mjs:224,1017` | A waiting seat can beep again after a stale or unreadable snapshot clears its displayed state. A seat that disappears can also retain obsolete alert history. Seed the first valid observation silently, compare valid reported states, and clear history when a seat leaves the remote roster or becomes local. |
| Medium | `tools/extensions/open-questions.ts:151–155` | If the mount rejects both the write and temporary-file cleanup, `rmSync` throws before the warning and interrupts the remaining turn-end work. Make cleanup best effort and preserve the original error. |
| Low | `tools/board.mjs:196,282` | A fast writer clock delays stale marking, and changing only the host label can leave the old label visible until the minute redraw. Define a clock-skew tolerance and include `where` in the poll signature. |
| Low | `tools/board.mjs:367,940` | Remote rows pull stale or missing seats’ Backlog tasks into the live task list and offer local actions with the display label `seat@host`. Revert the task lookup change and disable local actions for remote rows. |
| Low | `tools/extensions/open-questions.ts:147,269` and `tools/board.mjs:224,282` | Trimming the window name can change the lookup key. Preserve significant whitespace and consistently reject names that cannot be represented in the roster or filename. Rename `r` and `remoteSig` to `row` and `remoteSignature`. |

Keep `@beep-<seat>` because it preserves per-seat mute overrides. Ordinary local seats take precedence over matching remote rows, and a waiting seat on the initial board read is silent. Missing or partial JSON displays `?`.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the pinned diff against the supplied brief, inspected live-run artifacts, and reported findings with impact and fixes."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check 8ef7d30..8462c4e",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "git show 8462c4e:tools/board.mjs | node --input-type=module --check",
      "result": "passed",
      "summary": "Pinned board source passed syntax validation."
    }
  ],
  "validationOutput": ["Prior live-run artifacts document display, signal, mute and staleness."],
  "residualRisks": ["The live run used one host and a beep shim. Cross-host rclone behavior and physical audio remain unverified."],
  "noStagedFiles": true,
  "diffSummary": "Six files add remote status publication, board display and mute controls.",
  "reviewFindings": ["Medium: alert history mishandles read interruptions and roster changes.", "Medium: failed cleanup can interrupt turn-end processing.", "Low: skew and host-label redraw, remote task/action scope, and name handling."],
  "manualNotes": "Reviewed 8462c4e explicitly. HEAD adds only the review prompt. No files written."
}
```