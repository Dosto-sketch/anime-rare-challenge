// ---------- Matching: turns what the player typed into one of the question's answers (or -1) ----------
export function norm(s) {
  return String(s).toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[غق]/g, "ج")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660))
    .replace(/فاكهه|no ?mi|devil ?fruit/g, "")
    .replace(/[^a-z0-9ء-ي]/g, "");
}
// A rougher "sounds like" form: merges letters people mix up, drops vowels after the first letter, collapses doubles.
export function loose(s) {
  let x = norm(s)
    .replace(/^ال(?=...)/, "")
    .replace(/[ثص]/g, "س").replace(/[ذظض]/g, "ز").replace(/ط/g, "ت").replace(/ح/g, "ه").replace(/ك/g, "ج").replace(/[عء]/g, "ا")
    .replace(/ph/g, "f").replace(/ck|c|q/g, "k").replace(/z/g, "s").replace(/y/g, "i").replace(/w/g, "u");
  x = x[0] ? x[0] + x.slice(1).replace(/[اويaeiou]/g, "") : x;
  return x.replace(/(.)\1+/g, "$1");
}
export function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 99;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1); // swapped letters
  }
  return d[a.length][b.length];
}
// how many typos we forgive for a word of this length
const typoBudget = n => n >= 10 ? 3 : n >= 6 ? 2 : n >= 4 ? 1 : 0;
const looseBudget = n => n >= 7 ? 2 : n >= 4 ? 1 : 0;
// How far the input is from a name, counting both spelling and sound.
const cost = (n, l, x, lx) => Math.min(lev(n, x, 3), 4) + Math.min(lev(l, lx, 3), 4);
// Fuzzy matches only count if no other name in the game (that isn't a right answer here) is as close.
function closerElsewhere(Q, ans, x, lx) {
  const mine = Math.min(...ans.aliases.map(al => cost(al, loose(al), x, lx)));
  for (const o of Q.names || []) {
    if (Q.a.includes(o.ans) || Q.a.some(a => a.aliases.includes(o.n))) continue;
    if (cost(o.n, o.l, x, lx) <= mine) return true;
  }
  return false;
}
export function findAnswer(Q, input) {
  const x = norm(input), lx = loose(input);
  if (!x) return -1;
  let best = -1, bestScore = 0, fuzzy = null;
  const take = (score, idx, f) => { if (score > bestScore) { bestScore = score; best = idx; fuzzy = f; } };
  Q.a.forEach((ans, idx) => {
    for (const al of ans.aliases) {
      if (al === x) take(1000 + al.length, idx, null);
      else if (al.length >= 4 && x.includes(al)) take(500 + al.length, idx, null);
      else if (x.length >= 4 && al.includes(x) && x.length >= al.length * 0.6) take(400 + x.length, idx, null);
      else {
        const max = typoBudget(al.length), dist = max ? lev(al, x, max) : 99;
        if (dist <= max) take(300 - dist * 10, idx, { dist, loose: false });
      }
    }
    for (const al of ans.loose) {
      if (al.length < 3) continue;
      const max = looseBudget(al.length), dist = al === lx ? 0 : max ? lev(al, lx, max) : 99;
      if (dist <= max) take(250 - dist * 10, idx, { dist, loose: true });
    }
  });
  if (best >= 0 && fuzzy && closerElsewhere(Q, Q.a[best], x, lx)) return -1;
  return best;
}
export const pointsFor = pct => 100 - pct;

// Prepare normalized aliases once per game, and give every question the list of all names in its game.
export function prepGame(g) {
  if (g.allNames) return;
  g.allNames = [];
  g.questions.forEach((Q, qi) => Q.a.forEach(ans => {
    ans.aliases = [...new Set([ans[0], ans[1], ...ans[3]].map(norm).filter(Boolean))];
    ans.loose = [...new Set(ans.aliases.map(loose).filter(Boolean))];
    ans.aliases.forEach(al => g.allNames.push({ n: al, l: loose(al), qi, ans }));
  }));
  g.questions.forEach(Q => { Q.names = g.allNames; });
}
