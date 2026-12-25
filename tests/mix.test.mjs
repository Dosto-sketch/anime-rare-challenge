// A gathering plays only the games and the sections that were chosen.
import test from "node:test";
import assert from "node:assert/strict";
import { GAMES } from "../js/games.js";

globalThis.addEventListener ||= () => {}; globalThis.document ||= { addEventListener() {} }; // table.js listens to the page as it loads
const { planOf, mixThemes, KINDS } = await import("../js/table.js");

test("only chosen games, chosen sections and chosen works are played", () => {
  const m = { kinds: ["bomb", "who", "fame"], cats: ["anime", "food"], works: ["op", "hxh"], n: 8 };
  for (let i = 0; i < 50; i++) {
    const plan = planOf(m, 4); assert.equal(plan.length, 8);
    for (const [j, p] of plan.entries()) {
      assert.ok(m.kinds.includes(p.kind)); assert.ok(["op", "hxh"].includes(p.theme) || GAMES[p.theme].cat === "food", p.theme);
      if (j) assert.notEqual(p.kind, plan[j - 1].kind);
    }
    assert.equal(new Set(plan.slice(0, 3).map(p => p.kind)).size, 3); // each once before any repeats
    assert.ok(plan.some(p => GAMES[p.theme].cat === "food") && plan.some(p => GAMES[p.theme].cat === "anime"));
  }
});
test("a game with too few players or nothing in the sections is left out", () => {
  assert.deepEqual([...new Set(planOf({ kinds: ["mafia", "bid"], cats: ["sports"], works: [], n: 3 }, 2).map(p => p.kind))], ["bid"]);
  assert.deepEqual(mixThemes("fib", { cats: ["sports"], works: [] }), []);
  assert.deepEqual(planOf({ kinds: ["fib"], cats: ["sports"], works: [], n: 3 }, 4), []);
  for (const k of KINDS) assert.ok(mixThemes(k, { cats: ["nature", "movies", "anime"], works: [] }).length, k);
});
