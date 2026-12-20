import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I'm out of office until Monday, currently answering emails only in my dreams, where I also approve budgets and fix printers by nodding.";
const MAX_CHARS = 200;

const problems: string[] = [];
const check = (ok: boolean, message: string): void => {
  if (!ok) problems.push(message);
};

check(LINE.length <= MAX_CHARS, `too long: ${LINE.length} > ${MAX_CHARS}`);
check(LINE.length >= 80, `suspiciously short: ${LINE.length} chars`);
check(!LINE.includes("\r") && !LINE.includes("\n"), "must be a single line");
check(/^[\x20-\x7E]+$/.test(LINE), "must be printable ASCII only");
check(!/^\s|\s$/.test(LINE), "must not have edge whitespace");

const wordTotal = LINE.trim().split(/\s+/).length;
check(wordTotal >= 16 && wordTotal <= 30, `word total ${wordTotal} outside 16-30`);

const lower = LINE.toLowerCase();
for (const needed of ["out of office", "monday", "emails", "dreams", "printers"]) {
  check(lower.includes(needed), `autoreply is missing "${needed}"`);
}

for (const stock of ["as an ai", "delve", "circle back", "synergy", "per my last email"]) {
  check(!lower.includes(stock), `autoreply uses banned stock phrase "${stock}"`);
}

// One sentence only: a lone terminal period, no other sentence punctuation.
check(LINE.endsWith("."), "must end with a period");
check(LINE.indexOf(".") === LINE.length - 1, "period may only appear at the very end");
check(!LINE.includes("!") && !LINE.includes("?"), "no exclamation or question marks allowed");

// Jokes land in order: absence, dream inbox, dream printer repair.
check(LINE.startsWith("I'm out of office until Monday,"), "must open with the absence window");
check((LINE.match(/,/g) ?? []).length === 2, "expected exactly two commas");
const dreamsPos = lower.indexOf("in my dreams");
const budgetsPos = lower.indexOf("approve budgets");
const printersPos = lower.indexOf("fix printers");
check(dreamsPos > 0 && dreamsPos < budgetsPos, "dreams must come before budget approval");
check(budgetsPos < printersPos, "budget approval must come before printer repair");
check(LINE.endsWith("by nodding."), "must close on the nodding punchline");
check(!LINE.includes("  "), "must not contain double spaces");
check(LINE.includes("until Monday,"), "Monday must be capitalised after 'until'");
check(!/https?:|www\.|@/.test(LINE), "autoreply must not contain links or handles");

if (problems.length > 0) {
  throw new Error(`ooo-autoreply checks failed:\n- ${problems.join("\n- ")}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) throw new Error("MAKEFUN_OUTPUT_DIR environment variable is required");

mkdirSync(outDir, { recursive: true });
const body = `${LINE}\n`;
const target = join(outDir, "entry.txt");
writeFileSync(target, body, "utf8");

const saved = readFileSync(target);
if (!saved.equals(Buffer.from(body, "utf8"))) {
  throw new Error("read-back of entry.txt differs byte-for-byte from what was written");
}
const savedText = saved.toString("utf8");
if (!savedText.endsWith("\n") || savedText.endsWith("\n\n")) {
  throw new Error("entry.txt must finish with exactly one trailing newline");
}
if (savedText.slice(0, -1).includes("\n")) {
  throw new Error("entry.txt must hold exactly one line");
}

process.stdout.write(body);
