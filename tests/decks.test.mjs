// The ten games of 26 December: their questions are sound, and each one plays from its first screen to its result.
import test from "node:test";
import assert from "node:assert/strict";
globalThis.addEventListener ||= () => {}; globalThis.document ||= { addEventListener() {} };
const { newTable, begin, act, view, need, RULES } = await import("../js/play.js");
const { DECKS, deckSec } = await import("../js/play2.js");
const { inAsk } = await import("../js/match.js");
const { QUIZ } = await import("../js/decks/quiz.js"), { ORDER } = await import("../js/decks/order.js"), { NUM } = await import("../js/decks/num.js"), { EMOJI } = await import("../js/decks/emoji.js"), { LINK } = await import("../js/decks/link.js"), { MUTE, TABOO } = await import("../js/decks/words.js"), { MOST, HERD, DARE } = await import("../js/decks/social.js");
const rows = (s, by = "\n") => s.split(by).map(x => x.trim()).filter(Boolean), once = (l, w) => assert.deepEqual(l.filter((x, i) => l.indexOf(x) !== i), [], w);
const NEW = ["quiz", "mute", "taboo", "order", "num", "emoji", "link", "most", "herd", "dare"];
const table = (n, local) => newTable(Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "ل" + i })), local);

test("quiz: one right answer, three others, none of them twice, and the question does not say it", () => {
  for (const k in QUIZ) { const l = rows(QUIZ[k]).map(x => x.split("|")); once(l.map(x => x[1]), k); assert.ok(l.length >= 30, k);
    for (const L of "123") assert.ok(l.filter(x => x[0] === L).length >= 5, `${k}: level ${L}`);
    for (const [L, q, ...o] of l) { assert.match(L, /^[123]$/); assert.equal(o.length, 4, q); once(o, q); assert.ok(!inAsk(q, o[0]), `${q} says ${o[0]}`); } }
});
test("order: what proves the order goes the way the question says", () => {
  for (const k in ORDER) for (const r of rows(ORDER[k])) { const [q, l] = r.split("|"), L = l.split(";").map(x => x.split("=")); assert.ok(L.length >= 3 && L.length <= 5, q); once(L.map(x => x[0]), q); assert.ok(L.every(x => x.length === 2 && x[1]), q);
    if (/من الأقدم|من الأقدم قيامًا/.test(q) && L.every(x => /^\d{3,4}( تقريبًا)?$/.test(x[1]))) { const y = L.map(x => parseInt(x[1])); assert.deepEqual(y, [...y].sort((a, b) => a - b), r); once(y, r); } }
});
test("numbers, emojis and links are whole", () => {
  for (const k in NUM) { const l = rows(NUM[k]).map(x => x.split("|")); once(l.map(x => x[0]), k); assert.ok(l.length >= 14, k); for (const x of l) { assert.equal(x.length, 3, x[0]); assert.ok(+x[1] > 0, x[0]); assert.ok(!x[0].includes(x[1]), x[0]); } }
  for (const k in EMOJI) { const l = rows(EMOJI[k]).map(x => x.split("|")); once(l.map(x => x[0]), k); once(l.map(x => x[1]), k); assert.ok(l.length >= 20, k); assert.ok(!/🥓|🐷(?!.*بيردز)|🍺|🍷/.test(EMOJI[k].replace(/.*أنغري بيردز/, "")), k); }
  for (const k in LINK) { const l = rows(LINK[k]).map(x => x.split("|")); once(l.map(x => x[0]), k); assert.ok(l.length >= 10, k); for (const [q, , f] of l) { assert.equal(f.split(";").length, 4, q); once(f.split(";"), q); } }
});
test("words, talk and choices are whole", () => {
  for (const k in MUTE) { const l = rows(MUTE[k], ";"); once(l, k); assert.ok(l.length >= 25, k); }
  for (const k in TABOO) { const l = rows(TABOO[k]).map(x => x.split("|")); once(l.map(x => x[0]), k); assert.ok(l.length >= 20, k); for (const [w, no] of l) { assert.equal(no.split(",").length, 5, w); once(no.split(","), w); assert.ok(!no.split(",").includes(w), w); } }
  for (const [n, D] of [["most", MOST], ["herd", HERD], ["dare", DARE]]) for (const k in D) { const l = rows(D[k], ";"); once(l, k); assert.ok(l.length >= 15, `${n} ${k}`); if (n === "dare") assert.ok(l.every(x => x.split("/").length === 2), k); }
});
test("the Islamic section stays out of the acting, imposter, lying and choosing games", () => {
  for (const k of NEW) { const has = DECKS[k].some(id => deckSec(id) === "islam" || id === "islam"); assert.equal(has, ["quiz", "order", "num"].includes(k), k); }
});
// Everybody does something sensible until the table is done.
function step(T, right) {
  const g = T.g, k = T.kind, who = need(T), boss = "p0";
  if (k === "dare" && g.phase !== "show") return act(T, g.phase === "pick" ? who[0] : "p0", "side", right ? g.pick ?? 0 : 1);
  if (!who.length) return act(T, boss, "next");
  const id = who[0], v = view(T, id);
  if (v.sort) return act(T, id, "sort", right ? v.sort.l.map(x => x[0]).sort((a, b) => a - b).join("") : v.sort.l.map(x => x[0]).join(""));
  if (g.phase === "ready") return act(T, id, "ok");
  if (g.phase === "go") return act(T, id, "who", v.opts.list[0][0]), RULES[k].time(T);
  if (v.inp) return act(T, id, "say", k === "num" ? (right ? g.c.n : 1) : "شي");
  return act(T, id, v.opts.a, right && g.c ? g.c.right : v.opts.list[0][0]);
}
for (const kind of NEW) test(`${kind}: every section plays to its result`, async () => {
  for (const theme of DECKS[kind]) for (const n of [...(RULES[kind].min === 1 ? [1] : []), 3]) {
    const T = table(n, true); await begin(T, kind, theme); assert.ok(T.g, `${kind} ${theme}`);
    let i = 0; for (; T.g.phase !== "end" && i < 400; i++) { assert.ok(view(T, "p0"), kind); step(T, true); }
    assert.equal(T.g.phase, "end", `${kind} ${theme} with ${n} never ends (${T.g.phase})`); assert.ok(view(T, "p0").end, kind);
  }
});
test("a right answer pays what it says, a wrong one pays nothing", async () => {
  for (const [kind, theme] of [["quiz", "anime"], ["emoji", "movies"], ["link", "food"], ["order", "nature"], ["num", "places"]]) {
    const T = table(1, true); await begin(T, kind, theme); let i = 0; while (T.g.phase !== "end" && i++ < 100) step(T, true);
    assert.equal(T.g.raw.p0, T.g.top, `${kind}: all right is full marks`);
    const U = table(1, true); await begin(U, kind, theme); if (kind !== "order" && kind !== "num") { const w = U.g.c.opts.find(x => x !== U.g.c.right); act(U, "p0", "pick", w); assert.equal(U.g.got.p0, 0, kind); }
  }
});
