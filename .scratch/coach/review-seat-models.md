seat-models · code-review round 1 · findings so far 4 · questions so far 0

## 1. An unreadable map emits an empty model argument

- **Done.** The shared command builder looks up the seat’s model before adding `--model`.
- **Expected.** Emit `--model` only when the lookup returns a model.
- **Instead.** With `TEAM_MODELS` pointing to an existing unreadable file, the extracted functions under `sh -eu` printed an awk error and still built `'pi' --model '' --session-id 'sid'`. [tools/team.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models/tools/team.sh:396)
- **Impact.** Medium. One unreadable shared map can affect every subsequent spawn, refresh, and revive. The empty argument risks the ticket’s wrong-model or failed-start outcome. Pi’s handling of the empty argument was unverified.
- **Root cause.** The `&& … || …` expression sends lookup failures and successful nonempty lookups to the same `printf`.
- **Solutions.**
  - **(a) Very low effort.** Replace the expression with `if m=$(model_of "$1") && [ -n "$m" ]; then …; fi`. An unreadable map preserves the awk diagnostic and launches on Pi’s existing selection path. A configured model remains unavailable until the file is readable.
  - **(b) Medium effort.** Propagate the lookup error before launching or replacing the pane. This prevents a launch with the wrong model but blocks affected seats until the file is readable.
- **Recommendation.** ➡️ (a). Remove the empty-argument path and preserve launch availability.

## 2. Numeric seat names can select another seat’s model

- **Done.** The awk lookup compares the first field with the requested seat and returns the first matching model.
- **Expected.** Each exact seat name selects its own row, including numeric names accepted by `spawn`.
- **Instead.** The lookup for seat `1` returned the model from `01 wrong` before reaching `1 right` in the local awk check. [tools/team.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models/tools/team.sh:389)
- **Impact.** Medium. An affected seat runs on another seat’s model or fails to start if that model is invalid. The three configured seats use alphabetic names.
- **Root cause.** Awk can compare two numeric-looking values numerically.
- **Solutions.**
  - **(a) Very low effort.** Prefix both operands with the same nonnumeric character before comparing. This preserves existing seat names and first-match behavior for exact duplicates.
  - **(b) Low effort.** Delete support for numeric-only names. This removes the demonstrated collision but changes the accepted seat names and can affect existing records.
- **Recommendation.** ➡️ (a). Match the full seat name as text.

## 3. The live check leaves mapped lead refresh unverified

- **Done.** The live check exercises mapped and unmapped spawn, saved-session revive, and ordinary seat refresh. The unchanged selftest exercises lead refresh and checks its role and prompt.
- **Expected.** A mapped `lead` refresh launches Pi on the configured model through the separate lead branch.
- **Instead.** The live harness starts the lead window with Bash and refreshes only `fab`. The lead branch supplies `lead` correctly by inspection, but no supplied log verifies that a real lead refresh selects its mapped model. [run.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models/.scratch/coach/seat-models-live/run.sh:39) · [tools/team.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models/tools/team.sh:688)
- **Impact.** Low. The running model remains unverified for one launch path. A regression there could send the lead to Pi’s default model.
- **Root cause.** The two refresh branches have separate coverage. Only the ordinary branch was checked with a real mapped model.
- **Solutions.**
  - **(a) Low effort.** Exercise one mapped lead refresh on the disposable tmux server and verify the model in the new session. This adds one real refresh.
  - **(b) Very low effort.** Record the lead branch as source-checked. This preserves the current check scope and leaves runtime selection unverified.
- **Recommendation.** ➡️ (a). Verify the separate branch that handles `lead`.

## 4. The model-map header is hard to scan

- **Done.** The header documents the map path, override, syntax, comments, lead key, and default behavior in four consecutive lines.
- **Expected.** Rule 17 calls for labels or list structure that make these details easy to find. The task file already provides that structure through headings and labeled bullets.
- **Instead.** The model-map paragraph runs directly into the adjacent spawn and messaging prose. [tools/team.sh](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models/tools/team.sh:51) · [task-seat-models.md](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models/.scratch/coach/task-seat-models.md:13)
- **Impact.** Low. Launch behavior is unaffected. Operators have to read through the header prose to find the map and its syntax.
- **Root cause.** The addition follows the surrounding prose without a label or visual break.
- **Solutions.**
  - **(a) Very low effort.** Replace the prose block with a `Model map` label and short lines for location, syntax, and default behavior. This keeps the required documentation in the header.
  - **(b) Very low effort.** Delete the block. This shortens the header but drops documentation the ticket explicitly requires.
- **Recommendation.** ➡️ (a). Keep the instructions and make them easy to find.

Spawn, both revive paths, and both refresh branches pass the seat first. The nested `q` calls quote the model as one literal shell argument across both shell layers. An absent map omits `--model`. Blank and comment lines and rows without a model are skipped. The first usable exact duplicate wins. The wiki map contains all three requested Fable entries. No extra production feature or first-round drift found.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Four findings with source locations, impact, effort and recommendations. All launch callers and the requested map edge cases were reviewed."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "sh -n tools/team.sh",
      "result": "passed",
      "summary": "Shell syntax is valid."
    },
    {
      "command": "Extracted q, model_of and pi_line and exercised them under sh -eu",
      "result": "passed",
      "summary": "An absent map omitted the option. An unreadable map emitted --model ''. Mixed input confirmed comment stripping, skipping model-less rows, first usable duplicate precedence and literal quoting."
    },
    {
      "command": "Run the existing awk comparison with seats 01 and 1",
      "result": "passed",
      "summary": "Reproduced selection of 01 for lookup key 1."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    },
    {
      "command": "Live tmux/Pi check and team.sh selftest",
      "result": "not-run",
      "summary": "Reviewed supplied logs in read-only mode. Branch checks and selftest passed. The integration log showed the expected mapped-spawn failure."
    }
  ],
  "validationOutput": [
    "Verified the wiki map contains architect, coach and heimdall with claude-bridge/claude-fable-5-2.",
    "The branch revive log records replies on Opus and then Fable in the same saved session."
  ],
  "residualRisks": [
    "Unreadable maps emit an empty model argument. Pi's handling of that argument was not exercised.",
    "Numerically equivalent seat names can select each other's rows.",
    "Mapped lead refresh was source-checked without a real-Pi result in the supplied logs."
  ],
  "noStagedFiles": true,
  "diffSummary": "The reviewed branch ignores tools/models and adds shared model selection for spawn, refresh and revive.",
  "reviewFindings": [
    "medium: tools/team.sh:396 - unreadable map emits an empty model argument",
    "medium: tools/team.sh:389 - numeric seat names can select another seat's row",
    "low: .scratch/coach/seat-models-live/run.sh:39 - mapped lead refresh lacks live evidence",
    "low: tools/team.sh:51 - model-map header lacks a scan-friendly label"
  ],
  "manualNotes": "Read-only script-tier review. The complete Markdown findings are returned for runtime persistence at /agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models/.scratch/coach/review-seat-models.md."
}
```