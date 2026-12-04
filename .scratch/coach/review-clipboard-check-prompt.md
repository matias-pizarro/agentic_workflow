# Review: a warning at pi's start when the FreeBSD clipboard patch is missing (one code-review pass, tier `script`)

**Repo:** `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/267-clipboard-patch-warning` (read only).

**The diff:** `git -C /agents/sessions/freebsd/sandbox/worktrees/aw/feat/267-clipboard-patch-warning diff 68dc09f edeb045` (`tools/extensions/clipboard-check.ts`, new; `tools/extensions/install.mjs`, one list entry and its comment).

**The spec (Vikunja task 267):**

- A pi extension, installed with agentic_workflow's extensions, that at pi's start in the local agents' jail warns when pi's X clipboard code lacks the FreeBSD patch, so a pi update that drops it is seen at once instead of when Ctrl+V fails.
- The check of the patch is warden's: src `scripts/freebsd-clipboard-patch.sh` at integration ea7af766, read at `/agents/sessions/freebsd/sandbox/src/scripts/freebsd-clipboard-patch.sh`. Its lines 61 to 79 hold the patch; the running pi loads the bundle chunk holding `readClipboardText`, with 5 sites; a file is patched when every replacement text is in it.
- The message tells the reader to run that script, and that a FAIL from it means the patch needs updating (warden).
- Shown warning on an unpatched pi and quiet on a patched one.

**Context:**

- pi extensions: `/usr/local/lib/node_modules/@earendil-works/pi-coding-agent/docs/extensions.md`; `session_start` carries `reason` (`startup`, `reload`, `new`, `resume`, `fork`). Other extensions in `tools/extensions/` show the house style.
- The remote sandboxes are FreeBSD jails with no X display; the local agents' jail has `DISPLAY` set.
- The live run: `/agents/sessions/freebsd/sandbox/runs/coach-clipboard-check/` (`run.sh`; `1-patched.txt`, `2-unpatched.txt`, `3-unpatched-no-display.txt`), a copy of this host's pi 1.8.0 started with only this extension, the chunk restored from its `.orig` for the unpatched runs.

**Weigh as findings, beside gaps:**

- **Over-build:** code that the spec or a simpler design makes unnecessary. Name what to delete.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator whose paste breaks.
- **Failed reads:** a read that fails must be said as a failed check, never taken as patched.
- **Drift:** the five site strings are copied from warden's script; weigh how a change there is caught.
- **Layout:** the comments show their structure by their layout.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
