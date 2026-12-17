## Spec

- **High — `tools/diff-page:118,144–161`**. Deleting the second heading in `Why`, `Why`, `Why 2` reports only two unchanged sections. Generated keys collide with literal headings. Key by title and occurrence separately.
- **High — `tools/diff-page:89–98`**. Any `git show` failure becomes an empty file, making existing sections appear added or deleted. Track absent sides from `/dev/null` and propagate unexpected failures.
- **Medium — `tools/diff-page:121`**. Three tildes inside a four-tilde fence expose example headings and hide subsequent real headings. Track the opening character and length, requiring a valid matching closer.
- **Medium — `tools/diff-page:146`**. Trailing whitespace changes disappear from the review. Delete `trimEnd()` and explicitly identify whitespace-only changes.
- **Medium — `tools/diff-page:209`**. Renaming Markdown to `.txt` with edits renders both sides as prose. Preserve the non-Markdown side’s fenced line view.

## Standards

- **Low — `tools/diff-page:146`**. `same(one, other)` fails the naming test in `docs/writing.md`. Use `sameSectionText(beforeLines, afterLines)`.

Five specification findings and one naming issue. Silent omissions are the greatest operator risk.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Six findings with locations, impact and proposed corrections."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff aa77f26 0b00718 -- tools/diff-page",
      "result": "passed",
      "summary": "Reviewed the requested diff."
    },
    {
      "command": "git show 0b00718:tools/diff-page | node -e '<in-memory review harness>'",
      "result": "passed",
      "summary": "Reproduced key collisions, fence misclassification, whitespace omission, suppressed read failures and mixed-type rename behavior."
    },
    {
      "command": "git diff --cached --stat",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "Deleting the second Why produced only two unchanged sections.",
    "A real heading was quoted under a fenced example heading."
  ],
  "residualRisks": [
    "Git subprocess cost was not benchmarked.",
    "Rendering was assessed from supplied live evidence without regenerating HTML."
  ],
  "noStagedFiles": true,
  "diffSummary": "Markdown changes are paired by section while other files retain changed-line output.",
  "reviewFindings": [
    "high: tools/diff-page:118 - duplicate keys conceal deletions",
    "high: tools/diff-page:96 - Git failures masquerade as absent files",
    "medium: tools/diff-page:121 - incorrect fence boundaries",
    "medium: tools/diff-page:146 - trailing whitespace changes omitted",
    "medium: tools/diff-page:209 - mixed-type rename loses code view",
    "low: tools/diff-page:146 - unclear parameter names"
  ],
  "manualNotes": "Read-only review of the specified commit range, reference model, writing rules and live evidence. No files written."
}
```