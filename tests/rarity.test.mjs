import { test } from "node:test";
import assert from "node:assert/strict";
import { pointsOf, blend, cleanRates, PRIOR_WEIGHT } from "../js/rarity.js";

const prior = [60, 30, 9, 1];
test("no real picks: our estimate as is", () => {
  assert.deepEqual(blend(prior, null), prior);
  assert.deepEqual(blend(prior, [0, 0, 0, 0]), prior);
  assert.deepEqual(blend(prior, [1, 2]), prior); // wrong length
});
test("a few picks barely move it", () => {
  const r = blend(prior, [0, 0, 0, 1]); // one player picked the rarest
  assert.ok(r[3] <= 5 && r[3] > 1, String(r));
});
test("many picks: players decide", () => {
  const r = blend(prior, [50, 50, 50, 1350]); // the "rare" one is what everyone says
  assert.ok(r[3] >= 80, String(r));
  assert.ok(r[0] < 10, String(r));
});
test("a handful of picks does not turn the order around", () => {
  const r = blend([40, 30, 20, 10], [0, 0, 0, 5]);
  assert.deepEqual([...r].sort((a, b) => b - a), r);
});
test("always .05 to 99", () => {
  const r = blend([99, 1], [100000, 0]);
  assert.ok(r.every(x => x >= .05 && x <= 99), String(r));
});
test("weight is the size of our estimate in players", () => {
  const r = blend([50, 50], [PRIOR_WEIGHT, 0]);
  assert.deepEqual(r, [75, 25]);
});
test("rates from a room are checked", () => {
  assert.deepEqual(cleanRates([5, 95], 2), [5, 95]);
  assert.equal(cleanRates([0, 100], 2), null);
  assert.deepEqual(cleanRates([5.5, 94], 2), [5.5, 94]);
  assert.equal(cleanRates([NaN, 94], 2), null);
  assert.equal(cleanRates([.01, 94], 2), null);
  assert.equal(cleanRates([5], 2), null);
  assert.equal(cleanRates("x", 2), null);
});

test("points: the favourite of a question is common, its rarest answers are worth the most", () => {
  const hxh = [20, 20, 15, 15, 12, 8, 6, 4];
  assert.equal(pointsOf(20, hxh), 10);
  assert.equal(pointsOf(4, hxh), 82);
  const flat = [12, 11, 11, 10, 10, 10, 9, 9, 9, 9];
  assert.ok(pointsOf(9, flat) < 40, "a flat question has no rare answer"); // not "everything is rare"
  assert.equal(pointsOf(1, [99, 1]), 99);
});
test("points: in a long list only the last answers are legendary", () => {
  const long = Array.from({ length: 50 }, (_, i) => 100 / (i + 1.5) ** 1.1), p = long.map(x => pointsOf(x, long));
  const n = p.filter(x => x >= 93).length;
  assert.ok(n >= 3 && n <= 7, `${n} legendary of 50`);
  assert.ok(p.every((x, i) => !i || x >= p[i - 1]), "a rarer answer is never worth less");
});
test("every real question: few legendary answers, and a long one always has some", async () => {
  const { GAMES, loadAll } = await import("../js/games.js"); await loadAll();
  for (const g of Object.values(GAMES)) if (!g.mode) g.questions.forEach(Q => {
    const f = Q.a.map(a => a[2]), n = f.filter(x => pointsOf(x, f) >= 93).length;
    assert.ok(n <= Math.ceil(f.length * .2), `${g.id} «${Q.q}»: ${n} legendary of ${f.length}`);
    if (f.length >= 20) assert.ok(Math.max(...f.map(x => pointsOf(x, f))) >= 90, `${g.id} «${Q.q}»: nothing rare`);
  });
});
