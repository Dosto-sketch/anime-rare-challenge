// Questions you have already played in a game, kept on this device, so a new round
// asks ones you have not seen until the whole bank is used up, then starts over.
const key = id => `oddo-seen-${id}`;

// A short, stable id for a question text (FNV-1a), so the list stays small.
export function qid(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

export function loadSeen(id) {
  try { return new Set(JSON.parse(localStorage.getItem(key(id)) || "[]")); } catch { return new Set(); }
}
export function clearSeen(id) { try { localStorage.removeItem(key(id)); } catch {} }
export function markSeen(id, text) {
  const s = loadSeen(id); s.add(qid(text));
  try { localStorage.setItem(key(id), JSON.stringify([...s])); } catch {}
}

// Pure: from shuffled candidate indexes take n, unseen first.
// reset = the unseen ones ran out, so the caller starts a new cycle.
export function orderUnseen(indexes, textOf, seen, n) {
  const fresh = [], old = [];
  for (const i of indexes) (seen.has(qid(textOf(i))) ? old : fresh).push(i);
  if (fresh.length >= n) return { order: fresh.slice(0, n), reset: false };
  return { order: fresh.concat(old).slice(0, n), reset: true };
}
