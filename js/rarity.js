// How rare an answer is: our own estimate at first, then more and more what players really pick.
// Our estimate counts as PRIOR_WEIGHT players, so a question nobody has played uses it as is,
// and after ~10× that many real picks the players' choices make up ~90% of the number.
// (It was 30: with a few dozen players on the site, two or three friends picking the same answer turned a
// question's order around.)
export const PRIOR_WEIGHT = 150;

// prior: percents (one per answer, ~100 in all); counts: real picks per answer, or null.
// Returns percents from 0.05 to 99, to a thousandth (an answer is never "free" or worth nothing).
export function blend(prior, counts, w = PRIOR_WEIGHT) {
  if (!Array.isArray(counts) || counts.length !== prior.length) return prior.slice();
  const n = counts.reduce((s, c) => s + Math.max(0, +c || 0), 0);
  if (!n) return prior.slice();
  return prior.map((p, i) => {
    const pct = (Math.max(0, +counts[i] || 0) + w * p / 100) / (n + w) * 100;
    return Math.min(99, Math.max(.05, +pct.toFixed(3)));
  });
}

// Points for an answer, measured against the most common answer of the same question: that one is worth
// 10, and the rarer an answer is next to it, the closer it gets to 100. (Plain 100 − % made almost every answer
// "rare": ten answers share 100%, so even the favourite had only ~20%.)
export function pointsOf(pct, rates) {
  const top = Math.max(.05, ...(rates || [pct]));
  return Math.max(10, Math.min(placeCap(pct, rates), Math.round(10 + 90 * (1 - pct / top))));
}
// A long list is nearly all small numbers, so the share alone made two thirds of a fifty-answer question "legendary".
// The place in the list counts too: legendary (93 and up) is kept for the last tenth, epic (82) for the last 30%.
// Answers with the same share stand in the same place (the middle of them).
const PLACES = [[0, 40], [.2, 60], [.45, 74], [.7, 82], [.9, 93], [1, 99]];
function placeCap(pct, rates) {
  if (!rates || rates.length < 2) return 100;
  let more = 0, same = 0;
  for (const r of rates) { if (r > pct) more++; else if (r === pct) same++; }
  const t = Math.min(1, (more + Math.max(0, same - 1) / 2) / (rates.length - 1));
  const k = Math.max(1, PLACES.findIndex(p => t <= p[0])), [x0, y0] = PLACES[k - 1], [x1, y1] = PLACES[k];
  return Math.round(y0 + (y1 - y0) * (t - x0) / (x1 - x0));
}
// The share as it is written: whole percents, and «أقل من 1» under one.
export const pctText = pct => pct < 1 ? "أقل من 1٪" : `${Math.round(pct)}٪`;

// A rates list from someone else (an online room): numbers 0.05–99, one per answer, or null.
export const cleanRates = (r, len) =>
  Array.isArray(r) && r.length === len && r.every(x => typeof x === "number" && x >= .05 && x <= 99) ? r.slice() : null;
