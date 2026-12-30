// ---------- Matching: turns what the player typed into one of the question's answers (or -1) ----------
export function norm(s) {
  // Digits first: ٠-٩ sit inside the range of marks removed below. «فاكهة» is a filler word, unless it is the whole answer.
  const x = String(s).toLowerCase().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/c\+\+/g, "cpp").replace(/c#/g, "csharp")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC") // «Raúl» is «raul»
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[غق]/g, "ج");
  const plain = t => t.replace(/[^a-z0-9ء-ي]/g, "");
  return plain(x.replace(/فاكهه|no ?mi|devil ?fruit/g, "")) || plain(x);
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
  const mine = g => g.length > 1 && ans.aliases.some(n => n.includes(g)); // («ق» is a surah of its own, not a piece of «القصص»)
  for (const o of Q.names || []) if (o.ans.ent !== ans.ent && (o.n.length >= 2 || Q.a.includes(o.ans)) && grams.has(o.n) && !mine(o.n)) return "word";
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
  const i = matchAnswer(Q, input, strict);
  if (i >= 0 || strict) return i;
  for (const t of plainer(Q, input)) { const j = matchAnswer(Q, t, true), own = wordsOf(t).map(x => bare(norm(x)));
    if (j >= 0 && !Q.a.some((a, k) => k !== j && [a[0], ...a[3]].some(n => own.includes(plainName(Q, n))))) return j; }
  if (Q.free) return oneInside(Q, input);
  return partOf(Q, input);
}
// Part of a name, or its words the other way round: «بوليت» for «دوغلاس بوليت». Right when every word typed is in
// the name of exactly one answer, and what was typed is not somebody else's whole name.
function partOf(Q, input) {
  const split = s => wordsOf(s).map(x => bare(norm(x))).filter(Boolean);
  const w = split(input), x = norm(input);
  Q.words ||= new Set(split(Q.q).filter(y => y.length >= 3));
  if (!w.length || x.length < (/[a-z]/.test(x) ? 4 : 3)) return -1;
  const own = w.filter(y => !Q.words.has(y) && !TITLES.has(y) && !TITLES.has("ال" + y) && y.length > 2);
  if (!own.length) return -1;
  Q.parts ||= Q.a.map(a => ownNames(a).map(n => new Set(split(n))));
  const hit = Q.parts.flatMap((names, k) => names.some(n => w.every(y => n.has(y))) ? [k] : []);
  if (hit.length !== 1) return -1;
  const me = Q.a[hit[0]];
  return (Q.names || []).some(o => o.ans.ent !== me.ent && bare(o.n) === bare(x)) ? -1 : hit[0];
}
// A name without the words its question already says: «كو هيوغا» is «كو» in a question about the Hyuga clan.
const plainName = (Q, n) => wordsOf(n).map(x => bare(norm(x))).filter(x => !Q.words?.has(x)).join("") || bare(norm(n));
const wordsOf = s => String(s).split(/[\s،,؛;/&+._()«»"؟?:-]+/).filter(Boolean);
const bare = n => n.replace(/^(?:و?ال)(?=..)/, "");
// Words people put before a name that are not part of it.
const TITLES = new Set(["الملك", "الملكة", "الأمير", "الأميرة", "السير", "سير", "مايستر", "المايستر", "الدكتور", "دكتور", "الدكتورة", "ليدي", "لورد", "اللورد", "مستر", "السيد",
  "مطعم", "شركة", "مدينة", "قرية", "ملعب", "قوس", "معركة", "أسلوب", "فيلم", "جزيرة", "قلعة", "قبيلة", "شعار", "الشيخ", "المحقق", "الكابتن", "كابتن", "المدرب"].map(norm));
// The same answer said in full: «هيزاشي هيوغا» in a question about the Hyuga clan, «الملك إيريس» for «إيريس».
function plainer(Q, input) {
  const w = wordsOf(input); if (w.length < 2) return [];
  Q.words ||= new Set(wordsOf(Q.q).map(x => bare(norm(x))).filter(x => x.length >= 3));
  const out = [], a = w.filter(x => !Q.words.has(bare(norm(x))));
  // (a left-out word that is an answer by itself makes it two guesses)
  const cut = w.filter(x => !a.includes(x)).map(norm).join("");
  if (a.length && cut && !Q.a.some(y => y.aliases.some(n => cut.includes(bare(n))))) out.push(a.join(" "));
  const lead = w.map((_, i) => norm(w.slice(0, i + 1).join(""))); // («جزيرة آي» is a whole answer: its first word is not a title)
  if (TITLES.has(norm(w[0])) && !Q.a.some(y => y.aliases.some(n => lead.includes(n)))) out.push(w.slice(1).join(" "));
  return out;
}
// Everyday answers come as a sentence («أشرب بندول»): right when exactly one answer is in it, word for word.
function oneInside(Q, input) {
  const w = wordsOf(input).map(norm).filter(Boolean), used = w.map(() => false), hit = new Set();
  const names = Q.a.map(a => new Set(a.aliases.map(bare)));
  for (let len = Math.min(8, w.length); len >= 1; len--) for (let i = 0; i + len <= w.length; i++) {
    if (used.slice(i, i + len).some(Boolean)) continue;
    const g = bare(w.slice(i, i + len).join("")), g2 = bare(g.replace(/^و/, "")); // «والمفتاح»
    if (g.length < 2) continue;
    names.forEach((n, k) => { if (n.has(g) || (g2.length > 2 && n.has(g2))) { hit.add(k); used.fill(true, i, i + len); } });
  }
  return hit.size === 1 ? [...hit][0] : -1;
}
function matchAnswer(Q, input, strict = false) {
  const x = norm(input), lx = loose(input);
  if (!x) return -1;
  let best = -1, bestScore = 0, fuzzy = null, inside = null;
  const take = (score, idx, f, al = null) => { if (score > bestScore) { bestScore = score; best = idx; fuzzy = f; inside = al; } };
  Q.a.forEach((ans, idx) => {
    for (const al of ans.aliases) {
      if (al === x) take(1000 + al.length, idx, null);
      else if (bare(al) === bare(x)) take(900 + al.length, idx, null); // «الفلوس» is «فلوس»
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
    return strict ? -1 : matchAnswer(Q, input, true);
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

// Every name of an answer: Arabic, English, the others, and its English when the bank's own second name is not (a[4]).
const ownNames = a => a[4] ? [a[0], a[1], ...a[3], a[4]] : [a[0], a[1], ...a[3]];
// How a player in English shortens one of those: «airport» for "The airport", «jonah» for "Jonah (Yunus)".
const START = /^(?:the|an?|my|his|her|its|their|he's|she's|it's|they're|i'm|i was|i) /i;
const shorts = a => { if (!a[4]) return []; const n = a[4].replace(/[“”"]/g, ""), out = n.replace(/\s*\(.*?\)/g, ""), inn = /\((.*?)\)/.exec(n)?.[1]; return [n, out, inn].filter(Boolean).flatMap(x => [x, x.replace(START, "")]).filter(x => x !== a[4]); };
export function prepGame(g) {
  if (g.allNames) return;
  g.allNames = [];
  const plain = n => norm(n).replace(/^ال(?=..)/, "");
  g.questions.forEach((Q, qi) => {
   // «الأدغال» is no second name for «الغابة» in a question where both are answers.
   const said = new Map(); Q.a.forEach((a, i) => ownNames(a).forEach(n => said.set(plain(n), said.has(plain(n)) ? said.get(plain(n)) : i)));
   Q.a.forEach((a, i) => shorts(a).forEach(n => said.has(plain(n)) || said.set(plain(n), i)));
   Q.a.forEach((ans, ai) => {
    const names = ownNames(ans), extra = [...names.flatMap(withSynonyms), ...shorts(ans)].filter(n => (said.get(plain(n)) ?? ai) === ai);
    ans.aliases = [...new Set([...names, ...extra].map(norm).filter(Boolean))];
    ans.loose = [...new Set(ans.aliases.map(loose).filter(Boolean))];
    ans.aliases.forEach(al => g.allNames.push({ n: al, l: loose(al), qi, ans }));
   });
  });
  // Answers that share any alias are the same person (or thing) across questions: give them one id.
  const all = g.questions.flatMap(Q => Q.a), owner = new Map();
  all.forEach((ans, i) => { ans.ent = i; });
  const root = a => { while (a.ent !== all[a.ent].ent) a.ent = all[a.ent].ent; return all[a.ent]; };
  for (const ans of all) for (const al of ans.aliases) {
    const o = owner.get(al);
    if (!o) owner.set(al, ans); else { const r1 = root(o), r2 = root(ans); if (r1 !== r2) r2.ent = r1.ent; }
  }
  for (const ans of all) ans.ent = root(ans).ent;
  g.questions.forEach(Q => { Q.names = g.allNames; Q.free = !!g.free; });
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

// Is this answer written in the question itself («كيتيل» for a character of Ketil's farm)? Then it is never shown as a choice, and typing it doesn't count.
// A number or a small word the question doesn't have («ريزدنت إيفل 4») makes it an answer of its own.
const parts = s => s.replace(/[()\[\]]/g, " ").split(/[\s،,«»"'\-:/]+/).map(w => norm(w).replace(/^(?:وال|بال|لل|ال)(?=..)/, "")).filter(Boolean);
export function inAsk(q, a) { const Q = parts(q), A = parts(a.replace(/\s*[(\[][^\d)\]]*[)\]]/g, "")); return A.some(w => w.length > 2) && A.every(w => Q.includes(w)); }
