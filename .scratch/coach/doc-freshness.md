# How librarian keeps the documentation fresh as other seats change the ground truth

Research for CS-Q104 (Ceremony: research (the operator, "yes to all", 27 Nov 2026 21:38)), by coach, 27 Nov 2026 ~21:50. The operator's contract for librarian (librarian pane, 27 Nov 21:29): "accountable for the freshness of documentation as other seats modify the ground truth. The librarian does not write for them but keeps them honest and up to date".

## Answer

A doc goes stale when a merge changes a fact the doc states without changing the doc. Today nothing connects the two: librarian learns of a change only when someone asks it to look. In the case below, a stale overview stood for six days. The mechanism I recommend has three parts, cheapest first:

1. **A gate at merge (the main part).** `merge-ready` lists the docs that state what the diff changes: names, addresses, ports and interfaces removed or renamed, found by grep across every doc tree. The lead's authorisation waits on librarian's doc check whenever that list is not empty, or the diff touches `infra/`, `lib/`, `scripts/`, `docs/adr/`, `CONSTANTS.md` or `COMPONENTS.md`. A stale or false statement is a finding against the owner's merge. The owner fixes it, or the operator backlogs it. Librarian writes none of it.
2. **A push from Architecture.** When a change to CONSTANTS, an ADR or COMPONENTS.md merges, architect sends librarian the names and addresses it changed, so librarian can grep the pages that state them, including the playbook's own pages that restate src.
3. **A weekly drift read by librarian.** It compares the overview and the components' pages against CONSTANTS and the live inventory (the read-only catalog token). Each stale line goes to its owner as a Vikunja task with a date. A builder that is off is rolled on by the lead (rule 16).

What changes:
- **rules.md rule 16:** one sentence in the Coordinators bullet.
- **rules.md rule 9:** the lead's authorisation names librarian's doc check when the gate fires.
- **`tools/merge-ready`:** a warning listing the docs to check (no exit change).
- **src's `lib/check_docs`:** no change. It checks structure (links, the nav) and cannot judge facts.

Proposed rule-16 sentence, after "...and glossaries)": "Docs keeps what is written current without writing it: a merge that changes a fact a doc states waits on Docs' check, which holds the merge until the doc's owner fixes it or the operator backlogs it; Docs also reads the docs against the sources of truth weekly and sends each stale line to its owner."

## What happens today

- **How librarian learns of a change.** Only by pull: a lead's relay ("src integration X touches Y: re-import") or a request for a doc check (librarian, 27 Nov 21:47; architect, 21:47). The playbook has been re-imported from src 78 times since 15 Nov (`git log` of prod-playbook, `chore: import src at`), each time on a relay. Nothing fires on a merge to integration.
- **The checks that exist look at form, not facts:**
  - PA-Q39, the README's four parts (src `infra/CONSTANTS.md` "Documentation": "A README missing a part is a cross-seat finding: the component's merge waits on the user's answer"). It has been librarian's since 26 Nov, run only on request, before a production merge (librarian, 21:47).
  - Architect's fit check: names, labels, addresses, interfaces and shared-lib callers against CONSTANTS, the ADRs and COMPONENTS.md (architect, 21:47).
  - src's `lib/check_docs`, the strict build at every commit: links and nav only.
  - rule 16's roll-off: a builder leaves its README current, and nothing checks it.
- **The case that prompted this.** Caddy left the bastion and port 80 closed on 21 Nov (CONSTANTS "Exposure"; `.pa-review/constants-exposure-80-2026-11-21.md`). The playbook's overview, its platform diagram, the Vikunja README and three runbooks went on describing the old production, with vikunja-server, Caddy and port 80, until librarian's sweep of 27 Nov (LB-Q3 to LB-Q8). That is six days. Every page was accurate when it merged. The cutover and the retirement merged without touching them. The stale tunnel name `prod-mlp` in `docs/processes/deploy-a-component.md` was fixed the same day (f647883, LB-Q2).
- **Docs in the same directory as the code are current.** Measured on src integration 46be7bb1: in every `infra/<component>/`, the README's last commit comes after the rest of the directory's, apart from three diagram-only commits (vikunja 6129c890 and 68984fe3; sandbox-hosts cd92c464, a comment). So the same-directory case is not where freshness breaks. It breaks where a page restates a fact owned somewhere else: the playbook's own pages, the overview, and cross-component diagrams.
- **What librarian may require of an owner, today.** Hold a merge on a gap found in a requested check, send fix-now items, and send owners their stale lines (156 lines in `/agents/sessions/freebsd/sandbox/prod-playbook-work/renders/lb-q6/owners-history-lines.txt`). Missing: a deadline or a hold on a stale doc found outside a merge (librarian, 21:47).

## The options weighed

Measured against the case above (six days stale):

- **(a) The gate at merge: merge-ready lists the docs that state what the diff changes, and the lead's authorisation names librarian's check.** It would have caught the cutover: the merge that removed Caddy changed the names and ports the overview states. Effort: low. merge-ready gains a warning, a grep of the removed tokens (`git diff -U0` minus-lines: host names, addresses, ports, interface names) over each doc tree, about 20 lines and a test; rule 9 gains a clause. Tradeoff: every infra merge waits on one more seat. A grep misses a fact stated in other words, such as "the old server".
- **(b) A trigger on each merge to integration: a hook or cron sends librarian the merged diff's paths.** It catches the same case one step later, after the merge, so the stale page is live until the owner fixes it. Effort: low. Tradeoff: it adds a message per merge for librarian to read. Without (a), a finding has nothing to hold.
- **(c) Architect pushes changed facts to librarian.** It covers changes to the sources of truth (CONSTANTS, ADRs), which (a)'s grep of a diff sees only as text. Effort: very low, a habit written in rule 16. Tradeoff: it depends on the habit.
- **(d) A weekly drift read by librarian against CONSTANTS and the live inventory.** It catches what (a) to (c) miss, a fact changed outside git (a host renamed by hand, a tunnel down), within a week. Effort: low, a recurring read through `cron-pickup`. Tradeoff: up to seven days stale.
- **(e) The doc check as a hard gate in `lib/check_docs`.** Rejected: a build cannot know which facts are true, and a fact check per commit would block every commit.

➡️ (a), (c) and (d). (b) only if (a) is not taken.

## Sources

- The operator's words: librarian pane 27 Nov 21:29, recorded in `/agents/sessions/freebsd/sandbox/prod-playbook/.scratch/prod-playbook/perimeter.md` (LB-Q5) and `/agents/sessions/freebsd/sandbox/wiki/decision-team-shape.md` (27 Nov 21:29 line).
- Librarian's and architect's views, their reports to coach, 27 Nov 21:47.
- src integration 46be7bb1: `infra/CONSTANTS.md` "Documentation" and "Exposure", `lib/check_docs`, `.pre-commit-config.yaml` (`docs-build`); the per-component commit counts above, from `git log` and `git rev-list --count`.
- prod-playbook main e927b99: `docs-site/mkdocs.yml` (`src_commit`, PP-Q7), the import commits, f647883.
- agentic_workflow v2.19.0: `docs/rules.md` rules 9 and 16, `tools/merge-ready`.
