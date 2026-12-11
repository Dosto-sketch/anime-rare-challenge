// Turns estimate lines into data-src/ai/<id>.json.   node scripts/save-estimates.mjs <id> <lines file>
// A line: "<question number> <pct> <pct> …", one pct per answer in the order list-questions.mjs printed.
// Saved by question text and answer English name, so the estimates survive questions being added or removed.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [id, file] = process.argv.slice(2);
const { QUESTIONS } = await import(pathToFileURL(`js/data/${id}.js`).href);
const out = `data-src/ai/${id}.json`, est = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
let n = 0;
for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  const nums = line.trim().split(/[\s,:]+/).filter(Boolean).map(Number);
  if (nums.length < 2 || nums.some(x => !Number.isFinite(x))) continue;
  const [qi, ...p] = nums, Q = QUESTIONS[qi];
  if (!Q) throw new Error(`no question ${qi}`);
  if (p.length !== Q.a.length) throw new Error(`question ${qi} (${Q.q}): ${Q.a.length} answers, ${p.length} numbers`);
  est[Q.q] = Object.fromEntries(Q.a.map((a, i) => [a[1], Math.max(0.5, p[i])]));
  n++;
}
writeFileSync(out, JSON.stringify(est, null, 0).replace(/},"/g, '},\n"') + "\n");
console.log(`${id}: saved ${n} questions (${Object.keys(est).length} in the file, of ${QUESTIONS.length})`);
