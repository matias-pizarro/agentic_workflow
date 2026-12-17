**Two high-impact blockers.**

- **High — `tools/team.sh:391,2325`** Multiple seats on the same host share an outbox filename based on seconds and PID. Successive requests overwrite each other, silently dropping refreshes. Give each message a unique filename and test two eligible seats sharing a host.
- **High — `tools/team.sh:388–393,2327`** Calling `outbox` inside `if` suppresses `set -e` throughout the function. Failed writes or moves can reach the successful `say`, recording a request that never queued and returning zero. Explicitly propagate filesystem failures.
- **Medium — `tools/team.sh:2325–2340`** Remote requests queue before local locks are acquired. A lock conflict then reports “nothing started,” inviting duplicate requests. Acquire all local locks before dispatch.
- **Medium — `tools/team.sh:2251,2274`** A remote entry with an unrecorded local window aborts `all` instead of being excluded. Filter such windows during remote expansion.
- **Low — `tools/team.sh:2329`, `README.md:205`** Queuing promises a report even when no bridge runs or lifecycle checks refuse the request. Describe it as queued and qualify delivery.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed the specified diff and traced outbox delivery, bridge acceptance and local locking."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff aa77f26 bddfb07",
      "result": "passed",
      "summary": "Inspected both changed files."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Static review identified five findings."
  ],
  "residualRisks": [
    "Live remote delivery remains unverified."
  ],
  "noStagedFiles": true,
  "diffSummary": "Remote refresh selection, context filtering, dispatch, selftest coverage and documentation.",
  "reviewFindings": [
    "High: outbox filename collision",
    "High: queue failures masked",
    "Medium: premature remote dispatch",
    "Medium: local window exclusion",
    "Low: delivery assurance"
  ],
  "manualNotes": "Read-only review. No selftest or pi executed. No files written."
}
```