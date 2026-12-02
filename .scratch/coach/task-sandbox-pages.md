Ceremony: script (the user, "yta" to CS-Q171, 2 Dec 2026 20:19)

# Task: a sandbox seat's pages reach the user through /shared/<project>/html/

`md-html` writes its pages under the folder `MD_HTML_PAGES` names, when set, and `open-questions.ts` names the same paths. In a sandbox on another host, `MD_HTML_PAGES=/shared/<project>/html`, so the user's browser opens a seat's page at the same path on their host. `rules.md` says so.

- **Seat:** coach.
- **Branch:** `feat/sandbox-pages` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/sandbox-pages`, off `integration` d8129fb.
- **Relayed by:** architect, 20:15 (the user's "start work on the rest, as possible and in the order advisable"); the lead, 20:19 (the user's "yta" to CS-Q171).

## What the user decided

- **Delay and availability:** the user, architect pane, "I'm fine with those 2, mark this as a decision: - a page written in a sandbox appears on your host within about 10 s - pages appear only while your WireGuard peer laptop and your rclone mount are up", 2 Dec 2026 20:14 (relayed by architect, 20:14).
- **The volume** (D4, architect and heimdall, 1 Dec 18:53): `/shared/<project>/`, the same path on every host and sandbox; `html/` is read-only and noexec on the user's machine.

## What it changes

- **`tools/md-html`:** the pages folder is `MD_HTML_PAGES` when set, else `<root>/html` as today.
  - It refuses a relative `MD_HTML_PAGES`, and, as today, a folder inside a git work tree.
  - Pages still mirror the Markdown's full path under that folder.
- **`tools/extensions/open-questions.ts`:** `pageFor` names the page under the same folder, so the pane lists the path md-html writes.
- **`docs/rules.md`, Team mechanics:**
  - **"Pointers and pages":** a seat in a sandbox on another host writes its pages under `/shared/<project>/html/`, which `MD_HTML_PAGES` names in its environment, and names that path.
  - **"Where a team runs":** a remote sandbox's pages reach the operator that way, within the 20:14 decision's terms, replacing "nothing carries a page to the operator".
- **Who sets `MD_HTML_PAGES`:** the sandbox's team environment, warden's. This ticket documents the variable; it doesn't set it.

## Not covered

- **Relative links and images** in a remote seat's page point at the Markdown's folder, which exists only in the sandbox.
- **The signal:** backlogged; a remote sandbox is exempt (CO-Q94, merged d8129fb).

## Checks

- **Live:** on warden's shared volume, `md-html` run in a sandbox seat with `MD_HTML_PAGES=/shared/<project>/html` writes the page there, and it appears on the user's host at the same path; `open-questions.ts` lists that path. Without the variable, pages go to `<root>/html` as before.
- **The rules.md lines:** the user reads them before the merge.
- **If it fails:** a remote seat's page is written where the user's browser can't reach it, or the pane names a path md-html didn't write.
- **Review:** one `code-review` pass.
- **Then:** the demo to the user of a sandbox seat's page opening on their host, the condition of "In a sandbox".
