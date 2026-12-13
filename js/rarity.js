// How rare an answer is: our own estimate at first, then more and more what players really pick.
// Our estimate counts as PRIOR_WEIGHT players, so a question nobody has played uses it as is,
// and after ~10× that many real picks the players' choices make up ~90% of the number.
// (It was 30: with a few dozen players on the site, two or three friends picking the same answer turned a
// question's order around.)
export const PRIOR_WEIGHT = 150;

// prior: whole percents (one per answer, ~100 in all); counts: real picks per answer, or null.
// Returns whole percents from 1 to 99 (an answer is never "free" or worth nothing).
export function blend(prior, counts, w = PRIOR_WEIGHT) {
  if (!Array.isArray(counts) || counts.length !== prior.length) return prior.slice();
  const n = counts.reduce((s, c) => s + Math.max(0, +c || 0), 0);
  if (!n) return prior.slice();
  return prior.map((p, i) => {
    const pct = (Math.max(0, +counts[i] || 0) + w * p / 100) / (n + w) * 100;
    return Math.min(99, Math.max(1, Math.round(pct)));
  });
}

// Points for an answer, measured against the most common answer of the same question: that one is worth
// 10, and the rarer an answer is next to it, the closer it gets to 100. (Plain 100 − % made almost every answer
// "rare": ten answers share 100%, so even the favourite had only ~20%.)
export function pointsOf(pct, rates) {
  const top = Math.max(1, ...(rates || [pct]));
  return Math.max(10, Math.min(100, Math.round(10 + 90 * (1 - pct / top))));
}

// A rates list from someone else (an online room): whole numbers 1–99, one per answer, or null.
export const cleanRates = (r, len) =>
  Array.isArray(r) && r.length === len && r.every(x => Number.isInteger(x) && x >= 1 && x <= 99) ? r.slice() : null;
