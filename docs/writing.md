# Writing: layout that shows structure, names that say what they hold

Text agents write for people shows its structure at a first glance, before anyone reads a word, and the code they write names each thing in whole words. Rule 17 of [rules.md](rules.md) points here.

**How agents see it:** the section between the two markers below is copied by `tools/extensions/install.mjs` into Pi's global context file, `~/.pi/agent/AGENTS.md`.
- Pi puts that file in every session's system prompt.
- `install.mjs` also sets pi-subagents' `subagents.defaultInheritGlobalContext`, so workers and subagents get it too.
- Pi takes one context file per directory. An `AGENTS.override.md`, `AGENTS.MD`, `CLAUDE.md` or `CLAUDE.MD` in `~/.pi/agent` would hide `AGENTS.md`, and `install.mjs` warns if it finds one.

**Keep it short:** the block sits in every agent's system prompt, so all of it, about 700 tokens since 5 Dec 2026, is sent to the model with each turn of every session, worker and subagent, and each word added there is paid for on every turn (the operator, CO-Q51, 1 Dec 2026 19:34). The example below the markers stays here only.

<!-- agentic_workflow:writing:start -->
## Layout of what you write

**Applies to:** every text you write for people to read: docs, briefs, findings, notes, wiki pages, handoffs, reports written to a file, questions in a pane, Vikunja task bodies and comments.

**Messages:** a `team.sh` send or report, and so every Zulip message, follows this layout too. Anything longer than a screen is written as a page and named by its path.

**A prescribed format comes first:** where a template or a rule fixes a layout (the `/open-questions` template, rule 6's question blocks, STATUS lines, commit subjects), follow it.

**The test:** open the rendered page (`md-html`) and look at it without reading. Its headings, list shapes and bold labels alone should show what the parts are and how they nest. If they don't, restructure before committing.

1. **The point first.** The first line under the title says the conclusion, the decision asked or what the reader must do. Context comes after.
2. **Headings for parts a reader jumps between.** A text longer than three short paragraphs gets `##` sections, named for what they hold ("Where the work comes from", not "Details").
3. **Short paragraphs.** One idea per paragraph, at most about four sentences.
4. **Lists for parallel items.** Three or more items of one kind (steps, options, conditions, files, findings) form a list, never a sentence chained with semicolons. Numbered when order matters or the items are cited by number; bullets otherwise.
5. **Bold labels when items differ in kind.** Start each bullet with its label (**Tier:**, **Branches:**, **Tests:**), so the eye can scan the labels down the left edge.
6. **Nesting shows hierarchy.** A sub-point is indented under its parent, two levels at most. Deeper than that becomes a section of its own.
7. **Tables for comparisons.** Items compared on the same two or more attributes (options against effort and impact, files against state) form a table.
8. **Code formatting for what is typed.** Names, paths and identifiers go in `code`. Each command to run goes in its own block, so it can be copied whole.
9. **No walls.** No paragraph, bullet or table cell runs past about five lines on screen. Split it, or move the detail into a sub-list.
10. **Changes as before and after.** A change you show the operator (a diff to read, a ready report's evidence, a review's subject) is a page: under each file's name, each changed passage as it read before and as it reads after. Make it with `<root>/agentic_workflow/tools/diff-page <repo> <base> <head> <title> <out.md> [<path>…]`, then `md-html`, and name the page. Patch text (`@@`, `+` and `-` lines) is for tools.
11. **Clarity and readability over conciseness:** whole sentences with verbs, several where one would crowd. Express structure, use lists. Rewrite only what crowds: a clear sentence that already has its verb stays as it is, passive included.

## Names in code

**Applies to:** every script, function, command line and code block you write, in a file or in a doc, and every environment variable you introduce.

**Spell names out:** name each variable, parameter, function and file for what it holds or does, in whole words: `machine`, `backup_dir`, `key_dir`, `server`, `remove_worktree`. Abbreviations every reader knows (`dir`, `id`, `tmp`, `url`) count as whole words.

**Single letters** are for a numeric loop counter (`i`, `j`) alone.

**The test:** a reader shown one line alone knows what each name in it holds.
<!-- agentic_workflow:writing:end -->

## Example

The model is a team's goal draft before and after its revision (sandbox-host, 29 Nov 2026). Before, the whole goal was one quoted paragraph of 14 sentences. After, it had four headings, short paragraphs, and bullets with bold labels.

Before, one block:

> Each ticket's tier is the user's choice (rule 1). Each ticket is one branch off agentic_workflow's `integration`, pushed as `sb/<ticket>`. Its extensions are tested in a throwaway `PI_CODING_AGENT_DIR`, never in the team's own `~/.pi/agent`. Each branch is proven live before review. Its questions use the prefix `SB-`.

After:

> - **Tier:** each ticket's tier is the user's choice (rule 1).
> - **Branches:** one branch per ticket, off `integration`, pushed as `sb/<ticket>`.
> - **Tests:** extensions in a throwaway `PI_CODING_AGENT_DIR`; each branch proven live before review.
> - **Questions:** under the prefix `SB-`.
