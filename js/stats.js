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
