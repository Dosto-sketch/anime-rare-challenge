// Ten more games. Like the ones in play.js each is a small machine over one table: init, need, act, time, view. What they ask is
// in js/decks: hand-written lists with one settled answer each, or prompts about the people playing.
import { RULES, mix, any, pts, P, nm, live, boss, to, finish, byPoints, waitFor, names, word, asked, turnLine, same } from "./play.js";
import { norm } from "./match.js";
import { qid, loadSeen, clearSeen, markSeen } from "./seen.js";

// ---------- What each one can be played about: [id, name, the section whose look it wears] ----------
const S = { anime: ["anime", "أنميات", "anime"], series: ["series", "مسلسلات", "series"], movies: ["movies", "أفلام", "movies"], games: ["games", "ألعاب فيديو", "games"], sports: ["sports", "رياضة", "sports"], islam: ["islam", "إسلامي", "islam"], places: ["places", "جغرافيا", "places"], food: ["food", "أكل وشرب", "food"], nature: ["nature", "علوم وطبيعة", "nature"], tech: ["tech", "تقنية", "tech"], history: ["history", "تاريخ", "history"], cars: ["cars", "سيارات", "cars"], old: ["old", "زمن الطيبين", "old"], films: ["films", "أفلام ومسلسلات", "movies"], proverbs: ["proverbs", "أمثال", "old"], daily: ["daily", "مواقف يومية", "daily"], jobs: ["jobs", "مهن", "ours"], animals: ["animals", "حيوانات", "nature"], things: ["things", "أغراض حولك", "tech"], ours: ["ours", "ربعنا", "ours"], travel: ["travel", "سفر", "travel"], survive: ["survive", "نجاة", "survive"], work: ["work", "دوام ودراسة", "tech"] };
export const DECKS = {
  quiz: ["anime", "series", "movies", "games", "sports", "islam", "places", "food", "nature", "tech", "history", "cars", "old"],
  order: ["islam", "history", "movies", "series", "anime", "games", "places", "nature", "tech", "sports"],
  num: ["islam", "places", "nature", "history", "sports", "movies", "anime", "tech"],
  emoji: ["movies", "series", "anime", "games", "places", "proverbs", "food"],
  link: ["anime", "films", "places", "food", "nature", "sports", "things"],
  mute: ["films", "proverbs", "anime", "daily", "jobs", "animals", "games", "sports"],
  taboo: ["food", "places", "films", "things", "sports", "ours"],
  most: ["ours", "daily", "travel", "survive", "work"],
  herd: ["ours", "food", "nature", "films", "travel"],
  dare: ["ours", "food", "travel", "films", "survive"],
};
export const deckName = id => S[id]?.[1];
export const deckSec = id => S[id]?.[2];
export const deckCat = id => ({ daily: "ours", survive: "survive" })[S[id]?.[2]] || S[id]?.[2]; // the section of the house it counts under

const D = {};
const FILE = { quiz: ["quiz", "QUIZ"], order: ["order", "ORDER"], num: ["num", "NUM"], emoji: ["emoji", "EMOJI"], link: ["link", "LINK"], mute: ["words", "MUTE"], taboo: ["words", "TABOO"], most: ["social", "MOST"], herd: ["social", "HERD"], dare: ["social", "DARE"] };
const loader = k => async () => { D[k] ||= (await import(`./decks/${FILE[k][0]}.js`))[FILE[k][1]]; };
const rowsOf = (k, th) => D[k][th].split(D[k][th].includes("\n") ? "\n" : ";").map(l => l.trim()).filter(Boolean);
// n of them, the ones this device has not met first; once all were met, it starts over.
function draw(k, th, l, n, text = x => x) {
  const key = `d-${k}-${th}`; let seen = loadSeen(key), fresh = mix(l.filter(x => !seen.has(qid(text(x)))));
  if (fresh.length < n) { clearSeen(key); fresh = [...fresh, ...mix(l.filter(x => !fresh.includes(x)))]; }
  const got = fresh.slice(0, n); got.forEach(x => markSeen(key, text(x))); return got;
}
const solo = T => T.g.ps.length === 1;
// How many questions: ten in a room or alone; on one phone they go round, everybody as many as the next.
const rounds = (T, most) => { const p = T.g.ps.length; return Math.min(most, !T.local || p === 1 ? 10 : p * Math.max(2, Math.min(4, Math.floor(16 / p)))); };
const even = (T, n) => T.local && T.g.ps.length > 1 && n > T.g.ps.length ? n - n % T.g.ps.length : n;
const over = T => { const g = T.g; if (!solo(T)) return byPoints(T); const got = g.raw[g.ps[0]], r = got / g.top; finish(T, { win: r >= .5, big: `${got} من ${g.top}`, sub: r >= .9 ? "ما خليت شي لغيرك" : r >= .7 ? "واضح إنك قدها" : r >= .5 ? "نص المشوار وزيادة" : r >= .25 ? "الجاية أحسن" : "كانت إحماء بس" }, g.log); };
const REP = ["rep", "الجواب غلط؟ علّمونا"];

// ---------- One question, then its answer: the frame of five games ----------
// card(T): the next question; mark(T, id, v): what an answer is worth (0..top), or false when it is no answer; ask/show: what the screen says.
function askGame(k, o) {
  return { min: 1, max: 12, load: loader(k), tell: { q: o.q, a: (c, v) => o.a === "sort" ? [...String(v)].map(i => c.l[i]?.[0]).join("، ") : String(v) },
    init(T) { const g = T.g; g.log = []; g.top = 0; g.cards = o.cards(T); g.cards.length = even(T, g.cards.length); g.n = g.cards.length; this.ask(T); },
    ask(T) { const g = T.g; g.c = g.cards[g.k]; g.ans = {}; g.got = {}; g.step = 0; g.t0 = Date.now(); g.told = false; if (solo(T)) g.top += o.best(g.c); to(T, "ask", o.secs, { wait: true, clock: true }); },
    need: T => T.g.phase === "ask" ? asked(T).filter(id => !T.g.done[id]) : [],
    beat(T) { const g = T.g; if (!o.step || g.phase !== "ask") return false; const s = Math.min(3, Math.floor((Date.now() - g.t0) / 1000 / o.step)); if (s === g.step) return false; g.step = s; return true; },
    act(T, id, a, v) { const g = T.g;
      if (g.phase === "show" && a === "next" && boss(T, id)) return this.time(T);
      if (g.phase === "show" && a === "rep" && !g.told) { g.told = true; (T.flags ||= []).push([k, o.q(g.c), "غلط " + o.right(g.c)]); return; }
      if (T.local) id = asked(T)[0];
      if (g.phase !== "ask" || g.done[id] || !asked(T).includes(id) || a !== o.a) return false;
      const p = o.mark(T, v, id); if (p === false) return false;
      g.ans[id] = v; g.got[id] = p; g.done[id] = 1; },
    time(T) { const g = T.g;
      if (g.phase === "ask") { o.close?.(T); for (const id of asked(T)) g.raw[id] += g.got[id] || 0; if (solo(T)) g.log.push([o.short(g.c), g.got[g.ps[0]] ? `+${g.got[g.ps[0]]}` : o.right(g.c), !!g.got[g.ps[0]]]); return to(T, "show", 15); }
      g.k++; g.k >= g.n ? over(T) : this.ask(T); },
    view(T, id) { const g = T.g, me = T.local ? asked(T)[0] : id, on = g.phase === "show", can = !on && !g.done[me] && asked(T).includes(me);
      return { lead: turnLine(T, g.n), ...o.view(T, g.c, on, can, me), ...(on && asked(T).includes(me) ? { hit: !!g.got[me] } : {}), wait: !on && !can ? waitFor(T) : null,
        list: on && !solo(T) ? asked(T).map(p => [nm(T, p), `${o.said(T, g.ans[p], g.c)}${g.got[p] ? `، +${g.got[p]}` : ""}`, !!g.got[p]]) : null,
        btns: on && !g.told ? [REP] : [], next: on ? (g.k + 1 >= g.n ? "النتيجة" : "اللي بعده") : null }; } };
}
const four = (T, l, right, of) => mix([right, ...mix(l.map(of).filter(x => x !== right)).slice(0, 3)]);
const said = (T, v, c) => v == null ? "ما لحق" : v === c.right ? "صح" : String(v);
const choose = (c, can, on, mine) => ({ opts: can || on ? { a: "pick", list: c.opts.map(x => [x, x]), ...(on ? { right: c.right, mine } : {}) } : null });

// Easy ones first, then they get harder and worth more. In a room the first to be right gets fifty on top.
RULES.quiz = askGame("quiz", { a: "pick", secs: 20, q: c => c.q, right: c => c.right, short: c => c.q, best: c => c.level * 100, said,
  cards(T) { const all = rowsOf("quiz", T.theme).map(l => l.split("|")), n = rounds(T, 24), p = T.local ? T.g.ps.length : 1, turns = Math.ceil(n / p), lv = i => { const t = Math.floor(i / p) / turns; return t < .4 ? 1 : t < .7 ? 2 : 3; };
    const want = [1, 2, 3].map(L => Array.from({ length: n }, (_, i) => lv(i)).filter(x => x === L).length), by = [1, 2, 3].map((L, i) => draw("quiz", `${T.theme}${L}`, all.filter(x => +x[0] === L), want[i], x => x[1]));
    return by.flat().map(([L, q, right, ...no]) => ({ level: +L, q, right, opts: mix([right, ...no]) })); },
  mark(T, v, id) { const g = T.g, c = g.c; if (!c.opts.includes(v)) return false; if (v !== c.right) return 0; const first = !T.local && !Object.values(g.got).some(x => x > 0); return c.level * 100 + (first ? 50 : 0); },
  view: (T, c, on, can, me) => ({ h: c.q, ask: true, text: ["سهل، 100", "وسط، 200", "صعب، 300"][c.level - 1], ...choose(c, can, on, T.g.ans[me]) }) });

RULES.emoji = askGame("emoji", { a: "pick", secs: 25, q: c => c.e, right: c => c.right, short: c => c.e, best: () => 100, said,
  cards(T) { const all = rowsOf("emoji", T.theme).map(l => l.split("|")); return draw("emoji", T.theme, all, rounds(T, 16), x => x[1]).map(([e, right]) => ({ e, right, opts: four(T, all, right, x => x[1]) })); },
  mark: (T, v) => T.g.c.opts.includes(v) ? (v === T.g.c.right ? 100 : 0) : false,
  view: (T, c, on, can, me) => ({ emo: c.e, h: on ? c.right : "", ...choose(c, can, on, T.g.ans[me]) }) });

// Four things open one by one, the hardest first; the sooner the link is named the more it pays.
RULES.link = askGame("link", { a: "pick", secs: 34, step: 7, q: c => c.right, right: c => c.right, short: c => c.right, best: () => 100, said,
  cards(T) { const all = rowsOf("link", T.theme).map(l => l.split("|")); return draw("link", T.theme, all, rounds(T, all.length), x => x[0]).map(([right, , l]) => ({ right, l: l.split(";"), opts: four(T, all, right, x => x[0]) })); },
  mark: (T, v) => T.g.c.opts.includes(v) ? (v === T.g.c.right ? [100, 75, 50, 25][T.g.step] : 0) : false,
  view: (T, c, on, can, me) => ({ h: on ? c.right : "وش يجمع بينهم؟", text: on ? "" : `الحين بـ${[100, 75, 50, 25][T.g.step]}`, open: c.l.map((x, i) => on || i <= T.g.step ? x : ""), ...choose(c, can, on, T.g.ans[me]) }) });

// Put them in order: every one in its place pays its share of a hundred.
RULES.order = askGame("order", { a: "sort", secs: 45, q: c => c.q, right: c => c.l.map(x => x[0]).join("، "), short: c => `${c.q}: ${c.l[0][0]}`, best: () => 100,
  cards: T => { const all = rowsOf("order", T.theme); return draw("order", T.theme, all, rounds(T, all.length)).map(l => { const [q, r] = l.split("|"), L = r.split(";").map(x => x.split("=")); let m; do m = mix(L.map((_, i) => i)); while (m.every((x, i) => x === i)); return { q, l: L, m }; }); },
  mark(T, v) { const c = T.g.c, s = String(v); if (s.length !== c.l.length || new Set(s).size !== s.length || [...s].some(x => !(+x < s.length))) return false; return Math.round([...s].filter((x, i) => +x === i).length * 100 / s.length); },
  said: (T, v, c) => v == null ? "ما لحق" : (n => n === c.l.length ? "كلها في مكانها" : n ? `${n} في مكانها` : "ولا وحدة في مكانها")([...v].filter((x, i) => +x === i).length),
  view: (T, c, on, can, me) => ({ h: c.q, ask: true, text: on ? "" : "اضغطهم بالترتيب، من الأول للأخير.", sort: { l: on ? c.l.map((x, i) => [i, x[0], x[1], T.g.ans[me] == null ? null : +T.g.ans[me][i] === i]) : c.m.map(i => [i, c.l[i][0]]), can } }) });

// A number: exact is a hundred, and it melts as you get farther. In a room the nearest gets fifty on top.
const near = (c, v) => c.unit === "م" ? Math.max(0, 1 - Math.abs(v - c.n) / 50) : Math.max(0, 1 - Math.abs(Math.log2(v / c.n)));
RULES.num = askGame("num", { a: "say", secs: 35, q: c => c.q, right: c => c.n.toLocaleString("en-US"), short: c => c.q, best: () => 100,
  cards: T => draw("num", T.theme, rowsOf("num", T.theme), rounds(T, 14)).map(l => { const [q, n, unit] = l.split("|"); return { q, n: +n, unit }; }),
  mark(T, v) { const n = +String(v).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[^\d.]/g, ""); if (!(n > 0) || n > 1e12) return false; return Math.round(near(T.g.c, n) * 100); },
  close(T) { const g = T.g, ids = Object.keys(g.got), off = id => Math.abs(Math.log((+String(g.ans[id]).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[^\d.]/g, "")) / g.c.n)); if (T.local || ids.length < 2) return; const min = Math.min(...ids.map(off)); ids.filter(id => off(id) === min).forEach(id => { g.got[id] += 50; }); },
  said: (T, v) => v == null ? "ما لحق" : `قال ${v}`,
  view: (T, c, on, can, me) => ({ h: on ? c.n.toLocaleString("en-US", { useGrouping: c.unit !== "م" }) : c.q, ask: !on, text: on ? c.q : c.unit === "م" ? "السنة بالميلادي. كل ما قرّبت، زادت نقاطك." : `${["متر", "كيلو", "سم", "مليون", "درجة مئوية"].includes(c.unit) ? `بال${c.unit}. ` : ""}كل ما قرّبت، زادت نقاطك.`, mates: on && solo(T) ? (T.g.ans[me] == null ? "خلص الوقت" : `أنت قلت ${T.g.ans[me]}، +${T.g.got[me]}`) : "", inp: can ? { a: "say", ph: "اكتب رقم", num: true } : null }) });

// ---------- Acting and describing: sixty seconds each, and whoever knows it is tapped ----------
function talkGame(k, o) {
  return { min: 3, max: 12, load: loader(k), secret: true, near: o.near,
    init(T) { const g = T.g; g.deck = draw(k, T.theme, rowsOf(k, T.theme), 999).map(l => { const [w, no] = l.split("|"); return { w, no: no ? no.split(",") : null }; }); g.d = 0; g.n = g.ps.length * (g.ps.length < 5 ? 2 : 1); to(T, "ready", 30, { wait: true }); },
    me: T => T.g.ps[T.g.k % T.g.ps.length],
    need(T) { return T.g.phase === "ready" || (T.local && T.g.phase === "go") ? [this.me(T)].filter(id => !T.g.done[id]) : []; },
    next(T) { const g = T.g; g.c = g.deck[g.d++ % g.deck.length]; g.says = []; g.tries = []; g.warn = ""; },
    act(T, id, a, v) { const g = T.g, me = this.me(T);
      if (g.phase === "ready" && id === me && a === "ok") { g.log = []; g.skip = 0; this.next(T); return to(T, "go", 60, { clock: true }); }
      if (g.phase === "sum" && a === "next" && boss(T, id)) return this.time(T);
      if (g.phase !== "go") return false;
      const knew = p => { g.log.push([g.c.w, nm(T, p), true]); g.raw[p]++; g.raw[me]++; this.next(T); };
      if (a === "skip" && id === me && g.skip < 3) { g.skip++; g.log.push([g.c.w, "تخطاها", false]); return this.next(T); }
      if (a === "who" && T.local && g.ps.includes(v) && v !== me) return knew(v);
      if (a === "ban" && T.local) { g.log.push([g.c.w, "قال كلمة ممنوعة", false]); return this.next(T); }
      if (T.local || a !== "say" || !word(v)) return false;
      const x = norm(word(v)), bare = s => norm(s).replace(/^ال(?=..)/, "");
      if (id === me) { const hit = [g.c.w, ...(g.c.no || [])].flatMap(w => [w, ...w.split(" ")]).find(w => bare(w).length > 2 && x.includes(bare(w))); if (hit) { g.warn = `«${hit}» ممنوعة`; return; } g.warn = ""; g.says = [...g.says, [nm(T, me), word(v)]].slice(-6); return; }
      if (same(word(v), g.c.w)) return knew(id); g.tries = [...g.tries, [nm(T, id), word(v)]].slice(-6); },
    time(T) { const g = T.g; if (g.phase === "ready") { if (P(T, this.me(T))?.on) return this.act(T, this.me(T), "ok"); g.log = []; return to(T, "sum", 5); } if (g.phase === "go") return to(T, "sum", 15); g.k++; g.k >= g.n ? byPoints(T) : to(T, "ready", 30, { wait: true }); },
    left(T) { if (["ready", "go"].includes(T.g.phase) && !P(T, this.me(T))?.on) { T.g.log ||= []; to(T, "sum", 5); } },
    view(T, id) { const g = T.g, me = this.me(T), mine = id === me, name = nm(T, me), others = g.ps.filter(p => p !== me && P(T, p)?.on);
      if (g.phase === "ready") return { center: true, lead: `الدور ${g.k + 1} من ${g.n}`, h: mine ? o.mine : `${name} ${o.his}`, text: o.how, btns: mine ? [["ok", "جاهز", 1]] : [], wait: mine ? null : [name] };
      if (g.phase === "sum") { const n = g.log.filter(x => x[2]).length; return { lead: name, h: n ? `عرفتوا له ${n}` : "ولا وحدة هالمرة", list: g.log, next: g.k + 1 < g.n ? "اللي بعده" : "النتيجة" }; }
      if (mine) return { lead: o.lead, h: g.c.w, ban: g.c.no, warn: g.warn, say: T.local ? null : [...g.says, ...g.tries], inp: T.local ? null : { a: "say", ph: "اوصفها لهم" }, opts: T.local ? { a: "who", list: names(T, others), title: "مين عرفها؟" } : null, btns: [...(g.skip < 3 ? [["skip", `تخطى (${3 - g.skip})`]] : []), ...(T.local && g.c.no ? [["ban", "قال كلمة ممنوعة"]] : [])] };
      return { lead: `${name} ${o.his}`, h: "وش الكلمة؟", say: [...g.says, ...g.tries], empty: `ننتظر وصف ${name}…`, inp: { a: "say", ph: "خمّن" } }; } };
}
RULES.mute = talkGame("mute", { near: true, mine: "دورك تمثّل", his: "بيمثّل", how: "ستين ثانية. مثّل بدون ولا كلمة ولا صوت، واضغط اسم اللي عرفها. نقطة لك ونقطة له.", lead: "مثّلها وأنت ساكت" });
RULES.taboo = talkGame("taboo", { mine: "دورك تشرح", his: "يشرح", how: "ستين ثانية. اشرح الكلمة بدون الكلمات الخمس اللي تحتها. نقطة لك ونقطة للي يعرفها.", lead: "اشرحها، وهذي ممنوعة عليك" });

// ---------- «مين فينا؟»: on one phone everybody points at once; in a room everybody votes ----------
RULES.most = { min: 3, max: 12, load: loader("most"),
  init(T) { const g = T.g; g.l = draw("most", T.theme, rowsOf("most", T.theme), 10); g.n = g.l.length; g.log = []; this.ask(T); },
  ask(T) { T.g.votes = {}; to(T, "ask", 30, { wait: true }); },
  need: T => T.local || T.g.phase !== "ask" ? (T.g.phase === "ask" ? [T.g.ps[0]] : []) : live(T).filter(id => !T.g.done[id]),
  act(T, id, a, v) { const g = T.g;
    if (g.phase === "show" && a === "next" && boss(T, id)) return this.time(T);
    if (g.phase !== "ask" || a !== "pick" || !g.ps.includes(v)) return false;
    if (T.local) { g.top = [v]; g.log.push([g.l[g.k], nm(T, v), true]); g.raw[v]++; return this.on(T); }
    if (g.done[id]) return false; g.votes[id] = v; g.done[id] = 1; },
  on(T) { to(T, "show", 12); },
  time(T) { const g = T.g; if (g.phase === "ask") { if (T.local) return this.on(T); const n = {}; Object.values(g.votes).forEach(v => { n[v] = (n[v] || 0) + 1; }); const m = Math.max(0, ...Object.values(n)); g.count = n; g.top = m ? Object.keys(n).filter(x => n[x] === m) : []; g.log.push([g.l[g.k], g.top.map(x => nm(T, x)).join(" و") || "محد", !!m]); for (const [id, v] of Object.entries(g.votes)) if (m > 1 && g.top.includes(v)) g.raw[id]++; return this.on(T); }
    g.k++; if (g.k < g.n) return this.ask(T); if (!T.local) return byPoints(T); const m = Math.max(...Object.values(g.raw)); finish(T, { win: true, big: g.ps.filter(id => g.raw[id] === m).map(id => nm(T, id)).join(" و"), sub: `أكثر واحد أشّرتوا عليه: ${m} مرات` }, g.log); },
  view(T, id) { const g = T.g, lap = `${g.k + 1} من ${g.n}`, q = `مين فينا ${g.l[g.k]}؟`;
    if (g.phase === "ask") return { lead: lap, h: q, ask: true, text: T.local ? "عدّوا لثلاثة وأشّروا كلكم مع بعض، وبعدها اضغطوا اللي عليه أكثر أصابع." : "لو صوّتت مع الأغلبية، لك نقطة.", opts: T.local || !g.done[id] ? { a: "pick", list: names(T, live(T)) } : null, wait: !T.local && g.done[id] ? waitFor(T) : null };
    return { lead: q, h: g.top.length ? g.top.map(x => nm(T, x)).join(" و") : "محد صوّت", text: g.top.length > 1 ? "تعادلوا، والاثنين يستاهلونها." : "", list: T.local ? null : live(T).map(p => [nm(T, p), g.votes[p] ? `صوّت لـ${nm(T, g.votes[p])}` : "ما صوّت", g.top.includes(g.votes[p])]), next: g.k + 1 >= g.n ? "النتيجة" : "اللي بعده" }; } };

// ---------- «نفس الفكرة»: write what everybody else is writing ----------
RULES.herd = { min: 3, max: 12, load: loader("herd"), secret: true,
  init(T) { const g = T.g; g.l = draw("herd", T.theme, rowsOf("herd", T.theme), T.local ? 5 : 8); g.n = g.l.length; this.ask(T); },
  ask(T) { T.g.ans = {}; to(T, "write", 45, { wait: true }); },
  need: T => T.g.phase === "write" ? live(T).filter(id => !T.g.done[id]) : [],
  // Three points for the biggest group, one for any smaller one of two or more, none for whoever thought alone.
  count(T) { const g = T.g, m = Math.max(...g.sets.map(s => s.ids.length)); g.won = {}; for (const s of g.sets) for (const id of s.ids) g.won[id] = s.ids.length < 2 ? 0 : s.ids.length === m ? 3 : 1; },
  act(T, id, a, v) { const g = T.g;
    if (g.phase === "show" && a?.startsWith("join:") && boss(T, id)) { const i = +a.slice(5); if (!g.sets[i] || !i) return false; g.sets[0].ids.push(...g.sets[i].ids); g.sets.splice(i, 1); this.count(T); return; }
    if (g.phase === "show" && a === "next" && boss(T, id)) return this.time(T);
    if (g.phase !== "write" || a !== "say" || !word(v) || g.done[id] || !g.ps.includes(id)) return false; g.ans[id] = word(v); g.done[id] = 1; },
  time(T) { const g = T.g;
    if (g.phase === "write") { g.sets = []; for (const [id, w] of Object.entries(g.ans)) { const s = g.sets.find(s => same(s.w, w)); s ? s.ids.push(id) : g.sets.push({ w, ids: [id] }); } g.sets.sort((a, b) => b.ids.length - a.ids.length); if (!g.sets.length) g.sets = [{ w: "", ids: [] }]; this.count(T); return to(T, "show", 25); }
    for (const id in g.won) g.raw[id] += g.won[id]; g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
  view(T, id) { const g = T.g, lap = `${g.k + 1} من ${g.n}`;
    if (g.phase === "write") return g.done[id] ? { lead: lap, h: g.l[g.k], ask: true, text: `كتبت: ${g.ans[id]}`, wait: waitFor(T) } : { lead: lap, h: g.l[g.k], ask: true, text: "اكتب اللي تتوقع الكل بيكتبه.", inp: { a: "say", ph: "أول شي يجي في بالهم" } };
    const alone = g.sets.slice(1, 5); return { lead: g.l[g.k], h: g.sets[0].ids.length > 1 ? g.sets[0].w : "كل واحد في وادي", text: g.sets[0].ids.length > 1 ? `فكروا زي بعض: ${g.sets[0].ids.map(x => nm(T, x)).join("، ")}` : "ولا اثنين كتبوا نفس الشي.", list: g.sets.flatMap(s => s.ids.map(x => [nm(T, x), `${s.w}${g.won[x] ? `، +${g.won[x]}` : ""}`, g.won[x] === 3])), btns: boss(T, id) ? alone.map((s, i) => ["join:" + (i + 1), `«${s.w}» نفس «${g.sets[0].w}»`]) : [], next: g.k + 1 >= g.n ? "النتيجة" : "اللي بعده" }; } };

// ---------- «لو خيّروك»: one chooses in secret, the others say what they chose ----------
RULES.dare = { min: 2, max: 12, load: loader("dare"), secret: true,
  init(T) { const g = T.g; g.n = g.ps.length * (g.ps.length < 4 ? 3 : g.ps.length < 7 ? 2 : 1); g.l = draw("dare", T.theme, rowsOf("dare", T.theme), g.n).map(l => l.split("/")); g.n = Math.min(g.n, g.l.length); this.ask(T); },
  who: T => T.g.ps[T.g.k % T.g.ps.length],
  ask(T) { T.g.pick = null; T.g.ans = {}; to(T, "pick", 30, { wait: true }); },
  need(T) { const g = T.g, me = this.who(T); return g.phase === "pick" ? [me] : g.phase === "guess" && !T.local ? live(T).filter(id => id !== me && !g.done[id]) : []; },
  act(T, id, a, v) { const g = T.g, me = this.who(T);
    if (g.phase === "show" && a === "next" && boss(T, id)) return this.time(T);
    if (a !== "side" || ![0, 1].includes(+v)) return false;
    if (g.phase === "pick" && id === me) { g.pick = +v; return to(T, "guess", 25, { wait: !T.local }); }
    if (g.phase !== "guess") return false;
    if (T.local) { g.ps.forEach(p => { if (p !== me) g.ans[p] = +v; }); return this.close(T); }
    if (id === me || g.done[id]) return false; g.ans[id] = +v; g.done[id] = 1; },
  // A point for everyone who knew; whoever nobody read gets two.
  close(T) { const g = T.g, me = this.who(T), hit = Object.keys(g.ans).filter(p => g.ans[p] === g.pick); g.won = {}; hit.forEach(p => { g.won[p] = 1; }); if (!hit.length && Object.keys(g.ans).length) g.won[me] = 2; for (const p in g.won) g.raw[p] += g.won[p]; to(T, "show", 12); },
  time(T) { const g = T.g; if (g.phase === "pick") { if (!P(T, this.who(T))?.on || !T.local) { g.pick = Math.random() < .5 ? 0 : 1; if (!P(T, this.who(T))?.on) { g.won = {}; return to(T, "show", 4); } return to(T, "guess", 25, { wait: !T.local }); } return; } if (g.phase === "guess") return this.close(T); g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
  view(T, id) { const g = T.g, me = this.who(T), name = nm(T, me), pair = g.l[g.k], lap = `${g.k + 1} من ${g.n}`, on = g.phase === "show", two = (can, more = {}) => ({ duel: { a: pair, pct: null, mine: -1, can, ...more } });
    if (g.phase === "pick") return id === me ? { lead: lap, h: "وش تختار أنت؟", text: "بصدق، ولا تبيّن على وجهك.", ...two(true) } : { lead: lap, h: `${name} يختار الحين`, ...two(false), wait: [name] };
    if (g.phase === "guess") { const can = T.local || (id !== me && !g.done[id]); return { lead: lap, h: id === me && !T.local ? "يخمّنون وش اخترت" : `وش اختار ${name}؟`, text: T.local ? "اتفقوا كلكم على جواب واحد واضغطوه." : "", ...two(can), wait: can ? null : waitFor(T) }; }
    return { lead: `${name} اختار`, h: pair[g.pick], text: g.won[me] ? `محد قرا ${name}، +2 له` : "", ...two(false, { mine: g.pick }), list: T.local ? null : Object.entries(g.ans).map(([p, x]) => [nm(T, p), x === g.pick ? "عرفها، +1" : `قال ${pair[x]}`, x === g.pick]), mates: T.local && !g.won[me] ? "عرفتوه! نقطة لكل واحد منكم." : "", next: g.k + 1 >= g.n ? "النتيجة" : "اللي بعده" }; } };
