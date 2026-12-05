# Review: `tools/diff-page` (one code-review pass, tier `script`)

**Repo:** `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/278-diff-page` (read only).

**The diff:** `git -C /agents/sessions/freebsd/sandbox/worktrees/aw/feat/278-diff-page diff cc73ad6 HEAD`: the new `tools/diff-page` (node, about 100 lines) and one line of `docs/writing.md`'s item 10.

**The brief (Vikunja task 278, `script`):**
- `tools/diff-page`, from `/shared/agentic-workflow/files/coach/diff_page.py`, same arguments: `<repo> <base> <head> <title> <out.md> [<path>…]`.
- **Prose files** (`.md` and other Markdown): as before, each passage quoted before and after.
- **Code files:** before and after as fenced code blocks, indentation kept, nothing rendered as Markdown.
- Item 10 of `docs/writing.md` points to `<root>/agentic_workflow/tools/diff-page`.
- Names in whole words (`docs/writing.md`, "Names in code").
- **If it fails:** agents keep the `/shared` copy, which reads well for prose only.

**Context:**
- The page is rendered by `tools/md-html`, which shows raw HTML as text.
- The live run's outputs are in `/agents/sessions/freebsd/sandbox/runs/coach-diff-page/`: `live-2c7c4a9.md` (v2.34.0..v2.35.0, `docs/rules.md` and `tools/extensions/clipboard-check.ts`); `old-rules.md` and `new-rules.md`, the old and new tools' prose pages, byte-identical.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code, options or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:** a diff the parser misreads (a changed line starting with `--` or `++`, a renamed, deleted or binary file, a path with spaces, a fence inside the code).
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator reading the page.
- **Layout and names:** the header comment shows its structure; names are whole words.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
