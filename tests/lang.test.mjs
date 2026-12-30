// The English of the site: nothing is left in Arabic, and what a player types in English is understood.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { GAMES, loadAll } from "../js/games.js";
import { prepGame, findAnswer } from "../js/match.js";
import { UI, CTX } from "../js/en/core.js";
import { FAME } from "../js/fame.js";

const AR = /[\u0600-\u06ff]/;
await loadAll(); const all = Object.values(GAMES); all.forEach(prepGame);

test("every question of every work has its English, with no Arabic letters in it", async () => {
  const bad = [];
  for (const g of all) { const { Q } = await import(`../js/en/q/${g.id}.js`); for (const x of g.questions) if (!Q[x.q] || AR.test(Q[x.q]) || x.word && (!Q[x.word] || AR.test(Q[x.word]))) bad.push(`${g.id}: ${x.q}`); }
  assert.deepEqual(bad, []);
});

test("every answer has an English name, and no two answers of a question share one", () => {
  const none = [], twice = [];
  for (const g of all) for (const x of g.questions) {
    const seen = new Map();
    for (const a of x.a) { const e = a[4] || a[1]; if (AR.test(e)) none.push(`${g.id}: ${a[0]}`); if (a[4] && seen.has(e.toLowerCase())) twice.push(`${g.id} ${x.q}: ${seen.get(e.toLowerCase())} / ${a[0]} = ${e}`); seen.set(e.toLowerCase(), a[0]); }
  }
  assert.deepEqual(none, []); assert.deepEqual(twice, []);
});

test("the site, the rules, the small decks and the names in «مين الأشهر؟» are all in English", () => {
  const bad = Object.entries(UI).filter(([, e]) => typeof e !== "string" || !e || AR.test(e)).map(([a]) => a);
  for (const [q, c] of Object.entries(CTX)) for (const [a, e] of Object.entries(c.a)) if (!e || AR.test(e)) bad.push(`${q}: ${a}`);
  for (const F of Object.values(FAME)) { if (!UI[F.ask]) bad.push(F.ask); for (const [n] of F.l) if (!UI[n]) bad.push(n); }
  assert.deepEqual(bad, []);
});

test("the English of an answer finds that answer, also without its «the» or what is in brackets", () => {
  const bad = [];
  for (const g of all) for (const x of g.questions) x.a.forEach((a, i) => { if (a[4] && findAnswer(x, a[4]) !== i) bad.push(`${g.id} ${x.q}: ${a[4]} -> ${x.a[findAnswer(x, a[4])]?.[0]}`); });
  assert.deepEqual(bad, []);
  const say = (id, q, t) => { const x = GAMES[id].questions.find(x => x.q.includes(q)), i = findAnswer(x, t); return i < 0 ? null : x.a[i][0]; };
  assert.equal(say("travel", "داخل المطار", "pharmacy"), "الصيدلية");
  assert.equal(say("prophets", "نبي ورد اسمه", "jonah"), "يونس");
});
