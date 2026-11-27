## Review of `pre-push.legacy` at `868bfd8`

- **Medium impact for maintainers of protected refs, low effort.** `pre-push.legacy:17` accepts every deletion before checking the destination. FreeBSD `sh` returned 0 for deletion records targeting both `main` and a tag. Move the deletion exception inside the allowed work-branch cases so post-merge cleanup remains possible and protected refs are refused.
- **Medium impact for operators pushing to multiple remotes, medium effort.** The existing `gitleaks-push` command in `.pre-commit-config.yaml:191` excludes commits reachable from any remote-tracking ref. A commit already tracked on one remote can therefore fall outside the scan when first pushed to another. Base the scan on the destination remote’s known history.

No over-build found in the proposed guard. On FreeBSD, the mixed-ref check rejected `refs/notes` and `refs/remotes` alongside an allowed branch and returned 1 for the batch. `--all` and `--mirror` use the same per-ref checks for proposed updates and inherit the deletion exception. The allowlist runs before the capture checks, which still run for allowed updates. The live logs confirmed rejection of the capture branch and the planted token. The installed hook is still the older version.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reported line-level findings with impact, effort, fixes, and residual risks, supported by FreeBSD shell checks and supplied live logs."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "sh -n .scratch/coach/src-pre-push/pre-push.legacy",
      "result": "passed",
      "summary": "Syntax accepted by FreeBSD sh."
    },
    {
      "command": "Feed mixed update records and protected-ref deletion records to the hook via stdin",
      "result": "passed",
      "summary": "Mixed update batch returned 1. Main and tag deletion batch returned 0, reproducing the finding."
    }
  ],
  "validationOutput": [
    "HEAD is 868bfd8. No staged files.",
    "Supplied live logs cover named remote t, allowed branch pushes, rejected branch and tag pushes, allowed work-branch deletion, and capture-branch and planted-token rejection."
  ],
  "residualRisks": [
    "All-zero local object IDs bypass the allowlist, including for protected-ref deletions.",
    "The existing secret scan can omit commits tracked on a different remote.",
    "Actual --all and --mirror pushes were not rerun in the read-only review."
  ],
  "noStagedFiles": true,
  "diffSummary": "The proposed hook adds a destination allowlist between the deletion bypass and the existing capture checks.",
  "reviewFindings": [
    "medium: pre-push.legacy:17 - unrestricted deletion bypass",
    "medium: .pre-commit-config.yaml:191 - inherited cross-remote scan coverage gap"
  ],
  "manualNotes": "Reviewed the committed candidate against the saved old copy and inspected the installed hook. This response is the review artifact for runtime persistence at the requested path."
}
```