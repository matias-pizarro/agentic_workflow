**No blockers.** Task 288’s lead-only fallback meets the brief. A read-only tmux 3.8 probe confirmed that an empty current path selects the start path and that a comma and `}` survive nested expansion. If both paths are empty, the existing guard reports the failure and leaves the old lead running. Keep the conditional to preserve the requested current-path precedence. [tools/team.sh](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/288-lead-refresh-start-path/tools/team.sh:727)

**Low · comment clarity.** The comment explains why the current path is empty. Add that the lead stays in its launch directory so maintainers can see why the start path is safe to use. The diff introduces no names.

The saved sandbox selftest shows zero `FAIL` lines and ends with `selftest passed`. Shell syntax and diff whitespace checks passed. [Selftest log](/shared/agentic-workflow/files/coach/288-selftest-2026-12-05.txt:172)

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed cc73ad6..5dd5f77, verified the saved sandbox selftest, and probed the fallback in tmux 3.8."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {"command": "git diff --check cc73ad6 5dd5f77", "result": "passed", "summary": "No whitespace errors."},
    {"command": "git show 5dd5f77:tools/team.sh | sh -n", "result": "passed", "summary": "Shell syntax valid."},
    {"command": "tmux display -p -t %18", "result": "passed", "summary": "Format probe confirmed start-path fallback and preserved a,b}."}
  ],
  "validationOutput": ["Saved selftest: zero FAIL lines."],
  "residualRisks": ["The both-empty case was verified by code inspection."],
  "noStagedFiles": true,
  "diffSummary": "Lead refresh falls back to the pane start path.",
  "reviewFindings": ["Low at tools/team.sh:725 — explain why the launch directory remains valid."],
  "manualNotes": "Read-only review. The saved selftest was inspected without rerunning it."
}
```