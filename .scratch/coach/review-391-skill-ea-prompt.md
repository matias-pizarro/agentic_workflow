# Review: the playbook names the skill `ea`, upstream's new name for `chief-of-staff` (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/chore/391-skill-ea` (read only).

**The diff:**

- **Committed:** `git -C <repo> diff 31a6f1c 2a0a1c5`
- **Held for the user's look at the render (rule 9), not committed:** `/shared/agentic-workflow/files/coach/391-live/diagram.patch` (the kickoff diagram's source and its SVG)

**The brief (Vikunja task 391, `script`; CO-Q316 (a), the user):**

- **Why:** upstream `mattpocock/skills@4cf254e` (15 Dec 2026) renamed `skills/in-progress/chief-of-staff` to `ea`. Only the skill's name, description and opening changed. `npx skills add mattpocock/skills --skill chief-of-staff` now fails on a fresh host.
- **The change:** every place the playbook installs or loads the skill names `ea`:
    - the install line in the kickoff diagram (`docs/kickoff-setup.reladraw` and its SVG);
    - `/skill:ea` in `docs/kickoff.md`, step 9;
    - `docs/index.md`'s team table;
    - the lead's refresh prompt in `tools/team.sh`.
- **Kept on purpose:** "chief of staff" as the playbook's name for the lead's role (`team.sh`'s header and seat prompt, `tools/prompts/open-questions.md`). The selftest's check at `tools/team.sh:1673` greps the lead's refresh prompt for "chief of staff".
- **Not in scope:** `CHANGELOG.md` history; the wiki; src's `skills-lock.json` (another seat's).

**Weigh as findings, beside gaps:**

- **Spec:** every place the playbook installs or loads the skill by name now says `ea` (search the whole repo, `.scratch` and `CHANGELOG.md` aside); nothing built beyond it.
- **Over-build:** anything here a simpler change makes unnecessary. Name what to delete.
- **Correctness:** the `printf` format string on `tools/team.sh:893` still has the same `%s` count and quoting; the prompt still contains "chief of staff".
- **Impact:** rate each finding high, medium or low, by what goes wrong for a new lead, or for the operator following the kickoff.
- **Layout and names:** `docs/writing.md`.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 200 words. If there are none, say so. Write nothing to disk.
