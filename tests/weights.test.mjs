import { test } from "node:test";
import assert from "node:assert/strict";
import { weights } from "../scripts/build-data.mjs";

const A = (key, fame, b = 1) => ({ key, fame, b });
test("no real numbers: fame squared", () => {
  assert.deepEqual(weights([A("a", 10), A("b", 5)], null), [100, 25]);
});
test("one measure for the whole question, the one that covers it", () => {
  const real = { a: { w: ["A", 100], p: null }, b: { w: ["B", 25], p: null }, c: { w: null, p: ["C", 1e6] } };
  const w = weights([A("a", 2), A("b", 1), A("c", 1)], real);
  // links^1.5 gives 8:1, the estimate (fame²) 4:1; the blend is their geometric mean
  assert.ok(Math.abs(w[0] / w[1] - Math.sqrt(8 * 4)) < 1e-9, String(w[0] / w[1]));
  assert.ok(w[2] > 0 && w[2] < w[0]); // c is not on the fan wiki: from its fame, on the same scale (not from views)
});
test("too little covered: fame for all", () => {
  const real = { a: { w: ["A", 100], p: null } };
  assert.deepEqual(weights([A("a", 10), A("b", 5), A("c", 5)], real), [100, 25, 25]);
});
test("a boost still counts", () => {
  const real = { a: { w: ["A", 4], p: null }, b: { w: ["B", 4], p: null } };
  const w = weights([A("a", 1, 2), A("b", 1)], real);
  assert.equal(w[0] / w[1], 4);
});
