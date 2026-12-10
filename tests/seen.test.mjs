import test from "node:test";
import assert from "node:assert/strict";
import { qid, orderUnseen } from "../js/seen.js";

const texts = Array.from({ length: 12 }, (_, i) => `سؤال رقم ${i}`);
const idx = texts.map((_, i) => i);

test("unseen questions come first; the cycle resets only when they run out", () => {
  const seen = new Set(texts.slice(0, 5).map(qid));
  let r = orderUnseen(idx, i => texts[i], seen, 7);
  assert.deepEqual(r.order, [5, 6, 7, 8, 9, 10, 11]);
  assert.equal(r.reset, false);

  seen.add(qid(texts[5])); seen.add(qid(texts[6]));
  r = orderUnseen(idx, i => texts[i], seen, 7);
  assert.deepEqual(r.order.slice(0, 5), [7, 8, 9, 10, 11]); // all 5 unseen, then 2 old ones
  assert.equal(r.order.length, 7);
  assert.equal(r.reset, true);
});

test("question ids are short and stable", () => {
  assert.equal(qid("اذكر أحد السانين"), qid("اذكر أحد السانين"));
  assert.notEqual(qid("اذكر أحد السانين"), qid("اذكر أحد السانين الأسطوريين"));
  assert.ok(qid(texts[0]).length <= 7);
});
