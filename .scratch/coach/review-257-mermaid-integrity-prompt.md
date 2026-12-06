# Review: Mermaid's single-file build with an integrity hash (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/257-mermaid-integrity` (read only).

**The diff:** `git -C <repo> diff bc696d2 63ec205`: `tools/md-html`'s Mermaid script and header comment, and `tools/mermaid.html`'s script and comment.

**The brief (Vikunja task 257, `script`):**
- `tools/md-html` and `tools/mermaid.html` load Mermaid 12.3.0's single-file build (`dist/mermaid.min.js`) with `integrity="sha384-…"` and `crossorigin="anonymous"`.
- The hash is taken from npm's tarball and checked against jsDelivr's copy.
- A page without a diagram still loads nothing.
- **Why:** heimdall's view: a page on the shared volume should not run whatever jsDelivr serves.
- **If it fails:** a diagram doesn't draw, and the page shows its source.
- **Live check:** headless chrome draws a diagram page; the same page with the hash changed draws nothing.

**Context:**
- The hash: `openssl dgst -sha384 -binary package/dist/mermaid.min.js | openssl base64 -A` on `npm pack mermaid@12.3.0`, whose tarball's sha512 equals the registry's `dist.integrity`.
- The file ends `globalThis["mermaid"] = …`, and holds no `import(`.
- The sandbox cannot reach jsDelivr (its proxy answers 403). The live run mapped `cdn.jsdelivr.net` to a local https server serving npm's file with `Access-Control-Allow-Origin: *` (`/shared/agentic-workflow/files/coach/257-live/harness/serve.py`), and loaded the pages unchanged. Results in `/shared/agentic-workflow/files/coach/257-live/`: right hash, an `<svg>` drawn for both files; wrong hash, none.
- jsDelivr's real copy is to be checked by the operator's own browser opening the page.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code or options a simpler design makes unnecessary. Name what to delete.
- **Correctness:** script order and `startOnLoad`, the dark theme, a page opened from `file://` with `crossorigin`, the two files' hashes staying equal.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator reading a page.
- **Layout and names:** comments show their point; names are whole words.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
