// ---------- Play counter: how many people came in, and what they played ----------
// Anonymous counts only (no names, no ids, nothing about the player), kept by a free public counter service.
// Every call fails silently: the game never waits on it.
export const API = "https://abacus.jasoncameron.dev";
export const NS = "oddo-quiz-dosto";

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
export const live = () => DEV || (/^https:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname));
export const h = s => { let x = 0x811c9dc5; for (const ch of String(s)) { x ^= ch.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(36); };
const qKey = (gameId, q) => `q-${gameId}-${h(q)}`;
const aKey = (gameId, q, ans) => `a-${gameId}-${h(q)}-${h(ans)}`;
let pending = Promise.resolve(); // the last answer being counted: read after it lands, so it shows
export const ANS_NS = DEV ? "oddo-quiz-dev" : NS; // testing from a dev machine never touches the real counts
// The service allows about 30 requests in 3 seconds from one address, and a gathering shares one. So a question costs a single
// request until enough people have played it to matter, and once the service says "too many" we leave it alone for a while.
export const ENOUGH = 15, MOST = 60, REST = 60000; // plays before the picks are read; answers worth reading; pause after a refusal (ms)
let restUntil = 0;
const info = async key => {
  if (Date.now() < restUntil) return null;
  try {
    const r = await fetch(`${API}/info/${ANS_NS}/${key}`, { mode: "cors" });
    if (r.status === 429) restUntil = Date.now() + REST;
    return r.ok ? Math.max(0, +(await r.json())?.value || 0) : null;
  } catch { return null; }
};
// Every key's number, a few at a time; null as soon as one is refused (a half-read list would be wrong).
async function readAll(keys) {
  const vals = [];
  for (let i = 0; i < keys.length; i += 4) {
    if (i) await new Promise(r => setTimeout(r, 500));
    vals.push(...await Promise.all(keys.slice(i, i + 4).map(info)));
    if (vals.includes(null)) return null;
  }
  return vals;
}

// One player answered a question: count the answer they gave (or only the question, for a miss or a skip).
export function countAnswer(gameId, q, ans) {
  if (!live()) return;
  const hitA = key => fetch(`${API}/hit/${ANS_NS}/${key}`, { mode: "cors", keepalive: true }).catch(() => {});
  pending = Promise.all([hitA(qKey(gameId, q)), ans && hitA(aKey(gameId, q, ans))]);
}
// The counts for a question: { total, per: Map(answer -> count), or null while too few have played it }; null when unavailable.
export async function readAnswers(gameId, q, answers) {
  if (!live()) return null;
  await Promise.race([pending, new Promise(r => setTimeout(r, 3000))]);
  const total = await info(qKey(gameId, q));
  if (total === null) return null;
  const vals = total >= ENOUGH && answers.length <= MOST ? await readAll(answers.map(a => aKey(gameId, q, a))) : null;
  return { total, per: vals && new Map(answers.map((a, i) => [a, vals[i]])) };
}

// Real picks per answer right now, for scoring (no waiting on this player's own answer); null when unavailable or too few to matter.
export async function readCounts(gameId, q, answers) {
  if (!live() || answers.length > MOST) return null;
  const total = await info(qKey(gameId, q));
  return total >= ENOUGH ? readAll(answers.map(a => aKey(gameId, q, a))) : null;
}
