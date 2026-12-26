import test from "node:test";
import assert from "node:assert/strict";
import { pickRound, seeded, overlap } from "../js/pick.js";
import { qid } from "../js/seen.js";
import { GAMES, loadAll } from "../js/games.js";
await loadAll();

const Q = (q, d, ...a) => ({ q, d, a: a.map(x => [x, x, 1, []]) });
const own = (i, n = 6) => Array.from({ length: n }, (_, k) => `r${i}-${k}`);

test("open questions first, played ones last, easy before hard", () => {
  const Qs = [0, 2, 1, 0, 0, 2, 0].map((d, i) => Q("س" + i, d, ...own(i)));
  let r = pickRound(Qs, 4);
  assert.deepEqual([...r.order].sort(), [0, 3, 4, 6]); assert.equal(r.reset, false);
  r = pickRound(Qs, 4, { seen: new Set([0, 3].map(i => qid("س" + i))) });
  assert.deepEqual(r.order.slice(0, 2).sort(), [4, 6]); assert.equal(r.order[2], 2); assert.equal(r.reset, false);
  r = pickRound(Qs, 4, { seen: new Set([0, 1, 2, 3, 4].map(i => qid("س" + i))) });
  assert.ok(r.order.includes(5) && r.order.includes(6)); assert.equal(r.reset, true); assert.equal(r.order.length, 4);
});
test("two questions with the same answers do not meet, unless there is nothing else", () => {
  const Qs = [Q("أ", 0, ...own(1)), Q("ب", 0, ...own(1)), Q("ج", 2, ...own(2))];
  for (let i = 0; i < 20; i++) assert.ok(pickRound(Qs, 2).order.includes(2));
  assert.equal(pickRound(Qs, 3).order.length, 3);
});
test("short lists are never asked, and a seed gives everyone the same round", () => {
  const Qs = Array.from({ length: 30 }, (_, i) => Q("س" + i, i % 3, ...own(i, i % 4 ? 6 : 3)));
  const a = pickRound(Qs, 9, { rnd: seeded("2026-12-26") }), b = pickRound(Qs, 9, { rnd: seeded("2026-12-26") }), c = pickRound(Qs, 9, { rnd: seeded("2026-12-27") });
  assert.deepEqual(a, b); assert.notDeepEqual(a, c); assert.ok(a.order.every(i => Qs[i].a.length >= 5));
});
test("every work: a first round is full, varied and easy to start", () => {
  for (const g of Object.values(GAMES)) { if (g.mode === "sync") continue;
    for (let k = 0; k < 3; k++) { const { order } = pickRound(g.questions, 9); assert.equal(order.length, 9, g.id); assert.equal(new Set(order).size, 9);
      assert.ok(g.questions[order[0]].d === 0, `${g.id}: starts with a hard one`);
      for (const i of order) for (const j of order) if (i < j) assert.ok(overlap(g.questions[i], g.questions[j]) <= .6, `${g.id}: «${g.questions[i].q}» and «${g.questions[j].q}»`); } }
});
