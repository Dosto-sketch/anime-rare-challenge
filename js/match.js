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
// Does the input also hold the name of someone else from this game? ("لوفي زورو سانجي" is three guesses in
// one, not one answer with extra words.) Returns "word" when another name is typed as its own word (or two
// words), "inside" when it only shows up glued into the rest of the text, else null.
// `al` is the name we found inside the input, if the match was of that kind.
function otherName(Q, input, x, ans, al) {
  const tokens = String(input).split(/[\s،,؛;/&+._-]+/).map(norm).filter(Boolean);
  const grams = new Set([...tokens, ...tokens.slice(1).map((t, i) => tokens[i] + t), ...tokens.slice(2).map((t, i) => tokens[i] + tokens[i + 1] + t)]); // up to three, for "U.S.S"
  // words that are part of one of this answer's own names ("بيغ" in "بيغ مام") don't count
  const mine = g => ans.aliases.some(n => n.includes(g));
  for (const o of Q.names || []) if (o.ans.ent !== ans.ent && o.n.length >= 2 && grams.has(o.n) && !mine(o.n)) return "word";
  if (!al) return null;
  const rest = x.split(al).join(" ");
  for (const o of Q.names || []) if (o.ans.ent !== ans.ent && o.n.length >= 4 && rest.includes(o.n)) return "inside";
  return null;
}
// One of the answer's longer names with a one-letter slip ("kurozmi orochi", "صلاح الشهري")? That is one name,
// even if the slip happens to spell someone else's name.
const oneSlipFrom = (ans, x) => ans.aliases.some(n => n.length >= 6 && lev(n, x, 1) <= 1);
// strict=true only accepts a name typed whole (or with a typo): no extra words and no "sounds like".
// It is the second try when the first match turned out to hold two names.
export function findAnswer(Q, input, strict = false) {
  const x = norm(input), lx = loose(input);
  if (!x) return -1;
  let best = -1, bestScore = 0, fuzzy = null, inside = null;
  const take = (score, idx, f, al = null) => { if (score > bestScore) { bestScore = score; best = idx; fuzzy = f; inside = al; } };
  Q.a.forEach((ans, idx) => {
    for (const al of ans.aliases) {
      if (al === x) take(1000 + al.length, idx, null);
      else if (!strict && al.length >= 4 && x.includes(al)) take(500 + al.length, idx, null, al);
      else if (x.length >= 4 && al.includes(x) && x.length >= al.length * 0.6) take(400 + x.length, idx, null);
      else {
        const max = typoBudget(al.length), dist = max ? lev(al, x, max) : 99;
        if (dist <= max) take(300 - dist * 10, idx, { dist, loose: false });
      }
    }
    if (!strict) for (const al of ans.loose) {
      if (al.length < 3) continue;
      const max = looseBudget(al.length), dist = al === lx ? 0 : max ? lev(al, lx, max) : 99;
      if (dist <= max) take(250 - dist * 10, idx, { dist, loose: true });
    }
  });
  if (best >= 0 && fuzzy && closerElsewhere(Q, Q.a[best], x, lx)) return -1;
  // Only a "name plus extra words" match can hide a second guess. (A whole input that is one name with a typo
  // is left alone: a typo can easily turn a word into someone else's name, like "بونو فيرنانديز".)
  if (best >= 0 && (inside || (strict && bestScore < 1000)) && !oneSlipFrom(Q.a[best], x) && otherName(Q, input, x, Q.a[best], inside)) {
    return strict ? -1 : findAnswer(Q, input, true);
  }
  return best;
}
export { pointsOf as pointsFor } from "./rarity.js";

// Prepare normalized aliases once per game, and give every question the list of all names in its game.
// Words that mean the same thing in an answer: a player who types «العاصفة» for «الإعصار» is right.
// Each group is swapped word for word (with or without «ال»), so «مشفى الولاية» also finds «مستشفى الولاية».
const SYNONYMS = [
  ["إعصار", "عاصفة", "زوبعة"], ["مستشفى", "مشفى"], ["طبيب", "دكتور"], ["شرطي", "بوليس"], ["محقق", "مخبر"],
  ["بيت", "منزل", "دار"], ["قارب", "مركب", "سفينة"], ["سجن", "معتقل"], ["مدرسة", "أكاديمية"], ["جدار", "سور"],
  ["غابة", "أدغال"], ["بحر", "محيط"], ["عملاق", "تيتان"], ["زعيم", "رئيس", "قائد"], ["معلم", "مدرس", "أستاذ"],
  ["صديق", "رفيق"], ["أب", "والد"], ["أم", "والدة"], ["أخ", "شقيق"], ["أخت", "شقيقة"], ["عصابة", "مافيا"],
  ["انفجار", "تفجير"], ["قنبلة", "متفجرات"], ["مخدرات", "مخدر"], ["مرض", "داء"], ["حرب", "معركة"],
  ["موت", "وفاة"], ["اغتيال", "قتل"], ["سيف", "نصل"], ["طريق", "درب"], ["مدينة", "بلدة"], ["قلعة", "حصن"],
];
const SYN = new Map();
for (const g of SYNONYMS) for (const w of g) SYN.set(norm(w), g);
// Other ways to write a name: every synonym of each of its words, one word swapped at a time.
function withSynonyms(name) {
  const words = String(name).split(/\s+/), out = [];
  words.forEach((w, i) => {
    const al = /^(ال|وال)/.exec(w)?.[0] || "", g = SYN.get(norm(w.slice(al.length))) || SYN.get(norm(w));
    if (!g) return;
    for (const alt of g) if (norm(alt) !== norm(w.slice(al.length))) out.push([...words.slice(0, i), al + alt, ...words.slice(i + 1)].join(" "));
  });
  return out;
}

export function prepGame(g) {
  if (g.allNames) return;
  g.allNames = [];
  g.questions.forEach((Q, qi) => Q.a.forEach(ans => {
    const names = [ans[0], ans[1], ...ans[3]];
    ans.aliases = [...new Set([...names, ...names.flatMap(withSynonyms)].map(norm).filter(Boolean))];
    ans.loose = [...new Set(ans.aliases.map(loose).filter(Boolean))];
    ans.aliases.forEach(al => g.allNames.push({ n: al, l: loose(al), qi, ans }));
  }));
  // Answers that share any alias are the same person (or thing) across questions: give them one id.
  const all = g.questions.flatMap(Q => Q.a), owner = new Map();
  all.forEach((ans, i) => { ans.ent = i; });
  const root = a => { while (a.ent !== all[a.ent].ent) a.ent = all[a.ent].ent; return all[a.ent]; };
  for (const ans of all) for (const al of ans.aliases) {
    const o = owner.get(al);
    if (!o) owner.set(al, ans); else { const r1 = root(o), r2 = root(ans); if (r1 !== r2) r2.ent = r1.ent; }
  }
  for (const ans of all) ans.ent = root(ans).ent;
  g.questions.forEach(Q => { Q.names = g.allNames; });
}

// For the hint under the answer box: did the player type more than one name from this game?
// Reads names word by word, longest first, so "بيغ مام" is one name and not "بيغ" + "مام".
export function severalNames(Q, input) {
  const tokens = String(input).split(/[\s،,؛;/&+._-]+/).map(norm).filter(Boolean);
  const byName = new Map();
  for (const o of Q.names || []) if (o.n.length >= 3) byName.set(o.n, o.ans.ent);
  const used = new Array(tokens.length).fill(false), ents = new Set();
  for (let len = Math.min(4, tokens.length); len >= 1; len--) for (let i = 0; i + len <= tokens.length; i++) {
    if (used.slice(i, i + len).some(Boolean)) continue;
    const ent = byName.get(tokens.slice(i, i + len).join(""));
    if (ent === undefined) continue;
    ents.add(ent); used.fill(true, i, i + len);
  }
  return ents.size >= 2;
}

// ---------- The same-word game: two words count as the same when they match after norm(), or are listed together ----------
export const SYNC_PTS = 100;
export function syncKey(Q, text) {
  let k = norm(text);
  if (k.length >= 5) k = k.replace(/^ال/, "");
  for (const group of Q.same || []) {
    const keys = group.map(w => { const n = norm(w); return n.length >= 5 ? n.replace(/^ال/, "") : n; });
    if (keys.includes(k)) return keys[0];
  }
  return k;
}
// Everyone's answers to one question -> each player's points (all or nothing).
export function syncScore(Q, texts) {
  const keys = texts.map(t => t ? syncKey(Q, t) : "");
  const all = keys.length > 1 && keys[0] && keys.every(k => k === keys[0]);
  return { all, pts: all ? SYNC_PTS : 0, keys };
}
