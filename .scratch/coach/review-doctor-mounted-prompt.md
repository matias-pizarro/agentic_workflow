# Review: doctor's `mounted` check kind (one code-review pass, tier `script`)

**Repo:** `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/doctor-mounted` (read only).

**The diff:** `git -C /agents/sessions/freebsd/sandbox/worktrees/aw/feat/doctor-mounted diff --merge-base ef8fc7e` (one commit, d5e4147). The change to `tools/team.sh` is about 15 lines in `doctor()`.

**The spec:** `.scratch/coach/task-doctor-mounted.md` in that repo.

**Context:**
- `team.sh` is POSIX `sh` on FreeBSD 15, run inside a jail (`enforce_statfs=1`). `mount -p` prints the mount table in fstab form: device, mount point, type, options.
- The live run's outputs are in `/agents/sessions/freebsd/sandbox/runs/coach-doctor-mounted/` (`before.txt` on the old code, `after.txt` and `real-expect.txt` on the new code).

**Weigh as findings, beside gaps:**
- **Over-build:** code or checks that the spec or a simpler design makes unnecessary. Name what to delete.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator running `doctor`.
- **Failed reads:** a failed read must be a failure, never a pass.
- **Layout:** the comment and the brief show their structure by their layout.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
