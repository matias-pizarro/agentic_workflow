# Layout guideline review

**One high-severity finding.** Installing the guideline in `AGENTS.md` does not reach subagents that start without global context.

## Installer and rollout

| Severity | Evidence | Impact and fix | Effort |
|---|---|---|---|
| High | `tools/extensions/install.mjs:63`, `docs/rules.md:74` | Pi-subagents makes global context opt-in for file-defined agents and disables context loading on isolated launch paths. Workers on those paths miss the guideline. Deliver the guideline through the supported worker prompt paths and verify it in an isolated worker. | Medium |
| Medium | `tools/extensions/install.mjs:30`, `docs/writing.md:5` | Pi loads the first matching context file. Creating `AGENTS.md` can displace an existing `CLAUDE.md` or `AGENTS.MD`; `AGENTS.override.md` takes priority and hides the new guideline. Custom agent directories also bypass this install. Preserve existing effective context and qualify the rollout claims. | Medium |
| Medium | `tools/extensions/install.mjs:80` | The fixed `.new` file can collide with another install or overwrite a stale file. One installer can rename it while another still writes to it. Default permissions can also turn a private `0600` context file into `0644` under umask `022`. Use an exclusive, private temporary file, preserve the original mode, and clean up on failure. | Low |
| Medium | `tools/extensions/install.mjs:71`, `tools/extensions/install.mjs:81` | Reading follows a symlink, but renaming replaces the link. Users who manage their context through a linked file lose that connection. Resolve the intended target before replacement, or refuse symlinks with a clear error. | Low |
| Medium | `tools/extensions/install.mjs:56` | A single pair of literal markers inside an example is treated as an owned block, deleting user text between them. Require standalone delimiters for replacement and refuse ambiguous uses. | Low |
| Low | `tools/extensions/install.mjs:79` | Appending deletes existing trailing blank lines and mixes LF with CRLF. Reruns also replace the inode when the bytes are identical. Preserve the existing text and line endings, and skip the unconditional write and rename on identical output. | Low |

The source path resolves correctly from `tools/extensions/` regardless of the working directory. The in-memory check confirmed that duplicate, unpaired and reversed markers set status 1 before writing context. The catch allows the remaining settings and pane-list steps to proceed. Running default-profile seats need `/reload` or a restart to see the new context.

## Rules, layout and evidence

| Severity | Evidence | Impact and fix | Effort |
|---|---|---|---|
| Medium | `docs/rules.md:28`, `skills/review-loop/SKILL.md:55` | Rule 6 requires the layout check in the reviewer prompt, but the standard prompt recipe omits it. Add the check to the recipe. | Very low |
| Low | `docs/rules.md:66`, `/agents/sessions/freebsd/sandbox/wiki/crontab:12` | The live weekly reminder still asks Docs only for stale lines. Add the Rule 17 check to that reminder at rollout. | Very low |
| Low | `docs/writing.md:22`, `tools/prompts/open-questions.md:32` | The guideline requires comparison tables for options, while the prescribed pane format requires a lettered list. Give prescribed formats precedence. | Very low |
| Low | `docs/writing.md:3`, `.scratch/coach/task-layout-guideline.md:5` | Both documents render with clear sections, but the first sentence under the guideline title is a cross-reference, and the task opens with seat metadata. Put the conclusion or requested outcome first under each title. Rule 17 itself passes the visual hierarchy check. The wider rules and index rewrite is deferred by the ticket. | Very low |
| Low | `.scratch/coach/layout-live.sh:19`, `.scratch/coach/layout-live.sh:28`, `.scratch/coach/layout-live.log:16` | The case labeled replacement tests append. The script can exit 0 after a failed comparison or an accepted malformed file. The logged Pi probe covers a fresh main session only. Seed a stale managed block between user lines, assert status 1 and continued settings installation, and verify an isolated worker. | Low |

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed both requested commits against the ticket and live evidence, with severity, location, impact and fix effort for each finding."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff 48d7347..HEAD; git diff --check 48d7347..HEAD",
      "result": "passed",
      "summary": "Reviewed seven changed files. No diff whitespace errors."
    },
    {
      "command": "node --check tools/extensions/install.mjs; sh -n .scratch/coach/layout-live.sh",
      "result": "passed",
      "summary": "Both scripts parsed."
    },
    {
      "command": "Read-only Node checks using the installer logic and Pi's Markdown parser",
      "result": "passed",
      "summary": "Confirmed marker refusal, inline text deletion, mixed line endings, repeat writes and rendered heading/list structure."
    }
  ],
  "validationOutput": [
    "Read the installed Pi context loader, reload path and pi-subagents inheritance code.",
    "Read the recorded live installer and main-session evidence. Git status was clean."
  ],
  "residualRisks": [
    "No fresh filesystem or Pi live run was performed in the read-only review.",
    "Symlink, permission and concurrent-write effects were assessed from the code. The supplied live log does not cover them."
  ],
  "noStagedFiles": true,
  "diffSummary": "Adds the layout guideline, a managed Pi context update, rule and index changes, and recorded live evidence.",
  "reviewFindings": [
    "High: tools/extensions/install.mjs:63 — isolated workers can miss the guideline.",
    "Medium: tools/extensions/install.mjs:30 — Pi profile and context precedence can bypass or displace existing context.",
    "Medium: tools/extensions/install.mjs:80 — predictable temporary path and permission regression.",
    "Medium: tools/extensions/install.mjs:81 — replacement breaks symlinks.",
    "Medium: tools/extensions/install.mjs:56 — inline marker pairs can delete user text.",
    "Medium: skills/review-loop/SKILL.md:55 — standard reviewer prompt omits the layout check.",
    "Low: tools/extensions/install.mjs:79 — trailing whitespace, CRLF and redundant rewrites.",
    "Low: docs/rules.md:66 — the live weekly reminder omits layout.",
    "Low: docs/writing.md:22 — comparison-table requirement conflicts with the pane template.",
    "Low: docs/writing.md:3 and .scratch/coach/task-layout-guideline.md:5 — openings delay the point.",
    "Low: .scratch/coach/layout-live.sh:19 — replacement and failure evidence is incomplete."
  ],
  "manualNotes": "Completed one read-only review pass. Returned the complete review in this response for persistence at the configured path."
}
```