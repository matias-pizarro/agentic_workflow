# 2a. Zulip bridge (review-loop round two)

**Changes remain necessary:** stale-lock takeover still races. Most prior fixes match their stated dispositions; live acceptance remains deferred.

## Dispositions

| Prior finding | Resolved? | Evidence in dce02cb |
|---|---|---|
| 1 — lifecycle containment | Yes | `seat_paths_ok` checks both registered paths through `allowed_path` before refresh/retire. |
| 2 — credentials | Yes | `api` enforces 0600/0400 and alphanumeric keys; bot emails are validated before curl configuration interpolation. |
| 3 — locking/cleanup | Partly | Unpublished owners block takeover; cleanup targets the outbound PID. Stale takeover still races; see finding below. |
| 4 — cursor ordering | Yes | Lines 310–316 enqueue before cursor advancement; lifecycle messages advance before execution, as explicitly accepted. |
| 5 — outbound supervision | Yes | Lines 357–362 check the worker PID. Lost-response duplicate posting remains an accepted tradeoff. |
| 6 — malformed registry | Yes | `remote_of` rejects malformed matching rows; bridge `locate` runs directly and terminates on lookup errors. |
| 7 — prefix sanitation | Yes | Bot names and local/remote `where` values now use restricted identifier alphabets. |
| 8 — evidence | Partly | `phase0.log` records four passing startup refusals. Phases 3–6 and user-message/recovery evidence remain deferred; this is the stated operator hold, not a new finding. |
| R1 — refresh attribution | Yes | Refresh receives `$_name, via Zulip: refresh …`. |
| R2 — remote credentials | Yes | Remote bot rows must carry `-`; `api` refuses posting with that marker. |
| R3 — phone channel case | Yes | Channel refusal compares lowercase names. |

## New finding

**Medium — `tools/zulip-bridge:128`: stale takeover can remove a live owner's lock.**

Two starters can both read the same dead PID. Starter A renames the stale directory and creates its new lock. Starter B then executes its already-authorized `mv` against A's replacement directory, creates another lock, and starts too. Operators can consequently get duplicate messages or lifecycle execution. Renaming is atomic, but the stale-owner observation and rename are not one operation.

**Fix:** serialize stale recovery with a separate exclusive takeover guard; re-read the owner under that guard before replacing the main lock. **Effort:** medium. **Drift:** round-one finding 3; the faulty takeover code was added by this repair.

## Other checks and residual risks

- **Security 1–8:** source inspection supports the sender-ID, attribution, literal typing, channel, destination, lifecycle authorization/containment and credential restrictions. The lock race weakens single execution; live security validation remains incomplete.
- **Over-build:** no definite unnecessary option or idempotence precheck warrants deletion.
- **Layout:** changed documentation has headings, lists and short paragraphs. No material layout finding.
- **Validation:** inspected `git show --stat dce02cb`, the requested tools/docs diff, harness and supplied phase-zero evidence. `sh -n tools/zulip-bridge tools/team.sh` passed; `git status --porcelain` was empty.
- **Limits:** no live traffic or lifecycle actions were executed. `contact_supervisor` is unavailable in the exposed tool catalog. This complete artifact is returned for runtime persistence to the authoritative requested path; no files were modified.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Provided all eleven dispositions, a remaining concurrency finding with impact, fix, effort and drift, and residual risks."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git show --stat dce02cb",
      "result": "passed",
      "summary": "Confirmed repair commit scope."
    },
    {
      "command": "git diff a54d953 dce02cb -- tools docs",
      "result": "passed",
      "summary": "Reviewed requested repair diff."
    },
    {
      "command": "sh -n tools/zulip-bridge tools/team.sh",
      "result": "passed",
      "summary": "Shell syntax checks passed."
    },
    {
      "command": "git status --porcelain",
      "result": "passed",
      "summary": "No worktree or staged changes reported."
    }
  ],
  "validationOutput": [
    "Supplied phase0.log reports four passing startup refusals.",
    "Static interleaving exposes a remaining stale-lock takeover race."
  ],
  "residualRisks": [
    "Live phases 3–6 remain held by the operator.",
    "No live Zulip or lifecycle operations were performed.",
    "Lost-response duplicate posting is explicitly accepted."
  ],
  "noStagedFiles": true,
  "diffSummary": "Read-only review of dce02cb; no modifications.",
  "reviewFindings": [
    "medium: tools/zulip-bridge:128 - a delayed stale-lock contender can rename a replacement live lock, allowing two bridges."
  ],
  "manualNotes": "Return this artifact for persistence to .scratch/coach/review-zulip-bridge-r2.md. contact_supervisor was unavailable. Review used source inspection and read-only syntax validation."
}
```