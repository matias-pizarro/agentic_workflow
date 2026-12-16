# Review: refresh reaches seats on another host (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/373-refresh-remote` (read only).

**The diff:** `git -C <repo> diff aa77f26 bddfb07`:

- `tools/team.sh`:
    - `refresh)`: `all`, the seat check, `--min`, and the remote ask;
    - `read_status_file` returns `ctx` as a sixth field;
    - the selftest's `TEAM_REMOTE` default and the new checks after the "lead on another host" block;
- `README.md`: one bullet in `/refresh`.

**The brief (Vikunja task 373, `script`; CS-Q332, the user):**

- **The ask:** `/refresh all --min 25` in the lead's pane also refreshes the seats on another host.
- **The read behind it:** `/shared/agentic-workflow/files/coach/refresh-remote-read.md`
- **Which seats:** `all` also takes each seat of `tools/remote`, except the lead and a seat with a window here. A remote seat named outright is taken the same way.
- **`--min`:** a remote seat's context comes from `ctx` in its status file. A stale, missing or unreadable file is skipped, with its reason.
- **The ask itself:**
    - `refresh <seat>` written to the outbox `spool/to-bridge@<where>/out/`, from the lead;
    - `tools/zulip-bridge`'s outbound loop posts it to topic `bridge@<where>` as the lead's bot;
    - the remote bridge's `lifecycle_verb` runs it.
- **No change to `zulip-bridge`.**

**Context:**

- **Bridge reads:** `tools/zulip-bridge`, `outbound` (around line 170), `handle` and `lifecycle_verb` (around lines 240 to 310), to confirm the path.
- **Logs:** `/shared/agentic-workflow/files/coach/373-live/` (selftests may still be running).
- **Not yet run:** the live run (a real remote seat refreshed), which comes after this review.

**Weigh as findings, beside gaps:**

- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - a refresh mixing local and remote seats, and its exit status;
    - a seat named twice, as `all` and by name;
    - a remote seat that also has a local window;
    - an unreadable `tools/remote`, or one with CRLF;
    - the lead's own bridge posting a `to-bridge@<where>` folder, and what happens to it if no bridge runs;
    - `--min` with no status folder;
    - the remote bridge's own checks, which refuse what this sends;
    - the selftest's `TEAM_REMOTE` default now pointing at a missing file.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 250 words. Write nothing to disk.
