sandbox-pages · code-review round 1 · findings so far 5 · questions so far 0

## 1. The Git guard can inspect a different directory from the write

- **Done** `md-html` finds the nearest existing ancestor of the configured path, then builds the output path with `path.join`. [Git guard](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/tools/md-html:35) · [Output path](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/tools/md-html:186)
- **Expected** A destination inside a Git worktree is refused, including when its directory is missing.
- **Instead** With a missing component before `..`, the guard can inspect a directory outside Git while `path.join` normalizes the destination into the worktree. A read-only probe confirmed that the guard’s directory made Git exit nonzero and the normalized destination’s ancestor returned `true`.
- **Impact** High. A page can be written inside a worktree despite the explicit refusal requirement, where it may be committed and fail to reach the operator.
- **Root cause** The filesystem check uses the raw setting while the write uses its normalized form.
- **Solutions**
  - **(a) Low effort.** Validate that the setting is absolute, then normalize the pages directory once before both the guard and output construction. This accepts `..` and gives it consistent semantics.
  - **(b) Very low effort.** Reject `..` components. This closes the demonstrated mismatch at the cost of narrowing accepted paths.
- **Recommendation** (a). Keep one normalized destination and cover a missing component before `..`.

## 2. The pane advertises pages the renderer refused

- **Done** `pageFor` predicts a pathname, the transformer lists it, and `makePages` reports renderer failures separately. [Path prediction](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/tools/extensions/open-questions.ts:340) · [Rendering and listing](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/tools/extensions/open-questions.ts:381)
- **Expected** The pane lists paths `md-html` actually wrote for the reply.
- **Instead** A relative override or an ordinary missing destination inside Git still produces a pane link even when `md-html` refuses. `spawnSync` inherits the extension’s environment, so both see the same setting. An empty value selects the default in both, and a trailing slash gives the same joined path for accepted destinations.
- **Impact** High. The pane can send the operator to a missing page or a stale page from an earlier run.
- **Root cause** The transformer lists predicted paths independently of the renderer’s result.
- **Solutions**
  - **(a) Medium effort.** List successful output paths from `md-html`, including successes in a partially failed batch. Delete the independent prediction and its unused `pagesDir` parameter. This requires connecting render results to the pane.
  - **(b) Low effort.** Suppress the whole list when the batch fails. This avoids false links and also hides pages successfully written before a partial failure.
- **Recommendation** (a). Use paths emitted by the renderer as the pane’s source of truth.

## 3. The override expands where `md-html` can write

- **Done** The CLI accepts an absolute destination from its environment and creates directories and writes HTML under it. [Override](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/tools/md-html:31) · [Write](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/tools/md-html:186)
- **Expected** Under rule 3, assume the agent controls its environment. Filesystem isolation should confine writes to the intended page area and other expendable locations.
- **Instead** The previous CLI used the tool-relative `<root>/html` destination. The override lets the caller select other writable absolute directories outside the Git guard. The mirrored source path and `.html` suffix constrain filenames. Existing files at those destinations can still be overwritten. The CLI grants no new OS permissions, and the operator’s read-only mount limits writes from the operator’s side.
- **Impact** Medium. A misdirected override can make pages unreachable or clobber writable HTML elsewhere. The actual host impact depends on the sandbox’s writable mounts.
- **Root cause** `MD_HTML_PAGES` selects a destination but supplies no trust boundary.
- **Solutions**
  - **(a) Low effort if existing isolation suffices.** Verify which mounted paths the seat can write and retain the override contract. A local render cannot establish that boundary.
  - **(b) Medium effort.** Narrow the sandbox’s writable mounts if the check exposes unrelated valuable data. This requires warden or Security work, and protects against direct writes as well.
  - **(c) Very low effort.** Delete the override. This restores the fixed CLI destination and removes the ticket’s remote delivery mechanism.
- **Recommendation** (a), then (b) if needed. Keep the Git guard as a safeguard for repositories.

## 4. The rules repeat the remote path and paraphrase the decision

- **Done** The remote delivery bullet preserves the ticket’s same-path, about-10-second, WireGuard and rclone conditions. The next bullet also adds the shared volume to the existing demo gate. [Rules](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/docs/rules.md:201) · [Ticket decision](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/.scratch/coach/task-sandbox-pages.md:13)
- **Expected** Record the 20:14 decision within its stated scope and use the operator’s exact words where rule 5 calls for a quote.
- **Instead** The substance matches the ticket’s account. The ticket gives a paraphrase, so verbatim fidelity is unverified. The extra path in the demo gate repeats the preceding rule and the existing remote-pages requirement.
- **Impact** Low. Delivery behavior is unaffected. Repeating the path creates another place for the rule to drift.
- **Root cause** The delivery mechanism is stated both in the delivery bullet and in the demo prerequisite.
- **Solutions**
  - **(a) Very low effort.** Delete the added shared-volume phrase from the demo gate. Keep the remote delivery bullet and use the original 20:14 wording if available.
  - **(b) Low effort.** Rewrite the gate to refer to the page access requirement above. This makes the dependency explicit and expands the edit.
- **Recommendation** (a). Verify the quote during the ticket’s existing operator read.

## 5. Two rules bullets carry too much structure in prose

- **Done** The task file has a point-first introduction, descriptive headings and nested lists. The changed rules use recognizable headings and bold labels. [Task layout](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/.scratch/coach/task-sandbox-pages.md:3) · [Rules layout](/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages/docs/rules.md:194)
- **Expected** Under rule 17, the reader can scan the requirements and their nesting from the rendered layout.
- **Instead** The **HTML pages** bullet packs generation, naming, destinations and committed copies into one long block. **In a sandbox** embeds the mechanisms, demo prerequisite and session-specific exception in one sentence. The task file’s hierarchy is clear on source inspection. Its live-check bullet would scan more easily with the default-path check on a separate line.
- **Impact** Low. This affects readability rather than whether the page reaches the operator.
- **Root cause** The patch appends conditions to already dense bullets.
- **Solutions**
  - **(a) Low effort.** Split the rules into short labeled sub-bullets, remove the duplicated path identified above, and check the rendered layout.
  - **(b) Very low effort.** Delete the duplicate path and leave the existing layout. This reduces length while leaving the other conditions embedded in prose.
- **Recommendation** (a). Keep the task file’s existing hierarchy.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Five findings cite the reviewed code, ticket and rules. A read-only Node/Git probe confirmed the destination mismatch. Residual risks are recorded below."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check d8129fb..b6dd3d7",
      "result": "passed",
      "summary": "No whitespace errors reported."
    },
    {
      "command": "node --check tools/md-html",
      "result": "passed",
      "summary": "CLI syntax accepted."
    },
    {
      "command": "Read-only Node/Git path probe",
      "result": "passed",
      "summary": "Confirmed that the raw ancestor and normalized destination resolve to different Git contexts."
    },
    {
      "command": "Shared-volume sandbox-to-operator live check",
      "result": "not-run",
      "summary": "The shared volume is reported unmounted."
    }
  ],
  "validationOutput": [
    "The supplied branch log records six passes. The supplied baseline log records four expected failures. The write-producing harness was not rerun.",
    "The staged-file check returned no paths."
  ],
  "residualRisks": [
    "End-to-end delivery, pane behavior in the live seat, and the sandbox's writable mount boundary remain unverified.",
    "The exact 20:14 wording was unavailable in the supplied ticket. Layout was assessed from Markdown source."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed d8129fb..b6dd3d7, covering the task, md-html destination override, pane integration, and team rules.",
  "reviewFindings": [
    "high: tools/md-html:35 - Git guard can inspect a different location from the write.",
    "high: tools/extensions/open-questions.ts:403 - Pane lists paths the renderer refused.",
    "medium: tools/md-html:31 - Override expands the CLI write destination within OS permissions.",
    "low: docs/rules.md:201 - Decision wording is paraphrased and the demo gate repeats the remote path.",
    "low: docs/rules.md:194 - Dense bullets obscure conditions and exceptions."
  ],
  "manualNotes": "One read-only review pass. The complete artifact is returned for runtime persistence at .scratch/coach/review-sandbox-pages.md. No file was written."
}
```