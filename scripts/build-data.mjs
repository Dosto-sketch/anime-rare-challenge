// Builds the question banks (js/data/<id>.js) from their sources (data-src/<id>.mjs).
//   node scripts/build-data.mjs          build every bank
//   node scripts/build-data.mjs op bb    build some
//
// Why a build step: the points have to agree with each other. Every answer is an entity with ONE
// fame score for its show (how readily a fan thinks of it: about 140 for the lead, 100 for the big names,
// 1 for a one-scene extra). A question's pick rates are fame^2 shared out to 100, so a famous answer is a
// cheap answer in every question it appears in, and a forgotten one is always worth more. The square is what
// makes the obvious answer stand out, as it does when people are asked: many say the lead.
// Nothing is typed as a percentage by hand.
//
// A source file exports:
//   E    { key: [arabic, english, fame, [aliases]] }       fame may be null: then it comes from
//        data-src/<id>.fame.json (English name -> fame, e.g. from MyAnimeList favourites)
//   Q    [ [question, answers], ... ]
//        answers: "k1 k2 k3", or an array of: "key" | ["key", boost] | [arabic, english, fame, [aliases]]
//        boost (default 1) scales a fame inside one question, for an answer that question makes obvious
//        (the swordsman in "name a swordsman").
//
// Real numbers: when data-src/wiki/<id>.json exists (from fetch-wiki.mjs), a question's rates come from
// one real measure for all its answers, the one that covers most of them:
//   fan-wiki links to the answer's page (weight = links^1.5: links alone run flatter than how often people
//   name the lead), or
//   views of its Wikipedia article (weight = views^0.75: views run from thousands to millions).
// The measure must cover at least 60% of the answers (and 2). An answer it does not cover gets a weight
// from its fame, put on the same scale as the covered answers (the median ratio between the two). A question
// no measure covers keeps fame^2 as above.
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { norm, findAnswer, prepGame } from "../js/match.js";
import { GAMES } from "../js/games.js";
const CAT = Object.fromEntries(Object.values(GAMES).map(g => [g.id, g.cat]));

const SRC = new URL("../data-src/", import.meta.url), OUT = new URL("../js/data/", import.meta.url);
const MAX_ANSWERS = 75;
// data-src/fix/<id>.json: the December 2026 review, after players said answers were missing or out of order.
//   keep: the questions worth asking (closed sets); null keeps them all.
//   q: question -> { q: new wording, add: [[Arabic, English, aliases, weight]], del: [English] }
// A weight is on the same 0-100 scale as the rates it joins; the question is then shared out to 100 again.
const review = id => { const u = new URL(`fix/${id}.json`, SRC); return existsSync(u) ? JSON.parse(readFileSync(u, "utf8")) : { keep: null, q: {} }; };

// data-src/more/<id>.json: what players (real and simulated) typed that was right but not listed.
//   al: English name -> more ways to write it.   q: question (its final wording) -> { add: [...], del: [...] } as above.
const extra = id => { const u = new URL(`more/${id}.json`, SRC); return existsSync(u) ? JSON.parse(readFileSync(u, "utf8")) : { al: {}, q: {} }; };

// Shares of about 100, to a hundredth of a percent, each 0.05..99. (They were whole percents: in a question with fifty
// answers two thirds of them came out as 1%, so a well-known answer was worth as much as a forgotten one.)
export function shares(weights) {
  const sum = weights.reduce((s, w) => s + w, 0);
  return weights.map(w => Math.min(99, Math.max(.05, +(w / sum * 100).toFixed(3))));
}

// Answers our estimate gave the same number are put in order by fame (then by their order in the source), each a little
// under the one before it and never below the next number down: without it a tail of twenty equals had no rarest answer.
// said: what a simulated player answered by themselves (data-src/said/<id>.json), first thought first. Such an answer
// is never among the rarest: it counts at least as much as the one that stands 60% of the way down.
export function spread(rows, fameOf, said = []) {
  const at = i => { const k = said.indexOf(i); return k < 0 ? 99 : k; };
  const sorted = rows.map(x => x[1]).sort((a, b) => b - a), floor = rows.length >= 10 ? sorted[Math.floor(rows.length * .6)] * 1.05 : 0;
  const s = rows.map(([i, v], k) => ({ i, v: at(i) < 99 ? Math.max(v, floor) : v, k }))
    .sort((a, b) => b.v - a.v || at(a.i) - at(b.i) || fameOf(b.i) - fameOf(a.i) || a.k - b.k);
  for (let x = 0; x < s.length;) {
    let y = x; while (y < s.length && s[y].v === s[x].v) y++;
    const v = s[x].v, low = Math.max(.8 * v, v - .8 * (v - (s[y]?.v ?? 0))), n = y - x;
    for (let k = x; k < y; k++) s[k].v = Math.max(.05, +(v - (v - low) * (k - x) / n).toFixed(3));
    x = y;
  }
  const sum = s.reduce((t, o) => t + o.v, 0);
  return s.map(o => [o.i, Math.min(99, Math.max(.05, +(o.v / sum * 100).toFixed(3)))]);
}

// data-src/plus/<id>.txt: the "at least forty questions each" round (December 2026). One item per block:
//   ? question                 then a line of answers, best known first: name ; name ; Arabic=English/alias/alias
//                              (a bare name must already be an answer of this bank: its Arabic, English or alias)
//   @12                        ask question 12 of the source again (fix.keep had dropped it), with optional lines
//   + answers   - answers   = new wording
//   ~ text                     stop asking the question that starts with this text (too wide: no closed answer set)
const splitAns = l => l.split(";").map(x => x.trim()).filter(Boolean);
function readPlus(id) {
  const u = new URL(`plus/${id}.txt`, SRC), ask = [], back = [], stop = [], errors = [];
  if (!existsSync(u)) return { ask, back, stop, errors };
  let cur = null;
  for (const l of readFileSync(u, "utf8").split(/\r?\n/).map(x => x.trim()).filter(x => x && !x.startsWith("//"))) {
    const body = l.slice(1).trim();
    if (l[0] === "?") ask.push(cur = { q: body.startsWith("!") ? body.slice(1) : "اذكر " + body, a: null });
    else if (l[0] === "@") back.push(cur = { n: +body, add: [], del: [], q: null });
    else if (l[0] === "~") stop.push(body);
    else if (cur && "add" in cur && l[0] === "+") cur.add = splitAns(body);
    else if (cur && "add" in cur && l[0] === "-") cur.del = splitAns(body);
    else if (cur && "add" in cur && l[0] === "=") cur.q = "اذكر " + body;
    else if (cur && cur.a === null) cur.a = splitAns(l);
    else errors.push(`${id}: stray line: ${l.slice(0, 80)}`);
  }
  return { ask, back, stop, errors };
}

// data-src/wide/<id>.txt: more right answers for the open questions («وش بتسوي لو...»), where nearly any sensible answer
// should count. One line per question: a piece of its text | answer/other ways to say it ; answer ; ...
// What the question already understands is skipped; the rest join its lower half, above the rarest.
function readWide(id) {
  const u = new URL(`wide/${id}.txt`, SRC);
  return existsSync(u) ? readFileSync(u, "utf8").split(/\r?\n/).filter(l => l.includes("|")).map(l => { const at = l.indexOf("|"); return [l.slice(0, at).trim(), splitAns(l.slice(at + 1))]; }) : [];
}

const MEASURES = [["w", n => Math.pow(n, 1.5)], ["p", n => Math.pow(n, 0.75)]];
export const usedMeasure = { w: 0, p: 0, fame: 0, ai: 0 };
// Weights for one question's answers [{key, fame, b}] (b: the question's boost for that answer).
// Question kinds players found pointless (December 2026 playtest): you have to have memorised a title or a
// credit, or the answer space is a whole season. They stay in data-src, but the game doesn't ask them.
const BAD = [
  /أغني|أغان|مقطوع|موسيق|مغن|غنّ|شارة|إندينغ/,                 // songs and music
  /حلقة|حلقات/,                                      // episode titles, "appeared in episode X"
  /ممثل|مؤدي|مؤدية|صوت ياباني|نجمًا ظهر/,                       // actors and voice actors (not «طاقم»: pirate and mob crews)
  /صناعة [^ا]*(?:ال)?[^ ]+$|وراء صناعة|استوديو|صناع|صنّاع|منتج|مخرج|ملحّن|ملحن/, // who made it
  /ظهرت? لأول مرة|ظهرت? في (?:الموسم|قوس|أنمي|نسخة)|من الموسم|في الموسم|مواسم|المواسم/, // "appeared in season / arc / version"
];
// Football questions whose true answers run into the hundreds: we can only ever list a few, so a right answer
// often wasn't counted. Closed sets stay (a squad of one year, award winners, hosts, the clubs of one player).
const FB_OPEN = [
  /^اذكر لاعبًا [^ ]+يًا(?: حاليًا)?$/, /^اذكر لاعبًا من الأوروغواي$/,           // "a Brazilian player"
  /مشهور/,                                                                      // "a famous striker"
  /^اذكر ناديًا (?:[^ ]+يًا|من )/,                                                // "an Italian club", "a club from London"
  /^اذكر مدربًا (?:[^ ]+يًا|درّب (?!ميسي|كريستيانو))/,                             // "an Italian coach", "a coach of Chelsea"
  /احترف|قائدًا ل|الهداف التاريخي|حارس مرمى سعوديًا|هداف الدوري|عربيًا لعب/,
  /مصطلح|مهارة|شيئًا موجودًا|سببًا|جائزة فردية|خطة لعب|ديربي|بطولة كرة قدم|بطولة للمنتخبات/,
  /^اذكر لاعبًا فاز (?:بدوري الأبطال|بالدوري [^ ]+) مع [^\d]+$/,                   // "won the league with Arsenal", any year
  /^اذكر مدربًا فاز بالدوري/,                                                     // every coach who ever won a league
];
const fbOpen = q => FB_OPEN.some(re => re.test(q)) || (/ لعب (?:ل|في|مع)/.test(q) && !/\d{4}/.test(q)); // "played for X" with no year
// Football seasons are real-world facts, not "who appeared in season 3": only the first patterns apply there.
export const badQuestion = (q, id) => id === "fb" ? BAD.slice(0, 4).some(re => re.test(q)) || fbOpen(q) : BAD.some(re => re.test(q));

export function weights(ans, real) {
  const fameW = a => Math.pow(a.fame * a.b, 2);
  if (!real) { usedMeasure.fame++; return ans.map(fameW); }
  let best = null;
  for (const [m, f] of MEASURES) {
    const cov = ans.filter(a => real[a.key]?.[m]?.[1] > 0).length;
    if (cov >= 2 && cov >= 0.6 * ans.length && (!best || cov > best.cov)) best = { m, f, cov };
  }
  if (!best) { usedMeasure.fame++; return ans.map(fameW); }
  usedMeasure[best.m]++;
  const val = a => real[a.key]?.[best.m]?.[1] > 0 ? best.f(real[a.key][best.m][1]) : null;
  // scale fame to the measure: weight ~ fame^2, so compare sqrt(weight) with fame
  const ratios = ans.filter(a => val(a) !== null).map(a => Math.sqrt(val(a)) / a.fame).sort((x, y) => x - y);
  const k = ratios[ratios.length >> 1];
  const realW = ans.map(a => (val(a) ?? Math.pow(a.fame * k, 2)) * a.b * a.b);
  // Blend with the estimate (geometric mean of the two shares): link counts move the order, but one noisy
  // count (a navbox that links every main character, a page that shares its name) can't take a question over.
  const share = w => { const t = w.reduce((x, y) => x + y, 0); return w.map(x => x / t); };
  const r = share(realW), f = share(ans.map(fameW));
  return r.map((x, i) => Math.sqrt(x * f[i]));
}

// Which questions a round starts with, by how well the answers themselves are known. In a work, its best known thirty are the
// ones named most, and highest, across the whole bank. 0: at least four of them answer the question, so whoever has watched it
// has something to say. 1: two or three do, or the answers are nearly those of a fuller question. 2: one or none, or a detail
// only a devoted fan keeps («someone who met ...»). In the general banks everybody knows the first answers: 0 or 1.
const TRIVIA = /^اذكر (?:شخصًا|شخصية|امرأة|طفلًا|رجلًا|أحدًا) (?:له |لها |لديه|لديها|عنده|عندها|تزوج|التقى|التقت|فقد|أراد|يعرف |تعرف |شارك في|شاركت في|جاء من|شكّ|حضر|حضرت|زار|زارت|اعتنى|اعتنت|تظاهر|تخفّى|انتحل|سُجن|حوكم)/;
export function levels(qs, work) {
  const sum = new Map(); for (const [, a, p] of qs) { const top = Math.max(...p); a.forEach((i, k) => sum.set(i, (sum.get(i) || 0) + Math.sqrt(p[k] / top))); }
  const stars = new Set([...sum].sort((x, y) => y[1] - x[1]).slice(0, 30).map(x => x[0]));
  // Places, weapons, powers and the like sit in one or two questions each: there a short question with a long list is an easy one.
  const times = new Map(); for (const [, a] of qs) a.forEach(i => times.set(i, (times.get(i) || 0) + 1));
  const d = qs.map(([q, a]) => { if (!work) return a.length < 6 ? 1 : 0;
    if (a.filter(i => times.get(i) > 2).length < a.length / 2) { const long = q.replace(/\(.*?\)/g, "").trim().split(/\s+/).length; return TRIVIA.test(q) || a.length < 6 ? 2 : long <= 7 && a.length >= 7 ? 0 : 1; }
    const n = a.filter(i => stars.has(i)).length; return n < 2 || (n < 4 && TRIVIA.test(q)) ? 2 : n < 4 || TRIVIA.test(q) ? 1 : 0; }), kept = [];
  qs.map((_, i) => i).filter(i => !d[i]).sort((x, y) => qs[y][1].length - qs[x][1].length).forEach(i => {
    const A = new Set(qs[i][1]); if (kept.some(k => { const n = qs[k][1].filter(x => A.has(x)).length; return n / (A.size + qs[k][1].length - n) > .7; })) d[i] = 1; else kept.push(i);
  });
  return d;
}

async function build(id) {
  const src = await import(new URL(`${id}.mjs`, SRC).href);
  const famePath = new URL(`${id}.fame.json`, SRC);
  const fameOf = existsSync(famePath) ? JSON.parse(readFileSync(famePath, "utf8")) : {};
  const E = src.E, ents = [], index = new Map(), keyOf = [];
  const aiPath = new URL(`ai/${id}.json`, SRC);
  const ai = existsSync(aiPath) ? JSON.parse(readFileSync(aiPath, "utf8")) : {};
  const realPath = new URL(`wiki/${id}.json`, SRC);
  const real = existsSync(realPath) ? JSON.parse(readFileSync(realPath, "utf8")) : null;
  const entity = (key, inline) => {
    if (inline) { const k = "\u0000" + inline[1]; if (!index.has(k)) { index.set(k, ents.length); ents.push(inline); } return index.get(k); }
    if (!E[key]) throw new Error(`${id}: unknown entity "${key}"`);
    if (!index.has(key)) {
      const [ar, en, fame, al] = E[key];
      const f = fame ?? fameOf[en];
      if (!(f >= 1)) throw new Error(`${id}: "${key}" (${en}) has no fame`);
      index.set(key, ents.length); keyOf[ents.length] = key; ents.push([ar, en, f, al || []]);
    }
    return index.get(key);
  };
  const more = extra(id), usedMore = new Set();
  const addTo = (rows, r, q) => {
    rows = rows.filter(([i]) => !(r.del || []).includes(ents[i][1]));
    for (const [ar, en, al, w] of r.add) {
      const k = keyByEn.get(en), i = k ? entity(k) : entity(null, [ar, en, 1, al]);
      if (rows.some(x => x[0] === i)) throw new Error(`${id}: "${en}" is already in: ${q}`);
      rows.push([i, w]);
    }
    if (rows.length > MAX_ANSWERS) throw new Error(`${id}: more than ${MAX_ANSWERS} answers: ${q}`);
    const s = shares(rows.map(x => x[1]));
    return rows.map((x, k) => [x[0], s[k]]).sort((a, b) => b[1] - a[1]);
  };
  const saidPath = new URL(`said/${id}.json`, SRC), saidOf = existsSync(saidPath) ? JSON.parse(readFileSync(saidPath, "utf8")) : {};
  const settle = (q, rows) => spread(rows, i => ents[i][2] || 1, (saidOf[q] || []).map(en => ents.findIndex(e => e[1] === en)));
  const finish = (q, rows) => { const m = more.q[q]; if (!m) return [q, settle(q, rows)]; usedMore.add(q); return [q, settle(q, addTo(rows, m, q))]; };
  const fix = review(id), keep = fix.keep && new Set(fix.keep), used = new Set();
  const keyByEn = new Map(Object.keys(E).map(k => [E[k][1], k]));
  const dropped = src.Q.filter(([q]) => badQuestion(q, id));
  if (dropped.length) console.log(`${id}: left out ${dropped.length} questions (songs, episodes, seasons, credits)`);
  const questions = src.Q.filter(([q]) => !badQuestion(q, id) && (!keep || keep.has(q))).map(([q, spec], qi) => {
    const list = typeof spec === "string" ? spec.trim().split(/\s+/) : spec;
    const picks = list.map(x => {
      if (typeof x === "string") return { i: entity(x), b: 1 };
      if (typeof x[2] === "number") return { i: entity(null, x), b: 1 };
      return { i: entity(x[0]), b: x[1] };
    });
    if (picks.length < 2) throw new Error(`${id} Q${qi}: needs 2+ answers`);
    if (picks.length > MAX_ANSWERS) throw new Error(`${id} Q${qi}: more than ${MAX_ANSWERS} answers`);
    if (new Set(picks.map(p => p.i)).size !== picks.length) throw new Error(`${id} Q${qi}: an answer is listed twice`);
    // First choice: the estimate of what fans say first (data-src/ai), when it covers every answer of the question.
    const est = ai[q], fromAI = est && picks.every(p => est[ents[p.i][1]] > 0);
    if (fromAI) usedMeasure.ai = (usedMeasure.ai || 0) + 1;
    const pct = shares(fromAI ? picks.map(p => est[ents[p.i][1]]) : weights(picks.map(p => ({ key: keyOf[p.i], fame: ents[p.i][2], b: p.b })), real));
    const r = fix.q[q];
    if (!r) return finish(q, picks.map((p, k) => [p.i, pct[k]]).sort((a, b) => b[1] - a[1]));
    used.add(q);
    return finish(r.q || q, addTo(picks.map((p, k) => [p.i, pct[k]]), r, q));
  });
  const lost = [...Object.keys(fix.q).filter(q => !used.has(q)), ...(fix.keep || []).filter(q => !src.Q.some(x => x[0] === q))];
  if (lost.length) throw new Error(`${id}: the review names questions that are not asked: ${lost.join(" | ")}`);
  const stray = Object.keys(more.q).filter(q => !usedMore.has(q));
  if (stray.length) throw new Error(`${id}: data-src/more names questions that are not asked: ${stray.join(" | ")}`);
  for (const e of ents) if (more.al[e[1]]) e[3] = [...new Set([...e[3], ...more.al[e[1]]])].filter(x => x !== e[0]);
  // The "plus" round: questions asked again, new ones, and the too-wide ones that stop.
  const plus = readPlus(id), bad = plus.errors;
  const byName = new Map(), full = new Map(), put = (n, k) => { const x = norm(n); if (x && !byName.has(x)) byName.set(x, k); };
  Object.keys(E).forEach(k => put(E[k][0], () => entity(k))); ents.forEach((e, i) => put(e[0], () => i));
  Object.keys(E).forEach(k => put(E[k][1], () => entity(k))); ents.forEach((e, i) => put(e[1], () => i));
  Object.keys(E).forEach(k => (E[k][3] || []).forEach(a => put(a, () => entity(k)))); ents.forEach((e, i) => (e[3] || []).forEach(a => put(a, () => i)));
  // With "Arabic=English" only a full name counts as the same answer (an alias such as «باتمان» for Bruce Wayne does not).
  Object.keys(E).forEach(k => [E[k][1], E[k][0]].forEach(n => { if (!full.has(norm(n))) full.set(norm(n), () => entity(k)); }));
  ents.forEach((e, i) => [e[1], e[0]].forEach(n => { if (!full.has(norm(n))) full.set(norm(n), () => i); }));
  // In the general banks a merge keeps the words this question used: the thing is one («Camera»), but it is written
  // «الكاميرا» here and «التصوير» there. (In a work a person has one name everywhere.)
  const own = /^(anime|series|movies|games|sports)$/.test(CAT[id]) ? null : new Map();
  const wrote = (q, i, ar) => { if (own && norm(ents[i][0]) !== norm(ar)) { if (!own.has(q)) own.set(q, new Map()); own.get(q).set(i, ar); } };
  const named = (s, q) => {
    const at = s.indexOf("=");
    // A bank that is only a list (OWN): a name is enough, and what follows a slash is another way to write it.
    if (at < 0 && src.OWN) { const [ar, ...al] = s.split("/").map(x => x.trim()).filter(Boolean), f = byName.get(norm(ar)), i = f ? f() : entity(null, [ar, ar, 1, al]); if (f && al.length) ents[i][3] = [...new Set([...ents[i][3], ...al])].filter(x => x !== ents[i][0]); put(ar, () => i); al.forEach(a => put(a, () => i)); return i; }
    if (at < 0) { const f = byName.get(norm(s)); if (!f) { bad.push(`${id}: unknown «${s}» | ${q}`); return -1; } return f(); }
    const ar = s.slice(0, at).trim(), [en, ...al] = s.slice(at + 1).split("/").map(x => x.trim()).filter(Boolean);
    const same = ents.findIndex(e => e[1].toLowerCase() === en.toLowerCase()), f = same >= 0 ? () => same : full.get(norm(en)) || full.get(norm(ar));
    const i = f ? f() : entity(null, [ar, en, 1, al]);
    if (!f) [ar, en].forEach(n => full.set(norm(n), () => i));
    if (f && process.env.MERGE && norm(ents[i][0]) !== norm(ar)) console.log(`  ${ar}=${en} → ${ents[i][0]}=${ents[i][1]} | ${q.slice(0, 60)}`);
    if (f) ents[i][3] = [...new Set([...ents[i][3], ar, ...al])].filter(x => x !== ents[i][0]);
    put(ar, () => i); al.forEach(a => put(a, () => i));
    if (f) wrote(q, i, ar);
    return i;
  };
  for (const b of plus.back) {
    const [q0, spec] = src.Q[b.n] || []; if (!q0) { bad.push(`${id}: no question ${b.n}`); continue; }
    const q = b.q || q0, est = ai[q0] || {};
    const list = (typeof spec === "string" ? spec.trim().split(/\s+/) : spec).map(x => typeof x === "string" ? entity(x) : typeof x[2] === "number" ? entity(null, x) : entity(x[0]));
    const del = new Set(b.del.map(x => named(x, q))), rows = list.filter(i => !del.has(i)).map((i, k) => [i, est[ents[i][1]] || Math.pow(ents[i][2] || 1, 2) / 400]);
    const mid = rows.map(x => x[1]).sort((x, y) => x - y)[rows.length >> 1];
    for (const x of b.add) { const i = named(x, q); if (i >= 0 && !rows.some(r => r[0] === i)) rows.push([i, mid]); }
    const t = rows.reduce((x, r) => x + r[1], 0);
    questions.push([q, settle(q, rows.map(([i, w]) => [i, w / t * 100]))]);
  }
  for (const { q, a } of plus.ask) {
    const rows = [];
    for (const x of a || []) { const i = named(x, q); if (i < 0) continue; if (rows.some(r => r[0] === i)) { bad.push(`${id}: twice «${x}» | ${q}`); continue; } rows.push([i, 1 / Math.pow(rows.length + 1.5, 1.1)]); }
    if (rows.length < 5) bad.push(`${id}: ${rows.length} answers | ${q}`);
    const t = rows.reduce((x, r) => x + r[1], 0);
    questions.push([q, settle(q, rows.map(([i, w]) => [i, w / t * 100]))]);
  }
  for (const s of plus.stop) { const k = questions.findIndex(([q]) => q.replace("اذكر ", "").startsWith(s)); if (k < 0) bad.push(`${id}: nothing to stop: ${s}`); else questions.splice(k, 1); }
  for (const [start, list] of readWide(id)) {
    const hits = questions.filter(([q]) => q.includes(start));
    if (hits.length !== 1) { bad.push(`${id}: ${hits.length} questions have «${start}»`); continue; }
    const Q = hits[0], [q, rows] = Q, g = { free: true, questions: [{ q, a: rows.map(([i, p]) => [own?.get(q)?.get(i) || ents[i][0], ents[i][1], p, [ents[i][0], ...(ents[i][3] || [])]]) }] };
    prepGame(g);
    const fresh = [], said = new Set();
    for (const x of list) {
      const [ar, ...al] = x.split("/").map(y => y.trim()).filter(Boolean);
      if (said.has(norm(ar)) || [ar, ...al].some(n => findAnswer(g.questions[0], n) >= 0)) continue;
      [ar, ...al].forEach(n => said.add(norm(n)));
      const same = ents.findIndex(e => norm(e[0]) === norm(ar)), i = same >= 0 ? same : entity(null, [ar, ar, 1, al]);
      if (rows.some(r => r[0] === i) || fresh.includes(i)) continue;
      if (same >= 0) ents[i][3] = [...new Set([...ents[i][3], ...al])].filter(n => n !== ents[i][0]);
      fresh.push(i);
    }
    const take = fresh.slice(0, MAX_ANSWERS - rows.length), p = rows.map(r => r[1]).sort((a, b) => b - a), hi = p[p.length >> 1], lo = Math.min(hi, p.at(-1) * 1.15);
    let all = [...rows, ...take.map((i, k) => [i, hi - (hi - lo) * k / Math.max(1, take.length)])];
    // A longer list flattens: pull it open again, so that its rarest answer is a twentieth of its commonest.
    const top = Math.max(...all.map(r => r[1])), end = Math.min(...all.map(r => r[1])), pull = end / top > .05 && end < top ? Math.log(.05) / Math.log(end / top) : 1;
    all = all.map(([i, w]) => [i, top * Math.pow(w / top, pull)]);
    Q[1] = settle(q, all);
    if (process.env.WIDE) console.log(`  ${rows.length} + ${take.length} | ${q}`);
  }
  if (bad.length) { console.log(bad.join("\n")); process.exitCode = 1; }
  // Nothing about tribes or clans, in any bank (the owner's rule): no question about them, no answer that is one.
  const TRIBE = /قبيل|قبائل|عشير|عشائر/;
  for (let k = questions.length - 1; k >= 0; k--) if (TRIBE.test(questions[k][0])) questions.splice(k, 1);
  for (const e of ents) { e[0] = e[0].replace(/^(?:عشيرة|قبيلة) (?=.)/, ""); e[3] = e[3].filter(x => !TRIBE.test(x)); }
  for (const Q of questions) { const n = Q[1].length; Q[1] = Q[1].filter(([i]) => !TRIBE.test(ents[i][0])); if (Q[1].length < n) { const w = shares(Q[1].map(x => x[1])); Q[1].forEach((x, k) => { x[1] = w[k]; }); } }
  const shown = (q, i) => own?.get(q)?.get(i);
  const seen = new Set();
  for (const [q] of questions) { if (seen.has(q)) throw new Error(`${id}: question repeated: ${q}`); seen.add(q); }
  // A second name two answers of one question share («المستشفى» for both hospitals) stays with the one whose real
  // name it is, or else with the better known one. A question lists what its answers lose as [answer, rate, [names]].
  const clash = new Set();
  for (let again = true, round = 0; again && round < 6; round++) {
    again = false; clash.clear();
    const g = { questions: questions.map(([q, a]) => ({ q, rows: a, a: a.map(([i, p, no = []]) => [shown(q, i) || ents[i][0], ents[i][1], p, [...(shown(q, i) ? [ents[i][0]] : []), ...(ents[i][3] || []).filter(n => norm(n) !== norm(shown(q, i) || ""))].filter(n => !no.includes(n))]) })) };
    prepGame(g);
    for (const Q of g.questions) Q.a.forEach((a, k) => [a[0], a[1], ...a[3]].forEach((w, n) => {
      const got = findAnswer(Q, w), rival = got >= 0 && got !== k ? Q.a[got][3].filter(x => norm(x) === norm(w)) : [];
      const twin = Q.a.findIndex((b, j) => j !== k && [b[0], b[1], ...b[3]].some(x => norm(x) === norm(w)));
      if (got === k && (n < 2 || twin < 0 || twin > k)) return;
      const lose = (j, names) => { const r = Q.rows[j]; r[2] = [...new Set([...(r[2] || []), ...names])]; again = true; };
      if (n >= 2) lose(k, [w]);
      else if (got !== k && rival.length) lose(got, rival);
      else if (got !== k) clash.add(`${id}: «${w}» (${a[1]}) reads as ${Q.a[got]?.[1]} | ${Q.q}`);
    }));
  }
  if (clash.size) { console.log([...clash].join("\n")); process.exitCode = 1; }
  const J = v => JSON.stringify(v), lv = levels(questions.map(([q, a]) => [q, a.map(x => x[0]), a.map(x => x[1])]), !own);
  const enFile = new URL(`en/a/${id}.txt`, SRC), en = existsSync(enFile) && Object.fromEntries(readFileSync(enFile, "utf8").replace(/\r/g, "").trim().split("\n").map(l => { const k = l.lastIndexOf("="); return [l.slice(0, k), l.slice(k + 1)]; }));
  const text = `// Generated by scripts/build-data.mjs from data-src/${id}.mjs. Edit that file, not this one.\n` +
    `// Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]\n` +
    `const E = [\n${ents.map(([ar, en, , al]) => J([ar, en, al])).join(",\n")}\n];\n` +
    `const Q = [\n${questions.map(([q, a], k) => J([q, a.map(([i, p, no]) => { const w = shown(q, i); return w ? [i, p, no || 0, w] : no ? [i, p, no] : [i, p]; }), ...(lv[k] ? [lv[k]] : [])])).join(",\n")}\n];\n` +
    `const L = (e, no, w) => no || w ? (w ? [e[0], ...e[2].filter(n => n !== w)] : e[2]).filter(n => !(no || []).includes(n)) : e[2];\n` +
    `// d: 0 asked first, 1 much like another question here, 2 narrow or for experts\n` +
    (en ? `// the English of the names that have none above (from data-src/en/a): what a player in English sees, and may type\nconst N = ${J(en)};\n` +
    `export const QUESTIONS = Q.map(([q, a, d = 0]) => ({ q, d, a: a.map(([i, p, no, w]) => { const n = w || E[i][0], x = [n, E[i][1], p, L(E[i], no, w)]; if (N[n]) x.push(N[n]); return x; }) }));\n`
    : `export const QUESTIONS = Q.map(([q, a, d = 0]) => ({ q, d, a: a.map(([i, p, no, w]) => [w || E[i][0], E[i][1], p, L(E[i], no, w)]) }));\n`);
  writeFileSync(new URL(`${id}.js`, OUT), text);
  return questions.filter(([, a]) => a.length >= 5).length; // playable: the game only asks questions with 5+ answers
}

// Build only when run (the tests import weights() from here).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = process.argv.slice(2).length ? process.argv.slice(2)
    : readdirSync(SRC).filter(f => /^[a-z0-9]+\.mjs$/.test(f)).map(f => f.replace(".mjs", ""));
  const counts = {};
  for (const id of ids) {
    Object.keys(usedMeasure).forEach(k => { usedMeasure[k] = 0; });
    counts[id] = await build(id);
    console.log(`${id}: ${counts[id]} playable questions (5+ answers); rates from AI estimate ${usedMeasure.ai || 0}, fan wiki ${usedMeasure.w}, Wikipedia ${usedMeasure.p}, fame ${usedMeasure.fame}`);
  }
  // how many questions each bank has, for the game list (without loading every bank)
  const countsPath = new URL("counts.js", OUT);
  const all = existsSync(countsPath) ? JSON.parse(readFileSync(countsPath, "utf8").match(/= (\{.*\});/)[1]) : {};
  Object.assign(all, counts);
  writeFileSync(countsPath, `// Generated by scripts/build-data.mjs\nexport const COUNTS = ${JSON.stringify(all)};\n`);
}
