// The answers players reported as missing: node scripts/reports.mjs [--all] [--dev]
// Prints those after the last reviewed one. When they are dealt with: node scripts/reports.mjs --done <number>
import fs from "node:fs";
import { API, NS, h } from "../js/stats.js";
import { decode } from "../js/report.js";
import { GAMES, loadAll } from "../js/games.js";
import { findAnswer, prepGame } from "../js/match.js";

const FILE = new URL("../data-src/reports.json", import.meta.url), args = process.argv.slice(2);
if (args[0] === "--done") { if (!(+args[1] >= 0)) throw new Error("--done <number>"); fs.writeFileSync(FILE, JSON.stringify({ reviewed: +args[1] }) + "\n"); process.exit(); }
const ns = args.includes("--dev") ? "oddo-quiz-dev" : NS;
const reviewed = args.includes("--all") || args.includes("--dev") || !fs.existsSync(FILE) ? 0 : JSON.parse(fs.readFileSync(FILE, "utf8")).reviewed;

async function get(key) {
  for (;;) {
    const r = await fetch(`${API}/get/${ns}/${key}`);
    if (r.status === 429) { await new Promise(s => setTimeout(s, 3000)); continue; }
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`${key}: ${r.status}`);
    return (await r.json()).value;
  }
}

await loadAll();
for (const G of Object.values(GAMES)) if (G.questions && !G.mode) prepGame(G);
const total = await get("rep") || 0, groups = new Map();
console.log(`${total} reports, ${Math.max(0, total - reviewed)} new`);
for (let n = reviewed + 1; n <= total; n++) {
  const nums = [];
  for (let v; nums.length < 20 && (v = await get(`rep-${n}-${nums.length}`)) !== null;) nums.push(v);
  const r = decode(nums);
  if (!r) { console.log(`#${n}: incomplete`); continue; }
  const G = GAMES[r.game], Q = G?.questions?.find(q => h(q.q) === r.q);
  const key = `${G?.name || r.game} (${r.game}) | ${Q?.q || "question changed since: " + r.q}`;
  const g = groups.get(key) || groups.set(key, new Map()).get(key);
  for (const t of r.texts) { const e = g.get(t) || { n: 0, ok: Q && findAnswer(Q, t) >= 0 }; e.n++; g.set(t, e); }
}
for (const [key, g] of groups) {
  console.log("\n" + key);
  for (const [t, e] of [...g].sort((a, b) => b[1].n - a[1].n)) console.log(`  ${e.n}× ${t}${e.ok ? "  (accepted now)" : ""}`);
}
