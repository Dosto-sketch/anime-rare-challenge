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
  assert.deepEqual(mixThemes("fib", { cats: ["travel"], works: [] }), []);
  assert.deepEqual(planOf({ kinds: ["fib"], cats: ["travel"], works: [], n: 3 }, 4), []);
  for (const k of KINDS) assert.ok(mixThemes(k, { cats: ["nature", "movies", "anime", "ours"], works: [] }).length, k);
  assert.deepEqual(mixThemes("most", { cats: ["movies"], works: [] }), []); // no film section in «مين فينا؟»: it is left out, not swapped for another section
});
test("one chosen work: every game that is played is that work, and nothing else gets in", () => {
  const m = { kinds: [...KINDS], cats: ["anime"], works: ["op"], n: 8 };
  for (let i = 0; i < 30; i++) for (const p of planOf(m, 6)) assert.equal(p.theme, "op", p.kind);
  assert.deepEqual(mixThemes("pic", m), []); // the answer would always be the same
  assert.deepEqual(mixThemes("pic", { cats: ["anime"], works: ["op", "aot", "naruto"] }), ["anime"]);
  assert.deepEqual(mixThemes("fib", m), []); assert.deepEqual(mixThemes("rare", { cats: [], works: [] }), []);
});
test("pictures in a gathering come from the chosen works only", async () => {
  const { newTable, begin } = await import("../js/play.js");
  const T = newTable([{ id: "a", name: "أ" }, { id: "b", name: "ب" }], true); T.only = ["op", "aot", "naruto"]; await begin(T, "pic", "anime");
  assert.ok(T.g.order.length >= 6); for (const p of [...T.g.order, ...T.g.all]) assert.ok(T.only.includes(p.work));
});
