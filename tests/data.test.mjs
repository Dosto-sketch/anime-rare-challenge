// Question bank sanity checks: run with `npm test`.
import test from "node:test";
import assert from "node:assert/strict";
import { GAMES, loadAll } from "../js/games.js";
await loadAll();
import { norm } from "../js/match.js";

for (const g of Object.values(GAMES).filter(g => !g.mode)) test(`${g.id}: question bank is well formed`, () => {
  assert.ok(g.questions.length >= 9, "needs at least 9 questions for one game");
  const seen = new Set();
  g.questions.forEach((Q, qi) => {
    assert.ok(!seen.has(Q.q), `Q${qi} repeats another question`); seen.add(Q.q);
    assert.ok(Q.a.length >= 2, `Q${qi} has fewer than 2 answers`);
    const sum = Q.a.reduce((s, a) => s + a[2], 0);
    assert.equal(sum, 100, `Q${qi} pick rates add up to ${sum}, not 100`);
    const owner = new Map();
    Q.a.forEach((a, ai) => {
      assert.ok(Number.isInteger(a[2]) && a[2] >= 1 && a[2] <= 99, `Q${qi} ${a[1]}: pick rate ${a[2]}`);
      assert.ok(Array.isArray(a[3]), `Q${qi} ${a[1]}: aliases missing`);
      for (const w of [a[0], a[1], ...a[3]]) {
        const n = norm(w);
        assert.ok(!owner.has(n) || owner.get(n) === ai, `Q${qi}: «${w}» is listed under two answers (${Q.a[owner.get(n)]?.[1]} and ${a[1]})`);
        owner.set(n, ai);
      }
    });
  });
});

test("sync: the same-word game has enough distinct words", () => {
  const g = GAMES.sync;
  assert.ok(g.questions.length >= 9);
  assert.equal(new Set(g.questions.map(q => q.word)).size, g.questions.length);
  assert.equal(g.count, g.questions.length, "count in games.js matches the word list");
});
