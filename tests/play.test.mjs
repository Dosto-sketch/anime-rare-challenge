// The rules of the group games, as the owner asked for them on 26 December 2026.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
globalThis.addEventListener ||= () => {}; globalThis.document ||= { addEventListener() {} };
const { newTable, begin, act, view, need, RULES, duel, loadFame } = await import("../js/play.js");
const { themesOf } = await import("../js/table.js");
const { PICS } = await import("../js/pics.js");
const { GAMES, loadGame } = await import("../js/games.js");
const { inAsk } = await import("../js/match.js");
const { FACTS, DRAW, FIB_NAMES, DRAW_NAMES } = await import("../js/content.js");
const table = (n, local) => newTable(Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "ل" + i })), local);

test("who is more famous: the gap is never a coin toss, and never a pair that asks two different things", async () => {
  await loadFame(); const { FAME } = await import("../js/fame.js");
  for (const id of themesOf("fame")) {
    const F = FAME[id]; assert.ok(F?.l.length >= 8, id); assert.ok(F.ask && F.src, id);
    assert.equal(new Set(F.l.map(x => x[0])).size, F.l.length, id); assert.ok(F.l.every((x, i) => x[1] > 0 && (!i || x[1] <= F.l[i - 1][1])), id);
    if (F.src !== "pop" && F.l.length) { const big = F.l.filter(x => x[1] > 1000).map(x => x[1]); assert.equal(new Set(big).size, big.length, `${id}: two of them share one page's count`); }
    for (let k = 0; k < 20; k++) { const seen = []; for (let n = 0; n < 8; n++) { const d = duel(id, seen, n), v = d.pair.map(x => x[1]); assert.ok(Math.max(...v) / Math.min(...v) >= 2, `${id}: ${d.pair}`); } assert.ok(seen.length === new Set(seen).size, id); }
  }
});
test("nothing about tribes anywhere", async () => {
  const T = /قبيل|قبائل|عشير/;
  for (const id in GAMES) { await loadGame(id); for (const q of GAMES[id].questions) { assert.doesNotMatch(q.q, T); if (id !== "letters") for (const a of q.a) assert.doesNotMatch(a[0], T); } }
  assert.doesNotMatch(JSON.stringify([(await import("../js/fame.js")).FAME, FACTS, DRAW]), T);
});
test("an answer written in the question is caught, its neighbours are not", () => {
  assert.ok(inAsk("اذكر شخصية من مزرعة كيتيل", "كيتيل")); assert.ok(inAsk("اذكر مكانًا في فينلاند ساغا", "فينلاند"));
  assert.ok(!inAsk("اذكر لعبة من ألعاب ريزدنت إيفل", "ريزدنت إيفل 4")); assert.ok(!inAsk("اذكر بطلًا من مارفل", "مس مارفل"));
});
test("a picture for every entry, and plenty in every section", () => {
  for (const p of PICS) { assert.ok(existsSync(new URL(`../img/pic/${p.f}.webp`, import.meta.url)), p.f); assert.ok(p.name); }
  for (const c of ["anime", "series", "movies", "games", "nature", "places"]) assert.ok(PICS.filter(p => p.cat === c).length >= 20, c);
});
test("the outsider on one phone: everyone votes, then the outsider guesses the word", async () => {
  const T = table(4, true); await begin(T, "out", "food"); const g = T.g;
  while (g.phase === "give") act(T, need(T)[0], "ok");
  act(T, null, "now"); assert.equal(g.phase, "vote");
  const voters = []; while (g.phase === "vote") { const id = need(T)[0]; voters.push(id); act(T, id, "vote", id === g.out ? g.ps.find(p => p !== id) : g.out); }
  assert.equal(voters.length, 4); assert.equal(g.phase, "last"); assert.equal(view(T, null).opts.list.length, 6);
  act(T, null, "pick", g.word); assert.equal(g.raw[g.out], 2); for (const p of g.ps) if (p !== g.out) assert.equal(g.raw[p], 1);
});
test("the outsider guesses even when nobody caught them", async () => {
  const T = table(3, false); await begin(T, "out", "food"); const g = T.g; g.ps.forEach(p => act(T, p, "ok"));
  while (g.phase === "hint") act(T, need(T)[0], "say", "تلميح"); const wrong = g.ps.find(p => p !== g.out);
  for (const p of g.ps) act(T, p, "vote", p === wrong ? g.ps.find(x => x !== p && x !== g.out) : wrong);
  assert.equal(g.phase, "last"); act(T, g.out, "pick", g.word); assert.equal(g.raw[g.out], 4);
});
test("the lie: a right answer pays and then asks for a lie, a wrong one is the lie", async () => {
  const T = table(3, true); await begin(T, "fib", "food"); const g = T.g, F = g.qs[0]; let id = need(T)[0];
  act(T, id, "say", F[1]); assert.equal(g.raw[id], 1); assert.equal(need(T)[0], id); assert.match(view(T, id).lead, /صح/);
  act(T, id, "say", F[1]); assert.equal(need(T)[0], id); // the truth is no lie
  act(T, id, "say", "كذبة أولى"); const b = need(T)[0]; assert.notEqual(b, id);
  act(T, b, "say", "جواب غلط"); assert.match(view(T, b).lead, /مو صح/); act(T, b, "ok"); assert.equal(g.lies[b], "جواب غلط");
  const c = need(T)[0]; act(T, c, "idk"); assert.equal(need(T)[0], c); act(T, c, "say", "كذبة ثالثة");
  assert.equal(g.phase, "pick"); assert.deepEqual(need(T), [b, c]); // whoever knew it has nothing to pick
  const at = by => g.opts.findIndex(o => o.by === by); act(T, b, "pick", at(id)); act(T, c, "pick", at("truth"));
  assert.equal(g.phase, "res"); assert.equal(g.raw[id], 2); assert.equal(g.raw[c], 1);
});
for (const local of [true, false]) test(`drawing, ${local ? "one phone" : "a room"}: the sooner you know it, the more it pays`, async () => {
  const T = table(4, local); await begin(T, "draw", "animals"); const g = T.g, me = need(T)[0]; act(T, me, view(T, me).opts.a, view(T, me).opts.list[0][0]); assert.equal(g.phase, "draw");
  const rest = g.ps.filter(p => p !== me), w = g.word;
  if (local) { act(T, null, "who", rest[1]); act(T, null, "who", rest[0]); act(T, null, "done"); }
  else { act(T, rest[1], "say", w); act(T, rest[0], "say", w); }
  assert.equal(g.raw[rest[1]], 5); assert.equal(g.raw[rest[0]], 4); assert.equal(g.raw[me], 2);
});
test("mafia on one phone: a talk, then every living player votes alone", async () => {
  const T = table(5, true); await begin(T, "mafia", "ours"); const g = T.g; let n = 0, v = 0;
  while (g.phase !== "talk" && n++ < 60) { const id = need(T)[0] ?? null, s = view(T, id); if (s.opts) act(T, id, s.opts.a, s.opts.sw ? [s.opts.list[0][0], false] : s.opts.list[0][0]); else if (s.btns?.length) act(T, id, s.btns[0][0]); else act(T, id, "next"); if (g.phase === "end") return; }
  assert.equal(g.phase, "talk"); act(T, null, "next"); assert.equal(g.phase, "day"); const alive = need(T).length;
  while (g.phase === "day") { const id = need(T)[0]; act(T, id, "vote", "-"); v++; } assert.equal(v, alive);
});
test("facts and drawing words are enough, and the house lies are not true", () => {
  for (const k in FIB_NAMES) assert.ok(FACTS[k].length >= 12, k); for (const k in DRAW_NAMES) assert.equal(new Set(DRAW[k]).size, DRAW[k].length, k);
  for (const l of Object.values(FACTS)) for (const f of l) { assert.equal(f[0].split("___").length, 2, f[0]); assert.ok(!f[3].some(x => [f[1], ...f[2]].includes(x)), f[0]); }
});

// ---------- Friends over the bank ----------
const seated = (n, local) => newTable(Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "ل" + i })), local);
const NOPE = "زقنبوطية";
test("rarity: the friends can accept an answer the bank does not have, once, and it is kept for review", async () => {
  const T = seated(2, true); await begin(T, "rare", "animals");
  act(T, null, "say", NOPE); assert.ok(view(T, "p0").btns.some(b => b[0] === "agree"));
  act(T, null, "agree"); assert.equal(T.g.phase, "show"); assert.equal(T.g.raw.p0, 50); assert.equal(T.flags.length, 1); assert.deepEqual(T.flags[0].slice(0, 1).concat(T.flags[0][2]), ["animals", NOPE]);
  act(T, null, "agree"); assert.equal(T.g.raw.p0, 50);
});
test("rarity in a room: another player says yes, never the one who wrote it", async () => {
  const T = seated(3, false); await begin(T, "rare", "animals");
  act(T, "p1", "say", NOPE); act(T, "p1", "skip"); act(T, "p0", "skip"); act(T, "p2", "skip"); assert.equal(T.g.phase, "show");
  act(T, "p1", "yes:p1"); assert.equal(T.g.raw.p1, 0);
  assert.ok(view(T, "p2").btns.some(b => b[0] === "yes:p1")); assert.ok(!view(T, "p1").btns.length);
  act(T, "p2", "yes:p1"); act(T, "p0", "yes:p1"); assert.equal(T.g.raw.p1, 50); assert.equal(T.flags.length, 1);
});
test("the bomb and the auction: an accepted answer counts, and cannot be said again", async () => {
  const T = seated(3, false); await begin(T, "bomb", "animals"); const a = T.g.order[0], b = T.g.order[1];
  act(T, a, "say", NOPE); act(T, a, "agree"); assert.equal(T.g.said.length, 0); act(T, b, "agree"); assert.equal(T.g.said.length, 1); assert.deepEqual(need(T), [b]);
  act(T, b, "say", NOPE); assert.match(view(T, b).warn, /انقالت/); assert.ok(view(T, b).chips.includes(NOPE));
  const B = seated(2, true); await begin(B, "bid", "animals"); act(B, null, "bid", 1); act(B, null, "show"); act(B, null, "say", NOPE); act(B, null, "agree"); assert.equal(B.g.phase, "res"); assert.ok(B.g.ok); assert.ok(view(B, null).chips.includes(NOPE));
});
test("the outsider and the forehead deal things, not facts or deeds", async () => {
  const { ofThings } = await import("../js/play.js");
  const q = (q, ...a) => ({ q, a: a.map(x => [x, x, 5, []]) });
  assert.ok(!ofThings(q("اذكر شيئًا تعرفه عن غوكو", "سايان", "بدلة", "شعر", "قتال", "أكل", "طيران")));
  assert.ok(!ofThings(q("لو انقطع النت، وش بتعمل؟", "أنام", "أطلع", "أقرأ", "أكلم أخوي", "كتاب", "لعبة")));
  assert.ok(ofThings(q("اذكر حيوانًا يعيش في البحر", "حوت", "قرش", "دلفين", "أخطبوط", "سلحفاة", "نجم البحر")));
});
