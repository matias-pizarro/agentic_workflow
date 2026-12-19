# Review: diff pages colour the changed words (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/394-diff-colours` (read only).

**The diff:** `git -C <repo> diff 7bc0bad affdc55 -- tools/diff-page tools/md-html`

**The brief (Vikunja task 394, `script`; CS-Q358, the user):**

- **The user's words:** "when presenting a diff, colour the parts that change in both before (red) and after (green)".
- **`tools/diff-page`:** in each before and after pair, the words that changed are marked; this applies to a Markdown section and to the changed-lines view.
- **`tools/md-html`:** turns only those marks into `del` and `ins`, red and green. Any other raw HTML is still shown as text (`docs/rules.md` rule 3: a page carries no markup an agent wrote).
- **Differs from the brief, coach's choice:** the marks are the private-use characters U+E000 to U+E003, not `[-…-]` and `{+…+}`. Visible markers could form a Markdown link before `(`, and md-html would colour any doc that quotes them.

**Live output, already rendered:** `/shared/agentic-workflow/files/coach/394-live/` (the `.md` files) and `/shared/agentic-workflow/html/shared/agentic-workflow/files/coach/394-live/` (their pages).

**Weigh as findings, beside gaps:**

- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code that a simpler design makes unnecessary. Name what to delete.
- **Safety (rule 3):** can any Markdown content, including the marks themselves placed inside link text, an image's alt text, a title, a code span, a fenced block or a table, make md-html emit markup other than the four fixed tags, or break out of an attribute?
- **Correctness:**
    - a mark that splits Markdown syntax and changes the page's structure: list markers, `**`, code spans, links, fences, tables, rules, headings, block quotes;
    - a line whose characters are lost or reordered by the tokenizer;
    - the line pairing and word pairing (the LCS), and the size limit's fallback;
    - GFM `~~strike~~`, now rendered as `s`;
    - a new or deleted section, and the code view's "(nothing)" side.
- **Cost:** the LCS on a large rewrite (for instance task 387's `diff-387-aw.md`).
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator reading the page.
- **Layout and names:** `docs/writing.md`, "Names in code".

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
