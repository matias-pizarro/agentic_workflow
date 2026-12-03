Ceremony: script (the operator, "yes" to CS-Q201, 2026-12-03 20:59)

# doctor: a `mounted <path> <fstype>` check

**What to build:** a check kind for `team.sh doctor`, so `tools/expect` can hold the shared volume `/shared/agentic-workflow` (`fusefs.rclone`) in the agents' jail. `nonempty` can't check it: rclone's directories report size 0.

## The check

- **Holds when:** the path is a mount point of that file system type in `mount -p`; the last mount on the path counts.
- **Fails when:** the path isn't a mount point, the type differs, the line has no type, or `mount -p` fails. A failed read is a failure.

## Checks

- **Live check:** on this host: the real rclone mount held, and a path not mounted, a wrong type and a missing type failed; each line shown failing first on the code before the change. Then the project's whole `tools/expect` still holds.
- **Review:** one `code-review` pass.
- **If it fails:** `doctor` reports the line as failed, or `mount -p`'s error; nothing changes on the host, so fix the line or the mount and rerun.
