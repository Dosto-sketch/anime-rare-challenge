// Which questions a round asks. Every question carries d (scripts/build-data.mjs): 0 anybody who knows the work can
// answer, 1 close to another one, 2 for those who know it by heart. A round takes the ones not played on this device yet,
// the open ones before the narrow ones, never two with the same answers, and puts the easy ones first.
import { qid, loadSeen, clearSeen, markSeen } from "./seen.js";

export function shuffled(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// The same numbers for the same seed, on every device (the daily challenge).
export function seeded(text) { let h = 0x811c9dc5; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const names = Q => Q.names_ ||= new Set(Q.a.map(a => a[1]));
// How much of the shorter list is also in the other one.
export function overlap(A, B) { const a = names(A), b = names(B), [s, l] = a.size < b.size ? [a, b] : [b, a]; let n = 0; for (const x of s) if (l.has(x)) n++; return n / s.size; }
const SAME = .6;

// Pure. reset: everything was played already, so a new cycle starts.
export function pickRound(Qs, n, { seen = new Set(), min = 5, rnd = Math.random, ok = () => true } = {}) {
  const all = shuffled(Qs.map((_, i) => i), rnd).filter(i => (Qs[i].a?.length || 0) >= min && ok(Qs[i])), old = i => seen.has(qid(Qs[i].q)) ? 1 : 0;
  const line = all.map((i, k) => [old(i), Qs[i].d || 0, k, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map(x => x[3]);
  const order = [], left = [];
  for (const i of line) { if (order.length >= n) break; (order.some(j => overlap(Qs[i], Qs[j]) > SAME) ? left : order).push(i); }
  for (const i of left) if (order.length < n) order.push(i); // too few that differ: better alike than a short round
  const at = new Map(order.map((i, k) => [i, k]));
  return { order: order.sort((a, b) => (Qs[a].d || 0) - (Qs[b].d || 0) || at.get(a) - at.get(b)), reset: order.length > 0 && all.filter(i => !old(i)).length < n };
}
// For a table of friends: its own memory, so an evening does not ask what the last one did. Takes one or more questions.
export function forTable(theme, Qs, n, opts = {}) {
  const key = "g-" + theme, { order, reset } = pickRound(Qs, n, { ...opts, seen: loadSeen(key) });
  if (reset) clearSeen(key);
  const l = order.map(i => Qs[i]); l.forEach(q => markSeen(key, q.q)); return l;
}
