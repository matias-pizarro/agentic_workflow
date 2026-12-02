status-line · code-review round 1 · findings so far 6 · questions so far 0

**Issue 1 — A refreshed pane can inherit the old session’s STATUS**

- **Done** `status` prefers the window option. `refresh` replaces the pane process in place. [team.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/tools/team.sh:734)
- **Expected** A replacement session’s first visible STATUS is available through the screen fallback if that session has yet to publish an option.
- **Instead** The previous session’s option survives the respawn. It can hide newer screen text indefinitely if the replacement runs an extension that does not publish `@status-line`.
- **Impact** Medium. The lead can relay an already-answered question from the previous session.
- **Root cause** The option belongs to the window, whose lifetime spans both sessions.
- **Solutions**
  - **(a) Low effort.** Delete `@status-line` at the refresh boundary. This restores the screen fallback and covers the normal refresh path. Direct respawns can still retain the option.
  - **(b) Medium effort.** Associate the cached line with the publishing session and require a matching session ID when reading. This covers more replacement paths and adds a read and a lifecycle dependency.
- **Recommendation** (a). Keep the last published line across turns without a STATUS in the same session. Those turns supply no newer line.

**Issue 2 — tmux can alter or reject the whole line**

- **Done** The publisher passes the STATUS as the final tmux argument and ignores the command result. [open-questions.ts](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/tools/extensions/open-questions.ts:168)
- **Expected** The full line is printed as written.
- **Instead** tmux 3.8 treats a final `;` as a command separator, so `pointer=ref;` loses the semicolon. An oversized line can fail the command and leave the previous option in place. [Argument parser](https://raw.githubusercontent.com/tmux/tmux/3.8/cmd-parse.y#L1037-L1048) · [Client size check](https://raw.githubusercontent.com/tmux/tmux/3.8/client.c#L343-L368) · [Bundled 16 KiB message limit](https://raw.githubusercontent.com/tmux/tmux/3.8/compat/imsg.h#L24-L26)
- **Impact** Low. A legal pointer can change. Above the transport limit, the lead can see an old question as current.
- **Root cause** Direct argv avoids shell interpretation, but tmux still parses a trailing separator and limits command size.
- **Solutions**
  - **(a) Low effort.** Escape a terminal semicolon for tmux and delete the previous cached line if publication fails. This preserves normal lines and restores the existing screen fallback for oversized ones.
  - **(b) Medium effort.** Move storage outside the tmux option. This can support larger lines but adds storage and cleanup to a small script change.
- **Recommendation** (a). Quotes, `#`, and `#{...}` are expected to round-trip through the current write without `-F` and the value-only read. This is a source review inference. [Option setter](https://raw.githubusercontent.com/tmux/tmux/3.8/cmd-set-option.c) · [Value-only output](https://raw.githubusercontent.com/tmux/tmux/3.8/cmd-show-options.c#L26-L33)

**Issue 3 — The parser strips a literal closing backtick**

- **Done** `statusOf` strips leading and trailing backticks independently. [open-questions.ts](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/tools/extensions/open-questions.ts:101)
- **Expected** Strip surrounding delimiters and whitespace while preserving the line’s contents.
- **Instead** A direct parser check showed that an unwrapped `pointer=ref` followed by a literal backtick loses that character. The supplied checks passed for indentation, one surrounding backtick pair, and last-line selection.
- **Impact** Low. The displayed pointer can be wrong while the latest question state remains visible.
- **Root cause** The closing trim does not check for a matching opener.
- **Solutions**
  - **(a) Very low effort.** Delete the independent trailing trim and unwrap only a matched pair. This preserves literal suffixes.
  - **(b) Low effort.** Recognize matched runs of backticks. This also handles double-backtick wrappers, which the current STATUS recognizer skips.
- **Recommendation** (a). Keep the existing single-pair convention.

**Issue 4 — Rule 14 acknowledgement is unverified**

- **Done** The new precedence assertion fails against e9d81ac and passes on the branch. The fallback assertion passes on both. [Baseline selftest](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/.scratch/coach/status-line-live/selftest-on-e9d81ac-code.log:40) · [Branch selftest](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/.scratch/coach/status-line-live/selftest.log:40)
- **Expected** The operator answers the `CHK-Qn` before the new pass counts.
- **Instead** The reviewed ticket, commits, and logs contain the red-to-green evidence but no CHK question or answer.
- **Impact** Low. The runtime evidence stands, while the review cannot attest the ticket’s check approval.
- **Root cause** The supplied evidence records the test runs and the feature go. It does not record the check decision.
- **Solutions**
  - **(a) Very low effort if already answered.** Link the existing answer. Otherwise, low effort to raise the required CHK question through the normal workflow.
  - **(b) Very low effort.** Leave the check recorded as pending. The approval criterion stays open.
- **Recommendation** (a).

**Issue 5 — The selftest adds an escape-sensitive matcher**

- **Done** `status_prints_line` uses a stateful AWK suffix comparison for two fixture assertions. [team.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/tools/team.sh:914)
- **Expected** The fixture checks the named seat’s literal STATUS text.
- **Instead** `awk -v` interprets backslash escapes in the expectation. Both current fixture values avoid that edge case.
- **Impact** Low. Current verification passes. A future literal-backslash fixture can fail despite correct output.
- **Root cause** The helper combines row selection and suffix extraction with AWK argument decoding.
- **Solutions**
  - **(a) Low effort.** Delete the custom matcher and reuse `status_has` for complete fixture rows, accounting for optional flags.
  - **(b) Low effort.** Keep suffix matching and pass the expectation literally. This preserves flag independence but retains a dedicated helper.
- **Recommendation** (a) if the fixture flags can be made deterministic. Keep both assertions.

**Issue 6 — The task metadata and option comments are harder to scan**

- **Done** The ticket leads with the behavior and uses headings for rationale, changes, and checks. [Task file](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/.scratch/coach/task-status-line.md:3)
- **Expected** Rule 17 makes parallel items and their grouping visible from layout alone.
- **Instead** The three metadata entries are separate paragraphs. The extension comment chains board fields, the saved STATUS line, and per-turn context into one bullet. [Extension comment](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/tools/extensions/open-questions.ts:38)
- **Impact** Low. The lead can still find the checks and failure condition. Runtime behavior is unaffected.
- **Root cause** The labels and comments carry the structure in prose.
- **Solutions**
  - **(a) Very low effort.** Make the metadata a labeled list and split the extension comment by when each option is written.
  - **(b) Very low effort.** Delete the duplicated `@status-line` explanation from the extension overview and retain it beside `publish`. The overview becomes shorter but less complete.
- **Recommendation** (a).

The recorded live runs meet the main ticket check. The branch printed the second STATUS with Pi scrolled back to the first, while v2.27.1 printed the first. The missing-option read is guarded under `set -eu`, and a no-match screen grep is followed by `tail`, so it does not abort the shell. A failed pane capture can still terminate the existing window loop if a pane disappears during listing. [Branch live log](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/.scratch/coach/status-line-live/live.log) · [Baseline live log](/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line/.scratch/coach/status-line-live/live-on-v2.27.1.log)

The review is returned here for runtime persistence to `.scratch/coach/review-status-line.md`. The workspace was read-only.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Six findings with line references, impact, effort, options, and recommendations. Compared recorded branch and baseline runs and checked parser and shell edge cases read-only."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check e9d81ac..2364ecf -- tools",
      "result": "passed",
      "summary": "Diff whitespace check passed and the supplied tools diff matched the Git range."
    },
    {
      "command": "sh -n tools/team.sh && sh -n .scratch/coach/status-line-live/run.sh",
      "result": "passed",
      "summary": "Both scripts parsed."
    },
    {
      "command": "node .scratch/coach/status-line-live/statusof.mjs \"$PWD/tools/extensions/open-questions.ts\"",
      "result": "passed",
      "summary": "All five supplied parser cases passed."
    },
    {
      "command": "Read-only Node parser edge probe and POSIX sh -eu fallback probe",
      "result": "passed",
      "summary": "Reproduced literal-backtick loss and confirmed that missing option plus no matching screen line survives errexit."
    },
    {
      "command": "Live tmux run and full team.sh selftest",
      "result": "not-run",
      "summary": "Reviewed supplied logs because these runs create files and tmux state."
    }
  ],
  "validationOutput": [
    "Branch live log shows the newer idle STATUS while the screen shows the older waiting STATUS.",
    "v2.27.1 live log shows the older waiting STATUS with the same scrollback condition.",
    "Precedence selftest fails against e9d81ac and passes on the branch. The fallback assertion passes on both."
  ],
  "residualRisks": [
    "A previous window option can survive a refresh and conceal a newer screen line.",
    "Trailing semicolons and oversized arguments can alter or prevent tmux publication. These cases were checked against tmux source without a new runtime round trip.",
    "A disappearing pane can still interrupt the existing fallback loop.",
    "Rule 14 operator acknowledgement and a separate Linux run were unverified."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed e9d81ac..2364ecf in tools/team.sh and tools/extensions/open-questions.ts. Made no edits.",
  "reviewFindings": [
    "medium: tools/team.sh:734 - pane respawn retains the previous session's window option",
    "low: tools/extensions/open-questions.ts:168 - tmux can alter or reject the value",
    "low: tools/extensions/open-questions.ts:101 - unpaired trailing backtick is stripped",
    "low: .scratch/coach/task-status-line.md:25 - CHK acknowledgement is unverified",
    "low: tools/team.sh:914 - custom selftest matcher decodes backslashes",
    "low: .scratch/coach/task-status-line.md:7 - task metadata and extension comments need clearer grouping"
  ],
  "manualNotes": "Reviewed the ticket, exact tools diff, rules 6, 8, 14 and 17, live harness and logs, and baseline and branch selftest logs. Returned the artifact in the final response for runtime persistence to the authoritative path."
}
```