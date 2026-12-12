import test from "node:test";
import assert from "node:assert/strict";
import { rankRows } from "../js/board.js";

const row = (id, score, gain = 0) => ({ id, name: id, score, gain });
test("leaderboard: score order, shared places, and who climbed", () => {
  const r = rankRows([row("a", 100, 10), row("b", 150, 90), row("c", 100, 50)]); // before: a 90, b 60, c 50
  assert.deepEqual(r.map(x => [x.id, x.place, x.move]), [["b", 1, 1], ["a", 2, -1], ["c", 2, 1]]);
});
test("leaderboard: nobody climbs on the first question", () => {
  assert.deepEqual(rankRows([row("a", 0), row("b", 80, 80)]).map(x => [x.id, x.move]), [["b", 0], ["a", 0]]);
});
