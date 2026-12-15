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
  const seen = new Set();
  for (const [q] of questions) { if (seen.has(q)) throw new Error(`${id}: question repeated: ${q}`); seen.add(q); }
  const J = v => JSON.stringify(v);
  const text = `// Generated by scripts/build-data.mjs from data-src/${id}.mjs. Edit that file, not this one.\n` +
    `// Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]\n` +
    `const E = [\n${ents.map(([ar, en, , al]) => J([ar, en, al])).join(",\n")}\n];\n` +
    `const Q = [\n${questions.map(J).join(",\n")}\n];\n` +
    `export const QUESTIONS = Q.map(([q, a]) => ({ q, a: a.map(([i, p]) => [E[i][0], E[i][1], p, E[i][2]]) }));\n`;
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
