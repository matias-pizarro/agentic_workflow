# Review: diff-page shows Markdown by section (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/388-diff-page-sections` (read only).

**The diff:** `git -C <repo> diff aa77f26 0b00718 -- tools/diff-page`

**The brief (Vikunja task 388, `script`; CO-Q302 (a), the user):**

- **The finding:** librarian's, from the user's morning read. On a page rewritten throughout, `diff-page` paired changed lines by position, setting one entry's old text against another's new text, and dropped leading spaces, flattening nested lists.
- **The fix, for Markdown:**
    - a section runs from one heading, or one glossary term (`**Term**:`), to the next;
    - each section is paired with the section of the same heading or term on the other side;
    - a changed section is quoted whole, before and after, with indentation kept;
    - a section on one side only says so, and the unchanged ones are counted.
- **Other files** keep the line view.
- **The model:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/prod-playbook-work/window-2026-12-16/paired-sections.py`
- **Where it's used:** `docs/writing.md`, item 10: every change shown to the operator goes through this page.

**Context:**

- **Live output:** `/shared/agentic-workflow/files/coach/388-live/live.md` and the pages beside it.

**Weigh as findings, beside gaps:**

- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code that a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - a renamed, added or deleted Markdown file, and one with a space in its path;
    - the `[<path>...]` filter;
    - fences inside sections (``` and ~~~, indented, nested in a list);
    - a heading or term that repeats, is renamed, or moves;
    - a quoted line that renders as a code block or a heading;
    - a file with no heading at all;
    - a section with only whitespace changed;
    - a binary file;
    - the cost of one `git show` per side per file.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator reading the page.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
