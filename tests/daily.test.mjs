import test from "node:test";
import assert from "node:assert/strict";
import { GAMES, loadAll } from "../js/games.js";
await loadAll();
const store = {}; Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } });
const { todays, dayOf, keepAnswer, dailyState, shareText, POOL, N } = await import("../js/daily.js");
const banks = Object.fromEntries(POOL.map(id => [id, GAMES[id].questions]));

test("the day's five: the same for everyone, open questions, five sections, none from yesterday's", () => {
  const texts = [];
  for (let d = 20800; d < 20900; d++) {
    const a = todays(d, banks), b = todays(d, banks); assert.deepEqual(a, b); assert.equal(new Set(a.map(x => x[0])).size, N);
    for (const [id, i] of a) { const Q = GAMES[id].questions[i]; assert.ok(Q && Q.d === 0 && Q.a.length >= 12, `${d} ${id}`); texts.push(Q.q); }
    if (d % 2) assert.ok(!a.some(x => todays(d - 1, banks).some(y => y[0] === x[0])));
  }
  assert.ok(new Set(texts).size > 250, `only ${new Set(texts).size} different ones in a hundred days`);
});
test("the day turns at midnight in Riyadh", () => {
  assert.equal(dayOf(Date.UTC(2026, 11, 26, 20, 59)) + 1, dayOf(Date.UTC(2026, 11, 26, 21, 0)));
});
test("one go a day, and the streak lives from one day to the next", () => {
  const day = 21000, play = d => { for (let i = 0; i < N + 2; i++) keepAnswer(d, ["food", 50, "rare"]); };
  play(day); assert.deepEqual([dailyState(day).done, dailyState(day).score, dailyState(day).streak], [true, 250, 1]);
  assert.equal(dailyState(day + 1).done, false); assert.equal(dailyState(day + 1).streak, 1);
  play(day + 1); assert.equal(dailyState(day + 1).streak, 2); assert.equal(dailyState(day + 3).streak, 0); play(day + 3); assert.equal(dailyState(day + 3).streak, 1);
});
test("what is shared gives no answer away", () => {
  const t = shareText(21000, [["food", 90, "legendary"], ["geo", 0, ""], ["old", 40, "rare"], ["web", 65, "epic"], ["cars", 10, "common"]], 3, "https://x.test/");
  assert.match(t, /🟪⬛🟩🟦🟨/); assert.match(t, /205 من 500/); assert.match(t, /3 أيام/); assert.match(t, /#today$/);
});
