// ---------- Play counter: how many people came in, and what they played ----------
// Anonymous counts only (no names, no ids, nothing about the player), kept by a free public counter service.
// Every call fails silently: the game never waits on it.
const API = "https://abacus.jasoncameron.dev";
const NS = "oddo-quiz-dosto";

const hit = key => fetch(`${API}/hit/${NS}/${key}`, { mode: "cors", keepalive: true }).catch(() => {});
const get = key => fetch(`${API}/get/${NS}/${key}`, { mode: "cors" }).then(r => r.ok ? r.json() : { value: 0 }).then(j => +j.value || 0).catch(() => 0);
const once = (store, key, fn) => { try { if (store.getItem(key)) return; store.setItem(key, "1"); } catch { return; } fn(); };

// A new device counts once as a player; every browser session counts as a visit.
export function countVisit() {
  if (!/^https:/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname)) return; // only the live site counts
  once(localStorage, "oddo-counted-player", () => hit("players"));
  once(sessionStorage, "oddo-counted-visit", () => hit("visits"));
}
// One round started in a game (solo, versus or online).
export function countPlay(gameId) {
  if (!/^https:/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname)) return;
  hit("rounds"); hit(`play-${gameId}`);
}
export async function readStats(ids) {
  try { const c = JSON.parse(sessionStorage.getItem("oddo-stats") || "null"); if (c && Date.now() - c.t < 60000) return c.v; } catch {}
  const keys = ["players", "visits", "rounds", ...ids.map(id => `play-${id}`)], vals = [];
  for (let i = 0; i < keys.length; i += 4) { // a few at a time: the service limits bursts
    vals.push(...await Promise.all(keys.slice(i, i + 4).map(get)));
    if (i + 4 < keys.length) await new Promise(r => setTimeout(r, 250));
  }
  const [players, visits, rounds, ...per] = vals;
  const v = { players, visits, rounds, per: Object.fromEntries(ids.map((id, i) => [id, per[i]])) };
  try { sessionStorage.setItem("oddo-stats", JSON.stringify({ t: Date.now(), v })); } catch {}
  return v;
}

// ---------- Per-question picks: how many players on the site gave each answer ----------
// Keys are short hashes of the game, the question and the answer (no player data at all).
const DEV = (() => { try { return localStorage.getItem("oddo-stats-dev") === "1"; } catch { return false; } })();
const live = () => DEV || (/^https:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname));
const h = s => { let x = 0x811c9dc5; for (const ch of String(s)) { x ^= ch.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(36); };
const qKey = (gameId, q) => `q-${gameId}-${h(q)}`;
const aKey = (gameId, q, ans) => `a-${gameId}-${h(q)}-${h(ans)}`;
let pending = Promise.resolve(); // the last answer being counted: read after it lands, so it shows
const ANS_NS = DEV ? "oddo-quiz-dev" : NS; // testing from a dev machine never touches the real counts
const info = key => fetch(`${API}/info/${ANS_NS}/${key}`, { mode: "cors" }).then(r => r.ok ? r.json() : null).then(j => Math.max(0, +(j && j.value) || 0)).catch(() => null);

// One player answered a question: count the answer they gave (or only the question, for a miss or a skip).
export function countAnswer(gameId, q, ans) {
  if (!live()) return;
  const hitA = key => fetch(`${API}/hit/${ANS_NS}/${key}`, { mode: "cors", keepalive: true }).catch(() => {});
  pending = Promise.all([hitA(qKey(gameId, q)), ans && hitA(aKey(gameId, q, ans))]);
}
// The counts for a question: { total, per: Map(answer -> count) }; null when unavailable.
export async function readAnswers(gameId, q, answers) {
  if (!live()) return null;
  await Promise.race([pending, new Promise(r => setTimeout(r, 3000))]);
  const keys = [qKey(gameId, q), ...answers.map(a => aKey(gameId, q, a))], vals = [];
  for (let i = 0; i < keys.length; i += 4) {
    vals.push(...await Promise.all(keys.slice(i, i + 4).map(info)));
    if (i + 4 < keys.length) await new Promise(r => setTimeout(r, 200));
  }
  if (vals[0] === null) return null;
  return { total: vals[0], per: new Map(answers.map((a, i) => [a, vals[i + 1] ?? 0])) };
}

// Real picks per answer right now, for scoring (no waiting on this player's own answer); null when unavailable.
export async function readCounts(gameId, q, answers) {
  if (!live()) return null;
  const keys = answers.map(a => aKey(gameId, q, a)), vals = [];
  for (let i = 0; i < keys.length; i += 4) {
    vals.push(...await Promise.all(keys.slice(i, i + 4).map(info)));
    if (i + 4 < keys.length) await new Promise(r => setTimeout(r, 200));
  }
  return vals.some(v => v === null) ? null : vals;
}

// A player says their answer was right but isn't on our list. Only a count under a short hash is kept (the
// service can't store text): it tells us which question has a gap, and a name can be checked against the hash.
export function countMissing(gameId, q, texts) {
  if (!live()) return;
  for (const key of [`m-${gameId}-${h(q)}`, ...texts.slice(0, 3).map(t => `m-${gameId}-${h(q)}-${h(t)}`)])
    fetch(`${API}/hit/${ANS_NS}/${key}`, { mode: "cors", keepalive: true }).catch(() => {});
}
