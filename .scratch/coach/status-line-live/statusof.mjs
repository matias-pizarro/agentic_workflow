// statusOf's line field on real reply shapes: plain, indented, in backticks,
// two lines (the last wins), and none. Run: node statusof.mjs <open-questions.ts>
const { statusOf } = await import(process.argv[2]);
const cases = [
	["plain", "text\n\nSTATUS seat=a state=idle open=0 pointer=abc", "STATUS seat=a state=idle open=0 pointer=abc"],
	["indented", "x\n  STATUS seat=a state=idle open=0", "STATUS seat=a state=idle open=0"],
	["backticks", "x\n`STATUS seat=a state=waiting-for-PM for=PM open=2 worst=low ask=\"CO-Q1\"`", "STATUS seat=a state=waiting-for-PM for=PM open=2 worst=low ask=\"CO-Q1\""],
	["a literal backtick at the end, unwrapped", "x\nSTATUS seat=a state=idle open=0 pointer=ref`", "STATUS seat=a state=idle open=0 pointer=ref`"],
	["last wins", "STATUS seat=a state=working open=1 worst=high\nmore\nSTATUS seat=a state=done open=0", "STATUS seat=a state=done open=0"],
	["none", "no line here", undefined],
];
let fails = 0;
for (const [name, reply, want] of cases) {
	const got = statusOf(reply)?.line;
	const ok = got === want;
	if (!ok) fails++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${JSON.stringify(got)}`);
}
process.exit(fails ? 1 : 0);
