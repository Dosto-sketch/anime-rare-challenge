import test from "node:test";
import assert from "node:assert/strict";
import { encode, decode } from "../js/report.js";
import { h } from "../js/stats.js";

test("a report survives being written as numbers", () => {
  const q = "حيوان يبدأ بحرف الدال", nums = encode("letters", q, ["دولفين", "  دُبّ  أبيض, كبير ", "Dolphin 2"]);
  assert.ok(nums.every(Number.isSafeInteger));
  assert.deepEqual(decode(nums), { game: "letters", q: h(q), texts: ["دولفين", "دب أبيض كبير", "dolphin 2"] });
});
test("the longest report still fits safe numbers", () => {
  const nums = encode("homealone", "x", ["9".repeat(99), "ي".repeat(99), "z".repeat(99)]);
  assert.ok(nums.every(Number.isSafeInteger));
  assert.deepEqual(decode(nums).texts.map(t => t.length), [30, 30, 30]);
});
test("a half-written report or someone else's number is refused", () => {
  const nums = encode("letters", "x", ["دولفين"]);
  assert.equal(decode(nums.slice(0, -1)), null);
  assert.equal(decode([1, 2, 3]), null);
  assert.equal(decode([]), null);
});
