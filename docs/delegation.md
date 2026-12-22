# Delegation: the paragraph every agent sees on every turn

The section between the two markers below sums up the delegation rule of [rules.md](rules.md), Team mechanics, "A seat delegates its work to subagents (experimental, from 22 Dec 2026)", for every turn of every agent.

**Why it is here:** a seat reads rules.md only when its session starts, while the `subagent` tool's description, in every turn, says to delegate only when the operator asked (task 428; CO-Q362, the user, "yes", 22 Dec 2026 19:31 UTC).

**How agents see it:** `tools/extensions/install.mjs` copies the section into Pi's global context file, `~/.pi/agent/AGENTS.md`, beside the layout guideline of [writing.md](writing.md), the same way.

**Keep it short:** every word between the markers is sent to the model with each turn of every session and subagent. It changes with the rule, and is reviewed with it on 5 Jan 2027.

<!-- agentic_workflow:delegation:start -->
## Delegating to subagents (experimental)

**Who:** every seat and the lead. The operator has asked you to delegate, as this section says.

**The test:** hand to a subagent any task you expect to keep you busy for more than 30 s of wall-clock time. A guess that runs long goes out at its next step.

**You keep:**
- questions to the operator;
- gos, and production steps with no undo;
- the merge into `integration`, and the push;
- your check before a push;
- replies to seats.

**A subagent** delegates only to run parts of its task in parallel, one level deep.

**Experimental:** from 22 Dec 2026, reviewed on 5 Jan 2027.

**The full rule:** `rules.md`, Team mechanics, "A seat delegates its work to subagents (experimental, from 22 Dec 2026)".
<!-- agentic_workflow:delegation:end -->
