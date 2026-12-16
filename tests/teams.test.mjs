import { test } from "node:test";
import assert from "node:assert/strict";
import { newTeams, newBoard, cellsLeft, scoreAnswer, commonIdx, hintPicks, maskAnswer, standings, cleanSaved, cleanGame, TEAM_NAMES } from "../js/teamlogic.js";

const rates = [40, 30, 15, 10, 4, 1];
test("teams: 2 to 4, default names, blank names filled", () => {
  assert.equal(newTeams(1).length, 2);
  assert.equal(newTeams(9).length, 4);
  const t = newTeams(3, ["  ", "الأبطال"]);
  assert.deepEqual(t.map(x => x.name), [TEAM_NAMES[0], "الأبطال", TEAM_NAMES[2]]);
  assert.ok(t.every(x => x.score === 0 && x.helpers.double && x.helpers.lock && x.helpers.hint && !x.locked));
});
test("points against the favourite answer; steal halves; double doubles; a miss is 0", () => {
  assert.deepEqual(scoreAnswer(0, rates), { pts: 10, why: "ok" });   // the favourite itself
  assert.deepEqual(scoreAnswer(5, rates), { pts: 98, why: "ok" });   // 1% next to 40%
  assert.deepEqual(scoreAnswer(5, rates, { steal: true }), { pts: 49, why: "ok" });
  assert.deepEqual(scoreAnswer(4, rates, { double: true }), { pts: 176, why: "ok" });
  assert.deepEqual(scoreAnswer(-1, rates, { double: true }), { pts: 0, why: "miss" });
});
test("lock: the three most common answers score 0, the rest count", () => {
  assert.deepEqual(commonIdx(rates), [0, 1, 2]);
  assert.deepEqual(scoreAnswer(0, rates, { locked: true }), { pts: 0, why: "locked" });
  assert.deepEqual(scoreAnswer(3, rates, { locked: true }), { pts: 78, why: "ok" });
});
test("hint: a known answer and a rarer one, never the obvious, the taken or the last", () => {
  const answers = [["لوفي"], ["زورو"], ["سانجي"], ["كيزارو"], ["بروك"], ["كايدو"]].map((a, i) => Object.assign(a, { ent: i }));
  const r = [30, 25, 20, 12, 8, 5];
  assert.deepEqual(hintPicks(answers, r), [3, 4]);
  assert.deepEqual(hintPicks(answers, r, { taken: [3] }), [4, 5]);
  assert.deepEqual(hintPicks(answers.slice(0, 1), [99]), [0]);
});
test("hint: half the letters show, «ال» and brackets do not waste it", () => {
  assert.deepEqual(maskAnswer("بروك"), [["ب", null, "و", null]]);
  assert.deepEqual(maskAnswer("الكابتن (كيد)"), [["ا", "ل", "ك", null, "ب", null, "ن"]]);
  assert.equal(maskAnswer("جون سنو").length, 2);
});
test("board and cells left", () => {
  const b = newBoard(["op", "bb"], () => [[1, 7], [4, 12], [9, 5], [11, 6]]);
  assert.equal(b[0].cells.length, 3);
  assert.equal(cellsLeft(b), 6);
  b[0].cells[0].done = true;
  assert.equal(cellsLeft(b), 5);
});
test("a board can have 3, 6 or 9 questions per work, nothing else", () => {
  const many = () => Array.from({ length: 40 }, (_, i) => [i, 7]);
  for (const per of [3, 6, 9]) assert.equal(cellsLeft(newBoard(["op", "bb"], many, per)), per * 2);
  assert.equal(cellsLeft(newBoard(["op"], many, 40)), 3);
  const g = { v: 1, teams: newTeams(2), board: newBoard(["op"], many, 9), per: 9, turn: 0 };
  assert.equal(cleanGame(g, ["op"]).board[0].cells.length, 9);
  assert.equal(cleanGame(g, ["op"]).per, 9);
  assert.equal(cleanGame({ ...g, per: "<b>" }, ["op"]).per, 3);
});
test("standings share a place on a tie", () => {
  const t = newTeams(3); t[0].score = 100; t[1].score = 250; t[2].score = 250;
  assert.deepEqual(standings(t).map(s => s.place), [1, 1, 3]);
});
test("a saved game is checked before it is used", () => {
  const g = { v: 1, teams: newTeams(2), board: newBoard(["op"], () => [[1, 7], [2, 8], [3, 9]]), turn: 1, timer: true };
  assert.ok(cleanSaved(g, ["op"]));
  assert.equal(cleanSaved({ ...g, turn: 5 }, ["op"]), null);
  assert.equal(cleanSaved(g, ["bb"]), null);
  assert.equal(cleanSaved({ ...g, v: 2 }, ["op"]), null);
  assert.equal(cleanSaved(null, ["op"]), null);
});
test("an answer another team already gave scores 0", () => {
  assert.deepEqual(scoreAnswer(5, rates, { steal: true, taken: true }), { pts: 0, why: "taken" });
  assert.deepEqual(scoreAnswer(-1, rates, { taken: true }), { pts: 0, why: "miss" });
});
