# 1a. Zulip bridge (review-loop round one)

**Changes are needed before acceptance:** lifecycle containment, credential handling, locking and delivery durability have gaps.

## Findings

All findings have **drift: none (round one)**.

| Severity | Evidence | What goes wrong and for whom | Fix | Effort |
|---|---|---|---|---|
| **High** | `tools/zulip-bridge:215–221` | `refresh` and `retire` validate membership only. A recorded seat whose paths resolve outside `root` or under `/shared` remains eligible, violating condition 7 for sandbox operators. | Resolve and validate the registered paths before either lifecycle operation. | Low |
| **High** | `tools/zulip-bridge:94–99` | Keys are read without checking mode 0600. A readable, overly permissive key is used despite the promised refusal, exposing bot authority to other local users. Email/key strings also enter curl’s configuration without escaping quotes or newlines. | Enforce the key-file policy and reject or safely escape curl configuration metacharacters. | Low |
| **High** | `tools/zulip-bridge:109–116` | A second starter can remove a newly created lock before its owner writes `pid`; both bridges can then run and duplicate posts or lifecycle actions. Cleanup’s `kill 0` also terminates unrelated processes sharing the process group. | Treat an unpublished owner as contention; make stale-lock takeover exclusive. Track and terminate only the outbound child. | Medium |
| **Medium** | `tools/zulip-bridge:246` | The durable cursor advances before local enqueue or lifecycle execution. A crash between those steps permanently skips the message after restart, contrary to the “nothing lost” failure contract. | Persist pending work before advancing the cursor, with replay protection for lifecycle actions. | Medium |
| **Medium** | `tools/zulip-bridge:150–158,327` | A successful Zulip post followed by a lost response causes reposting: there is no deduplication identifier. Separately, an outbound filesystem failure can terminate only the background worker while status still sees the inbound process as a running bridge. Operators can receive duplicates or indefinitely queued messages behind a healthy-looking status. | Add stable message identity/deduplication and supervise the outbound worker. | Medium |
| **Medium** | `tools/team.sh:213–216`; `tools/zulip-bridge:121–135` | Malformed remote rows, such as a matching seat with no `where`, silently become local. In the bridge, failure inside `$(where_of …)` can become an ordinary nonlocal result rather than stopping processing; the cursor has already advanced. Messages can be misrouted or discarded. | Validate registry rows and propagate lookup failures explicitly, separately from “not found.” | Low |
| **Medium** | `tools/zulip-bridge:258–263` | Only message content is sanitized. Configured seat names and `where` values from the conf/remote registry enter the typed prefix unchecked, allowing controls or line breaks to reach tmux through those inputs. | Validate identifiers and sanitize the complete final line before enqueueing. | Low |
| **Medium** | `.scratch/coach/zulip-bridge-live/run.sh:95–140`; `tools/team.sh:965–987` | Required security and recovery evidence is incomplete. Phases 3–6 were held; the harness also lacks an actual user-message/go check and outbound-failure/re-registration checks. The new selftest covers remote enqueueing, not bridge refusals. Users cannot yet rely on acceptance criteria 3–7 being demonstrated. | Complete the authorized live checks and add focused refusal/recovery coverage. | Medium |

## Other checks

- **Evidence:** FreeBSD shell syntax checks passed for both scripts. Existing `selftest.log` ends with `selftest passed`; bridge logs show the outbound send and inbound delivery used in phases 1–2.
- **Security:** Normal content is prefixed and stripped of C0/DEL/C1 characters; sender authorization uses IDs; lifecycle verbs are explicitly enumerated. `TEAM_QIDS_SKIP=1` is correctly applied to incoming lead reports.
- **Portability:** The primary `stat -f %m` and `date -r` forms fit FreeBSD. The live harness’s `sed -i ''` is FreeBSD-specific.
- **Over-build:** No definite unnecessary check merits a separate finding. Registering before catch-up closes the registration gap and should remain.
- **Layout:** The bridge documentation has clear headings, numbered steps and bold labels. No material layout finding.
- **Residual risk:** Review was static apart from read-only syntax and shell-behavior checks. No live bot traffic was sent.

The requested artifact is returned here for runtime persistence to `.scratch/coach/review-zulip-bridge-r1.md`; no files were modified. `contact_supervisor` was unavailable in the exposed tool catalog.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Returned prioritized findings with file locations, impact, fixes, effort, round-one drift, validation evidence and residual risks."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --stat 48d7347..HEAD -- . ':!.scratch/coach/zulip-bridge-live/run.TPzR'",
      "result": "passed",
      "summary": "Inspected change scope and relevant source diff."
    },
    {
      "command": "sh -n tools/zulip-bridge tools/team.sh",
      "result": "passed",
      "summary": "Both scripts passed shell syntax validation on FreeBSD."
    },
    {
      "command": "Read-only shell probe of command-substitution failure inside local_seat-style conditional",
      "result": "passed",
      "summary": "Confirmed lookup failure can be treated as nonlocal while the caller continues."
    },
    {
      "command": "git status --porcelain; git diff --cached --stat",
      "result": "passed",
      "summary": "Worktree and index were clean."
    }
  ],
  "validationOutput": [
    "Existing selftest.log ends with selftest passed.",
    "Existing bridge logs show phase 1 outbound posting and inbound delivery, and phase 2 report posting.",
    "Live security/recovery phases 3–6 remain unexecuted."
  ],
  "residualRisks": [
    "No live Zulip traffic or lifecycle operations were performed during this review.",
    "Delivery durability and concurrency findings are based on source analysis.",
    "Configured output path requires runtime persistence because this session is read-only."
  ],
  "noStagedFiles": true,
  "diffSummary": "Reviewed the new Zulip bridge, remote team routing, configuration, documentation and supplied evidence without modifications.",
  "reviewFindings": [
    "high: tools/zulip-bridge:215 - refresh/retire omit registered-path containment.",
    "high: tools/zulip-bridge:94 - key permissions and curl configuration escaping are unenforced.",
    "high: tools/zulip-bridge:109 - lock publication race and process-group-wide cleanup.",
    "medium: tools/zulip-bridge:246 - cursor advances before durable handling.",
    "medium: tools/zulip-bridge:150 - retry duplication and unsupervised outbound worker.",
    "medium: tools/team.sh:213 - malformed registry entries silently become local.",
    "medium: tools/zulip-bridge:258 - prefix metadata bypasses control-character sanitation.",
    "medium: .scratch/coach/zulip-bridge-live/run.sh:95 - required security/recovery evidence remains incomplete."
  ],
  "manualNotes": "Read-only review completed. No files edited. All findings have no drift because this is round one. contact_supervisor was not available."
}
```