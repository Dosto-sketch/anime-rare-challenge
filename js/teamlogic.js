// ---------- Team mode ("جَمعة"): the rules, with no screen in them (tests import this) ----------
import { pointsOf } from "./rarity.js";
// Teams sit around one screen. A board of works, each with a few questions; the team whose turn it is picks
// a question, agrees on one answer and types it. Points as everywhere: 100 − the answer's pick rate.
// - Steal: a team that misses (wrong, skip or time) hands the question to the next team, for half points.
// - Helpers, once per team per game:
//     double  this question counts ×2 (a miss still scores 0)
//     lock    pick a team: on its next own question, the three most common answers score 0
//     hint    shows two answers worth more than the obvious ones, with about half their letters
// - The same-word game on the board has its own rule: two members each write a word; a match is 100, else 0,
//   and nobody steals it. A lock waits for the team's next question with an answer list.
// The turn always moves on to the next team after a question, whoever scored.

export const TEAM_NAMES = ["الصقور", "النمور", "الذئاب", "النسور"];
export const TEAM_COLORS = ["#ff8f45", "#4cc4ff", "#7be06b", "#d98bff"];
export const MIN_TEAMS = 2, MAX_TEAMS = 4;
export const MIN_CATS = 3, MAX_CATS = 6;
export const PER_CATS = [3, 6, 9];   // questions under each work on the board: the players pick one before starting
export const LOCKED_TOP = 3;         // "lock" zeroes this many of the most common answers
export const HELPERS = ["double", "lock", "hint"];

export function newTeams(n, names = []) {
  n = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, n | 0));
  return Array.from({ length: n }, (_, i) => ({
    name: String(names[i] || "").trim().slice(0, 18) || TEAM_NAMES[i], color: TEAM_COLORS[i], score: 0,
    helpers: { double: true, lock: true, hint: true }, locked: false,
  }));
}

// board: [{ id, cells: [{ qi, n (answers), done, by, pts }] }]; picks(id) gives that work's question indexes.
export const cleanPer = n => PER_CATS.includes(n) ? n : PER_CATS[0];
export function newBoard(ids, picks, per = PER_CATS[0]) {
  return ids.map(id => ({ id, cells: picks(id).slice(0, cleanPer(per)).map(([qi, n]) => ({ qi, n, done: false, by: -1, pts: 0, text: "" })) }));
}
export const cellsLeft = board => board.reduce((s, c) => s + c.cells.filter(x => !x.done).length, 0);

// The most common answers of a question (indexes), for "lock". rates: percent per answer.
export function commonIdx(rates, n = LOCKED_TOP) {
  return rates.map((r, i) => [r, i]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}

// Points for one answer. idx: answer index or -1; rates: percent per answer.
// Returns { pts, why: "ok" | "miss" | "locked" }.
// taken: another team already gave this answer to this question, so it scores nothing now.
export function scoreAnswer(idx, rates, { double = false, locked = false, steal = false, taken = false } = {}) {
  if (idx < 0) return { pts: 0, why: "miss" };
  if (taken) return { pts: 0, why: "taken" };
  if (locked && commonIdx(rates).includes(idx)) return { pts: 0, why: "locked" };
  let pts = pointsOf(rates[idx], rates);
  if (steal) pts = Math.round(pts / 2);
  if (double) pts *= 2;
  return { pts, why: "ok" };
}

// The hint: two answers the team can still score with, as indexes into `answers`: a fairly known one, then a rarer one.
// Skips the obvious ones (everybody has those already), taken ones, and the very last (nobody would get it).
export function hintPicks(answers, rates, { taken = [] } = {}) {
  const common = commonIdx(rates), free = i => !taken.includes(answers[i].ent ?? -1);
  const all = answers.map((_, i) => i).filter(free).sort((a, b) => rates[b] - rates[a]);
  const pool = all.filter(i => !common.includes(i)), use = pool.length >= 2 ? pool : all;
  return [...new Set([use[0], use[Math.round((use.length - 1) * .6)]])].filter(i => i !== undefined);
}
// An answer as words of letters, every other letter hidden (null): "بروك" → [["ب", null, "و", null]]. A leading "ال" shows.
export function maskAnswer(name) {
  const clean = String(name).replace(/\(.*?\)/g, " ").split("/")[0].replace(/[\u064B-\u0652\u0640]/g, "").trim();
  return clean.split(/\s+/).filter(Boolean).map(w => {
    const al = /^ال.{2,}/.test(w) ? 2 : 0;
    return [...w].map((ch, i) => i < al || (i - al) % 2 === 0 ? ch : null);
  });
}

// Final order: by score, ties share a place. Returns [{ team index, place }].
export function standings(teams) {
  const order = teams.map((t, i) => i).sort((a, b) => teams[b].score - teams[a].score);
  let place = 0, prev = null;
  return order.map((i, k) => { if (teams[i].score !== prev) { place = k + 1; prev = teams[i].score; } return { i, place }; });
}

// A saved game (from localStorage) checked before it is trusted. Returns the game or null.
export function cleanSaved(g, knownIds, lobby = false) { // lobby: a room still choosing its works has no board yet
  try {
    if (!g || g.v !== 1 || !Array.isArray(g.teams) || !Array.isArray(g.board)) return null;
    if (g.teams.length < MIN_TEAMS || g.teams.length > MAX_TEAMS) return null;
    if ((!g.board.length && !lobby) || g.board.length > MAX_CATS || !g.board.every(c => knownIds.includes(c.id) && Array.isArray(c.cells))) return null;
    if (!Number.isInteger(g.turn) || g.turn < 0 || g.turn >= g.teams.length) return null;
    if (!g.teams.every(t => typeof t.name === "string" && Number.isFinite(t.score) && t.helpers && typeof t.helpers === "object")) return null;
    if (!g.board.every(c => c.cells.every(x => Number.isInteger(x.qi) && x.qi >= 0 && typeof x.done === "boolean"))) return null;
    return g;
  } catch { return null; }
}

// A game from somewhere we don't trust (this device's storage, or a room host): rebuilt field by field,
// so only plain numbers, short names and known works get through, and colours always come from us.
export function cleanGame(g, knownIds, qCount = () => Infinity, lobby = false) {
  if (!cleanSaved(g, knownIds, lobby)) return null;
  try {
    const n = g.teams.length, int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
    const teams = g.teams.map((t, i) => ({
      name: String(t.name).replace(/\s+/g, " ").trim().slice(0, 18) || TEAM_NAMES[i], color: TEAM_COLORS[i],
      score: Math.max(-1e6, Math.min(1e6, Math.round(t.score))), locked: t.locked === true,
      helpers: { double: t.helpers.double === true, lock: t.helpers.lock === true, hint: t.helpers.hint === true },
    }));
    const board = g.board.map(c => ({ id: c.id, cells: c.cells.slice(0, PER_CATS.at(-1)).map(x => {
      if (!int(x.qi, 0, qCount(c.id) - 1)) throw 0;
      return { qi: x.qi, n: int(x.n, 0, 999) ? x.n : 0, done: x.done, by: int(x.by, -1, n - 1) ? x.by : -1,
        pts: int(x.pts, 0, 400) ? x.pts : 0, text: typeof x.text === "string" ? x.text.slice(0, 60) : "" };
    }) }));
    if (board.some(c => !c.cells.length)) return null;
    return { v: 1, mode: g.mode === "room" ? "room" : "one", code: typeof g.code === "string" ? g.code.slice(0, 8) : "",
      teams, board, per: cleanPer(g.per), turn: g.turn, timer: g.timer !== false, voice: g.voice !== false };
  } catch { return null; }
}
