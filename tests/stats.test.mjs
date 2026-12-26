// The public counter allows few requests: one per question until enough people played it, and none for a while after a refusal.
import test from "node:test"; import assert from "node:assert/strict";
globalThis.location = { protocol: "https:", hostname: "example.org" };
let asked = [], answer = () => [200, 0];
globalThis.fetch = async u => { asked.push(u); const [status, value] = answer(u); return { ok: status === 200, status, json: async () => ({ value }) }; };
const { readCounts, readAnswers, ENOUGH, MOST } = await import("../js/stats.js");
const A = ["أ", "ب", "ج"];
test("few players: one request, no picks", async () => {
  answer = () => [200, ENOUGH - 1]; asked = [];
  assert.equal(await readCounts("op", "سؤال", A), null); assert.equal(asked.length, 1);
  assert.deepEqual(await readAnswers("op", "سؤال", A), { total: ENOUGH - 1, per: null }); assert.equal(asked.length, 2);
});
test("enough players: every answer is read; a very long list is not", async () => {
  answer = () => [200, 40]; asked = [];
  assert.deepEqual(await readCounts("op", "سؤال", A), [40, 40, 40]); assert.equal(asked.length, 4);
  assert.equal((await readAnswers("op", "سؤال", A)).per.get("ب"), 40);
  asked = []; assert.equal(await readCounts("op", "سؤال", Array(MOST + 1).fill("أ")), null); assert.equal(asked.length, 0);
});
test("refused: nothing half-read, and no more requests for a while", async () => {
  answer = u => u.includes("/q-") ? [200, 40] : [429, 0]; asked = [];
  assert.equal(await readCounts("op", "سؤال", A), null);
  const n = asked.length; assert.equal(await readCounts("op", "سؤال", A), null); assert.equal(await readAnswers("op", "سؤال", A), null); assert.equal(asked.length, n);
});
