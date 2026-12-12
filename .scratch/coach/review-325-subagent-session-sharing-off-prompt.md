# Review: install.mjs turns pi-subagents' session sharing off (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/325-subagent-session-sharing-off` (read only).

**The diff:** `git -C <repo> diff a190fec 54b18d6`:
- `tools/extensions/install.mjs`: the session-sharing block and its header comment;
- the README;
- the live run's `.scratch/coach/325-live/run.sh` and `probe.mjs`.

**The brief (Vikunja task 325, `script`; HM-Q102, CS-Q294):**
- `install.mjs` adds `"session-sharing"` to `disabledFeatures` in `~/.pi/agent/extensions/subagent/config.json`, keeping the file's other keys and features.
- It is for pi-subagents 0.90.0. heimdall: "0.88.0 refuses the name, so it goes with the pin move".

**Context:**
- **0.88.0:** it throws on loading a `disabledFeatures` entry it doesn't know, so the code writes nothing for a pi-subagents older than 0.90.0, and says so. Writing it anyway would break every subagent call on that host. This guard is coach's design choice, for review.
- **The version:** read from `~/.pi/agent/npm/node_modules/pi-subagents/package.json`, pi's package install.
- **0.90.0 rejects** a duplicate or unknown feature name.
- **Live output:** `/shared/agentic-workflow/files/coach/325-live/run.txt`. pi-subagents' own `loadConfig`, `resolveDisabledFeatureSurface` and `disabledFeatureUseError` ran on the written files:
    - 0.90.0 refuses a share request with the setting, and allows it without;
    - 0.88.0 fails to load the name.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it. Weigh the version guard.
- **Over-build:** code, options or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - the version parse (`0.90.0-beta`, `1.0.0`, an empty or missing `version`);
    - pi-subagents installed elsewhere than `~/.pi/agent/npm` (a project-local install, `PI_CODING_AGENT_DIR`);
    - a config file that is a symlink, missing, empty, or holds a duplicate;
    - the file's mode;
    - running before or after the pi-subagents upgrade.
- **Security:** any way session sharing stays on while the install says it's off.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments and docs show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
