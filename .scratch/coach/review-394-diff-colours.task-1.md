## Standards

- **Low — `tools/diff-page:191`** `_` violates `docs/writing.md`, “Names in code.” Rename the parameters `token` and `tokenIndex`.

## Spec

- **High — `tools/diff-page:181`** A 150,000-token line throws `Maximum call stack size exceeded` before the LCS fallback runs. The entire page fails. Append tokens individually.
- **Medium — `tools/diff-page:100–105`** Adding `![logo](x.png)` turns the image into a link. `>quote` loses its quotation, and reference links lose their definitions. Preserve Markdown delimiters and reference definitions.
- **Medium — `tools/diff-page:104`** Changing `~~old text~~` to `~~new text~~` produces crossing `<ins><s>new</ins> text</s>` tags. Tokenize strike delimiters separately.
- **Medium — `tools/diff-page:106`** Changing `😀` to `😁` splits their surrogate pairs. UTF-8 output replaces both characters with `�`. Add the Unicode regex flag `/gu`.

One standards finding, four spec findings. The page-generation failure is the highest impact.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed both scripts and reproduced four correctness failures."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 7bc0bad affdc55 -- tools/diff-page tools/md-html",
      "result": "passed",
      "summary": "Inspected the requested changes."
    },
    {
      "command": "node -e (in-memory tokenizer and Marked probes)",
      "result": "passed",
      "summary": "Confirmed stack overflow, Markdown damage, crossing tags and Unicode corruption."
    },
    {
      "command": "git diff --cached --name-only",
      "result": "passed",
      "summary": "No staged files."
    }
  ],
  "validationOutput": [
    "The live diff-387-aw.html contains 270 lines with insertion tags."
  ],
  "residualRisks": [
    "No attribute breakout identified by inspection. Browser rendering and large-rewrite timing were not exhaustively tested."
  ],
  "noStagedFiles": true,
  "diffSummary": "Read-only review of affdc55.",
  "reviewFindings": [
    "High: diff-page:181 page generation fails on long lines.",
    "Medium: diff-page:100–105 Markdown structure changes.",
    "Medium: diff-page:104 strike tags cross change tags.",
    "Medium: diff-page:106 Unicode corruption.",
    "Low: diff-page:191 naming violation."
  ],
  "manualNotes": "Reviewed repository standards, live output and in-memory reproductions. No files written."
}
```