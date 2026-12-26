#!/usr/bin/env node
// Tests for tools/extensions/open-questions.ts's tabFor: the tab colour a
// reply's last STATUS line asks for (docs/rules.md, Team mechanics, "The tab").
// The tab itself is checked live, on a tmux server of its own.
//
// Run: node tests/open-questions/run.mjs
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const { tabFor } = await import(pathToFileURL(join(here, "../../tools/extensions/open-questions.ts")).href);

let failed = 0;
let ran = 0;
const expect = (name, got, want) => {
	ran++;
	if (got !== want) {
		console.log(`FAIL ${name}:\n  got:  ${JSON.stringify(got)}\n  want: ${JSON.stringify(want)}`);
		failed++;
	}
};

expect("blocked, no open question", tabFor("Stuck.\nSTATUS seat=coach state=blocked open=0"), "high");
expect("blocked, low questions open", tabFor("Stuck.\nSTATUS seat=coach state=blocked open=2 worst=low"), "high");
expect("idle", tabFor("Done.\nSTATUS seat=coach state=idle open=0"), "green");
expect("waiting on the operator", tabFor("Asked.\nSTATUS seat=coach state=waiting-for-PM for=PM open=1 worst=medium"), "medium");
expect("no STATUS line", tabFor("Working on it."), undefined);

console.log(failed ? `${failed} of ${ran} cases failed` : `all ${ran} cases passed`);
process.exit(failed ? 1 : 0);
