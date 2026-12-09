// Answer matching: run with `npm test` (node --test).
import test from "node:test";
import assert from "node:assert/strict";
import { GAMES, loadAll } from "../js/games.js";
await loadAll();
import { findAnswer, prepGame } from "../js/match.js";

Object.values(GAMES).forEach(prepGame);
const name = (Q, i) => (i < 0 ? "WRONG" : Q.a[i][1]);
const check = (gameId, qText, input, want) => {
  const Q = GAMES[gameId].questions.find(q => q.q.includes(qText));
  assert.ok(Q, `no question "${qText}" in ${gameId}`);
  const got = findAnswer(Q, input);
  assert.equal(name(Q, got), want, `${gameId} «${input}»`);
};

test("every listed name of every answer is accepted as that answer", () => {
  const bad = [];
  for (const g of Object.values(GAMES)) g.questions.forEach((Q, qi) => Q.a.forEach((a, ai) => {
    for (const w of [a[0], a[1], ...a[3]]) { const got = findAnswer(Q, w); if (got !== ai) bad.push(`${g.id} Q${qi} «${w}»: ${a[1]} -> ${name(Q, got)}`); }
  }));
  assert.deepEqual(bad, []);
});

test("small spelling mistakes are still accepted", () => {
  check("op", "طاقم قبعة القش", "سانجو", "Sanji");
  check("op", "طاقم قبعة القش", "زوروو", "Zoro");
  check("op", "يونكو", "شنكس", "Shanks");
  check("op", "يونكو", "kaidou", "Kaido");
  check("op", "فاكهة شيطان", "hito hito mdel nika", "Gomu Gomu");
});

test("a name with extra words around it is accepted", () => {
  check("op", "طاقم قبعة القش", "مونكي دي لوفي", "Luffy");
  check("op", "طاقم قبعة القش", "الكابتن زورو", "Zoro");
  check("op", "يونكو", "اعتقد بيغ مام", "Big Mom");
});

test("several names typed as one answer are rejected", () => {
  check("op", "يونكو", "اكاينو كيزارو كايدو سموكر", "WRONG");
  check("op", "طاقم قبعة القش", "لوفي زورو سانجي نامي", "WRONG");
  check("op", "طاقم قبعة القش", "لوفيزورو", "WRONG");
  check("op", "طاقم قبعة القش", "جينبي، بروك", "WRONG");
});

test("two right answers of the same question typed together are rejected everywhere", () => {
  const passed = [];
  for (const g of Object.values(GAMES)) g.questions.forEach((Q, qi) => {
    const [a, b] = Q.a.filter((x, i, all) => all.findIndex(y => y.ent === x.ent) === i).slice(-2); // the two rarest distinct answers
    if (!b) return;
    for (const input of [`${a[0]} ${b[0]}`, `${b[1]} ${a[1]}`]) { const got = findAnswer(Q, input); if (got >= 0) passed.push(`${g.id} Q${qi} «${input}» -> ${name(Q, got)}`); }
  });
  assert.deepEqual(passed, []);
});

test("a different person's full name does not count as a name it contains", () => {
  check("fb", "", "رونالدو البرازيلي", "Ronaldo Nazario");          // not Cristiano
  check("bb", "شخصية رئيسية", "والتر جونيور", "WRONG");            // Walter Jr. is not Walter White
  check("bb", "طفلًا في بريكنغ باد", "والتر جونيور", "Walter Jr.");
  check("op", "قوس وانو", "kurozmi orochi", "Orochi");             // a typo in one long name is not two names…
  check("op", "عضوًا في طاقم", "مونكي دي لوفيي", "Luffy");         // …and a typo in the answer still counts
});

test("the hint spots several names", async () => {
  const { severalNames } = await import("../js/match.js");
  const Q = GAMES.op.questions.find(q => q.q.includes("يونكو"));
  assert.equal(severalNames(Q, "كايدو بيغ مام"), true);
  assert.equal(severalNames(Q, "بيغ مام"), false);
  assert.equal(severalNames(Q, "اعتقد كايدو"), false);
});
