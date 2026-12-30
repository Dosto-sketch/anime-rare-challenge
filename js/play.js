// The rules of every group game, with no page code. One table runs them all: on one phone that goes round,
// or on the host's browser in a room (see table.js). A game is a small state machine; view() says what one player sees.
import { GAMES, loadGame } from "./games.js";
import { findAnswer, pointsFor, prepGame, norm, lev, inAsk } from "./match.js";
import { pctText } from "./rarity.js";
import { THEMES } from "./mafia-themes.js";
import { FACTS, DRAW } from "./content.js";
import { forTable } from "./pick.js";
import { logAnswer } from "./log.js";
import { keepName } from "./lang.js";

export const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const any = a => a[Math.floor(Math.random() * a.length)];
export const pts = n => !n ? "ولا نقطة" : n === 1 ? "نقطة" : n === 2 ? "نقطتين" : n <= 10 ? `${n} نقاط` : `${n} نقطة`;
const clean = s => s.replace(/\s*[(\[].*?[)\]]/g, "").split(" / ")[0].trim();
export const topic = q => q.replace(/^اذكر\s+/, "").replace(/\?|؟$/, "").replace(/ًا(?=[\s)،]|$)/g, "").replace(/يئ(?=[\s)،]|$)/g, "يء");
// The best known answers of a question, short enough to show, and none that the question itself gives away.
export const words = (Q, n) => [...new Set(Q.a.slice().sort((x, y) => y[2] - x[2]).slice(0, n).map(a => clean(a[0])))].filter(w => w && w.length <= 22 && !inAsk(Q.q, w));

// For the hidden word and for the forehead only things will do: a person, a place, an object. Not what people do or say, nor facts about someone.
const TOLD = /تعرف(ه|ها|هم)? عن|(ت|ي)وصف|كلمة تقول|معلومة|سبب|عادة|حركة|صار |سوت|سوا|خسر|مشهد|لحظة|موقف|هدف|خطة|حيلة|عبارة|جملة|مقولة|نصيحة|عذر|خطأ|غلطة|يسوي|تسوي|يقول|تقول|يميز|يربط|فرق|سؤال|(^|\s)(كيف|ليش)\s|حجته|سر |مهارة|خاصية|ميزة|صفة|قاعدة|علامة على|حدث/;
const DOES = /^(أ[^اي ]{2,}|ي[^ا ]{2,5}|ت[^ا ]{2,3}|ما|لا|كنت|كان|كانت|الله|عند|عنده|عندها|قتل|مات|صار|راح)( |$)/;
export const ofThings = Q => { if (TOLD.test(Q.q)) return false; const w = words(Q, 14); return w.length >= 6 && w.filter(x => DOES.test(x)).length <= w.length * .3 && w.filter(x => x.split(" ").length > 3).length <= w.length * .3; };
const things = l => { const t = l.filter(ofThings); return t.length > 7 ? t : l.filter(q => words(q, 14).length >= 6); };

// ---------- The table ----------
export const newTable = (ps, local) => ps.forEach(p => keepName(p.name)) || ({ local, ps: ps.map(p => ({ on: true, score: 0, ...p })), kind: null, theme: null, g: null, until: 0 });
export const P = (T, id) => T.ps.find(p => p.id === id);
export const nm = (T, id) => P(T, id)?.name || "؟";
export const live = T => T.g.ps.filter(id => P(T, id)?.on);
export const boss = (T, id) => id == null || id === T.ps[0].id;
const sec = s => Date.now() + s * 1000;
// Enter a phase. wait: it moves on by itself once everyone who had to act did. The clock is only kept on one phone when it is part of the game.
export function to(T, phase, secs = 0, { wait = false, clock = false } = {}) { const g = T.g; g.phase = phase; g.wait = wait; g.done = {}; T.until = secs && (!T.local || clock) ? sec(secs) : 0; }
const rule = T => RULES[T.kind];
export const need = T => T.g && T.g.phase !== "end" ? rule(T).need(T).filter(id => P(T, id)?.on) : [];
export const secret = T => !!rule(T).secret;
export async function begin(T, kind, theme) {
  const R = RULES[kind];
  if (R.load) await R.load(); // its own questions (js/decks)
  else if (GAMES[theme] && !R.world && kind !== "pic" && kind !== "fame") { await loadGame(theme); prepGame(GAMES[theme]); }
  if (kind === "fame") await loadFame();
  T.kind = kind; T.theme = theme; T.ink = [];
  T.g = { ps: T.ps.filter(p => p.on).map(p => p.id), raw: {}, done: {}, k: 0 };
  T.g.ps.forEach(id => { T.g.raw[id] = 0; });
  RULES[kind].init(T); settle(T);
}
function settle(T) { let n = 0; while (T.g && T.g.wait && T.g.phase !== "end" && !need(T).length && n++ < 40) rule(T).time(T); }
export function act(T, id, a, v) {
  if (!T.g || T.g.phase === "end" || (id != null && !T.g.ps.includes(id))) return false;
  const told = answered(T, id, a, v), r = rule(T).act(T, id, a, v) !== false; if (r && told) logAnswer(told());
  settle(T); return r;
}
// The answer an act carries, for the log (js/log.js): read before the act, judged after it. Only games of questions: roles, secret votes, lies and drawings are never logged.
export function answered(T, id, a, v) {
  const g = T.g, k = T.kind, line = (who, q, ans, ok, pts) => () => ({ who: nm(T, who), game: k, theme: T.theme, q, a: ans, ok: !!ok(), pts: pts?.() });
  if (g.phase === "show" || g.phase === "res" || g.phase === "boom") return null;
  if (k === "bomb" || k === "bid") { if (a !== "say") return null; const who = need(T)[0], n = g.said.length, said = g.said; return line(who, g.Q.q, word(v), () => said.length > n); }
  const who = T.local ? asked(T)[0] : id, was = g.raw[who];
  if (k === "rare" && a === "say") return line(who, g.qs[g.k].q, word(v), () => g.ans[who] != null, () => g.raw[who] - was);
  if (k === "fame" && a === "side" && g.pair[v]) return line(who, `${g.q} (${g.pair.map(x => x[0]).join(" أو ")})`, g.pair[v][0], () => g.raw[who] > was);
  if (k === "pic" && a === "pick") return line(who, `صورة: ${g.order[g.k].name}`, v, () => g.raw[who] > was, () => g.raw[who] - was);
  if (k === "herd" && a === "say") return line(id, g.l[g.k], word(v), () => true);
  if (g.c && g.got && rule(T).tell) { const c = g.c; return line(who, rule(T).tell.q(c), rule(T).tell.a(c, v), () => g.got[who] > 0, () => g.got[who]); }
  return null;
}
export function tick(T) {
  if (!T.g || T.g.phase === "end") return false;
  if (rule(T).beat?.(T)) return true;
  if (T.until && Date.now() >= T.until) { T.until = 0; rule(T).time(T); settle(T); return true; }
  return false;
}
export function gone(T) { if (T.g && T.g.phase !== "end") { if (live(T).length < Math.min(2, rule(T).min)) return finish(T, null); rule(T).left?.(T); settle(T); } }
// First, second and third take 3, 2 and 1 to the gathering's table.
export function finish(T, doc, list) {
  const g = T.g, tops = [...new Set(Object.values(g.raw).filter(x => x > 0))].sort((a, b) => b - a);
  g.gain = {}; for (const id of g.ps) { const i = tops.indexOf(g.raw[id]); g.gain[id] = i >= 0 && i < 3 ? 3 - i : 0; const p = P(T, id); if (p) p.score += g.gain[id]; }
  g.end = { doc, list: list || rows(T) }; to(T, "end");
}
const rows = T => { const g = T.g, top = Math.max(...Object.values(g.raw)); return g.ps.slice().sort((a, b) => g.raw[b] - g.raw[a]).map(id => [nm(T, id), pts(g.raw[id]), g.raw[id] > 0 && g.raw[id] === top]); };
const winners = T => { const g = T.g, top = Math.max(...Object.values(g.raw)); return top > 0 ? g.ps.filter(id => g.raw[id] === top).map(id => nm(T, id)).join(" و") : "محد فاز"; };
export const byPoints = T => finish(T, { win: true, big: winners(T), sub: `الأول بـ${pts(Math.max(...Object.values(T.g.raw)))}` });
export function view(T, id) {
  const g = T.g; if (!g) return null;
  const v = g.phase === "end" ? { ...g.end, end: true, title: "النتيجة", gain: g.gain[id] || 0 } : rule(T).view(T, id);
  if (T.until && !v.blind) v.left = Math.max(0, T.until - Date.now());
  if (v.next && !boss(T, id)) { v.next = null; v.note = v.note || "المضيف يكمّل"; }
  return v;
}
// The list never holds every right answer. When the bank says no and the friends say yes, the friends win: the answer
// counts, worth the middle, and is kept for us to add (table.js sends it).
const nameOf = (Q, x) => typeof x === "string" ? x : clean(Q.a[x][0]);
const agree = (T, Q, w) => { (T.flags ||= []).push([T.theme, Q.q, w]); return w; };
const same2 = (l, w) => l.some(x => typeof x === "string" && same(x, w));
const AGREE = "ربعنا متفقين إنها صح", FRIENDS = 50;
export const waitFor = T => need(T).map(id => nm(T, id));
export const names = (T, ids) => ids.map(id => [id, nm(T, id)]);
export const word = v => String(v ?? "").trim().slice(0, 40);
// Whose go it is: on one phone the questions go round, in a room everyone answers together.
export const asked = T => T.local ? [T.g.ps[T.g.k % T.g.ps.length]] : live(T);
export const turnLine = (T, total) => `${T.local && T.g.ps.length > 1 ? `الدور على ${nm(T, asked(T)[0])}. ` : ""}${T.g.k + 1} من ${total}`;

// A question long enough to go round and round.
function longList(T, want) { const all = GAMES[T.theme].questions, big = all.filter(q => q.a.length >= 12); return forTable(T.theme, big.length >= want ? big : all.filter(q => q.a.length >= 8), 1)[0]; }

export const RULES = {
  // ---------- Rarity, together ----------
  rare: { min: 2, max: 12,
    init(T) { const g = T.g, qs = GAMES[T.theme].questions.filter(q => q.a.length >= 8); g.n = T.local ? Math.max(8, g.ps.length * 2) : 8; if (T.local) g.n -= g.n % g.ps.length; g.qs = forTable(T.theme, qs, g.n); g.n = g.qs.length; this.ask(T); },
    ask(T) { T.g.ans = {}; T.g.miss = {}; T.g.tip = null; to(T, "ask", 40, { wait: true, clock: true }); },
    need: T => T.g.phase === "ask" ? asked(T).filter(id => !T.g.done[id]) : [],
    act(T, id, a, v) { const g = T.g, Q = g.qs[g.k];
      if (a === "next" && g.phase === "show" && boss(T, id)) return this.time(T);
      if (g.phase === "show" && !T.local && a?.startsWith("yes:")) { const p = a.slice(4), w = g.miss[p]?.at(-1); if (p === id || !w || g.ans[p] != null) return false; g.ans[p] = agree(T, Q, w); g.raw[p] += FRIENDS; return; } // in a room, another player says so
      if (T.local) id = asked(T)[0];
      if (T.local && a === "agree" && g.miss[id]?.length && g.ans[id] == null && (g.phase === "show" || !g.done[id])) { g.ans[id] = agree(T, Q, g.miss[id].at(-1)); g.done[id] = 1; g.raw[id] += FRIENDS; return; }
      if (g.phase !== "ask" || g.done[id] || !asked(T).includes(id)) return false;
      if (a === "skip") { g.done[id] = 1; return; }
      if (a !== "say" || !word(v)) return false;
      const i = findAnswer(Q, word(v));
      g.tip = null; if (i >= 0 && inAsk(Q.q, Q.a[i][0])) { g.tip = id; return; } // no try is lost
      if (i < 0) { g.miss[id] = [...(g.miss[id] || []), word(v)]; if (g.miss[id].length >= 3) g.done[id] = 1; return; }
      const rates = Q.a.map(x => x[2]); g.ans[id] = i; g.done[id] = 1; g.raw[id] += pointsFor(rates[i], rates); },
    time(T) { const g = T.g; if (g.phase === "ask") return to(T, "show", 20); g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, Q = g.qs[g.k], rates = Q.a.map(x => x[2]);
      if (g.phase === "ask") { const me = asked(T).includes(id) && !g.done[id], m = g.miss[id] || [];
        return { lead: turnLine(T, g.n), h: Q.q, ask: true, inp: me ? { a: "say", ph: "اكتب أندر إجابة صحيحة" } : null, btns: me ? [["skip", "تخطى"], ...(T.local && m.length ? [["agree", AGREE]] : [])] : [], warn: g.tip === id || (T.local && g.tip) ? IN_ASK : m.length ? `«${m.at(-1)}» مو من الإجابات. باقي لك ${3 - m.length}` : "", wait: me ? null : waitFor(T) }; }
      const lost = asked(T).filter(p => g.ans[p] == null && g.miss[p]?.length);
      return { lead: Q.q, h: "وش جاوبتوا؟", btns: T.local ? lost.map(() => ["agree", AGREE]) : lost.filter(p => p !== id).slice(0, 3).map(p => ["yes:" + p, `«${g.miss[p].at(-1)}» صح، احسبوها لـ${nm(T, p)}`]), list: asked(T).map(p => [nm(T, p), g.ans[p] == null ? (g.miss[p]?.length ? `«${g.miss[p].at(-1)}» مو من الإجابات` : "ما جاب شي") : typeof g.ans[p] === "string" ? `${g.ans[p]}، قبلوها ربعه، +${FRIENDS}` : `${clean(Q.a[g.ans[p]][0])}، ${pctText(rates[g.ans[p]])}، +${pointsFor(rates[g.ans[p]], rates)}`, g.ans[p] != null]), clues: [`أندر إجابة كانت: ${clean(Q.a.reduce((x, y) => y[2] < x[2] ? y : x)[0])}`], next: g.k + 1 >= g.n ? "النتيجة" : "السؤال الجاي" }; } },

  // ---------- Mafia ----------
  mafia: { min: 5, max: 12, secret: true, world: true,
    init(T) { const g = T.g, n = g.ps.length, bad = badCount(n), M = this.M(T);
      const r = mix([...Array(bad).fill("bad"), "doc", "det", ...Array(n).fill("civ")].slice(0, n)); g.role = {}; g.alive = {}; g.used = {}; g.chat = []; g.night = 0;
      g.ps.forEach((id, i) => { g.role[id] = r[i]; g.alive[id] = 1; });
      if (M.rule === "clone") g.clone = any(g.ps.filter(id => g.role[id] !== "bad"));
      if (M.rule === "captain") g.cap = any(g.ps);
      to(T, "deal", 45, { wait: true }); },
    M: T => THEMES.find(t => t.id === T.theme),
    in: (T, f = () => true) => T.g.ps.filter(id => T.g.alive[id] && f(id)),
    need(T) { const g = T.g; return g.phase === "deal" ? g.ps.filter(id => !g.done[id]) : g.phase === "night" ? (g.line || g.ps).filter(id => g.alive[id] && !g.done[id]) : g.phase === "day" ? this.in(T).filter(id => !g.done[id]) : []; },
    targets(T, id) { const g = T.g, r = g.role[id]; return r === "bad" ? this.in(T, x => g.role[x] !== "bad") : r === "doc" ? this.in(T, x => x !== g.guard) : this.in(T, x => x !== id); },
    kick(T, id) { const g = T.g; g.alive[id] = 0; if (g.cap === id) { const l = this.in(T); if (l.length) g.cap = any(l); } },
    won(T) { const b = this.in(T, x => T.g.role[x] === "bad").length, a = this.in(T).length; return !b ? "team" : b >= a - b ? "bad" : null; },
    left(T) { const g = T.g; g.ps.forEach(id => { if (g.alive[id] && !P(T, id)?.on) this.kick(T, id); }); if (this.won(T)) this.over(T); },
    over(T) { const g = T.g, M = this.M(T), w = this.won(T); g.ps.forEach(id => { g.raw[id] = (g.role[id] === "bad") === (w === "bad") ? 1 : 0; });
      finish(T, { win: w === "team", big: w === "team" ? M.win : M.lose, sub: `الفايز: ${w === "team" ? M.team : M.bad}` }, g.ps.map(id => [nm(T, id), M[g.role[id]], !!g.raw[id]])); },
    act(T, id, a, v) { const g = T.g, M = this.M(T), r = g.role[id];
      if (a === "chat" && g.phase === "day" && !T.local && g.alive[id] && word(v)) { g.chat = [...g.chat, [nm(T, id), String(v).trim().slice(0, 120)]].slice(-30); return; }
      if (a === "ok" && (g.phase === "deal" || (g.phase === "night" && g.seen?.[id]))) { g.done[id] = 1; return; }
      if (g.phase === "night" && g.alive[id] && !g.done[id]) {
        const [n, sw] = Array.isArray(v) ? v : [v, false]; if (!this.targets(T, id).includes(n)) return false;
        if (a === "eyes" && r === "bad" && M.rule === "eyes" && !g.used.eyes) { g.used.eyes = 1; g.eyes = { by: id, n }; return; }
        if (a !== "pick" || g.seen[id]) return false;
        if (r === "det") { g.seen[id] = n; return; }
        if (r === "bad") { g.kill[id] = n; if (sw && M.rule === "titan" && !g.used.titan) { g.titan = true; g.used.titan = 1; } }
        if (r === "doc") g.save = n;
        if (r === "civ") g.susp[n] = (g.susp[n] || 0) + 1;
        g.done[id] = 1; return;
      }
      if (a === "truth" && ["talk", "day"].includes(g.phase) && boss(T, id) && M.rule === "truth" && !g.used.truth) { g.truth = !g.truth; return; }
      if (g.phase === "day") {
        if (a === "vote" && g.alive[id] && (v === "-" || this.in(T).includes(v))) { g.votes[id] = v; g.done[id] = 1; return; }
        return false;
      }
      if (g.phase === "boom" && a === "pick" && (T.local || id === g.boom) && this.in(T, x => g.role[x] !== "bad").includes(v)) { this.kick(T, v); return this.tell(T, `${nm(T, v)} طلع مع الانفجار`, `كان ${M[g.role[v]]}.`); }
      if (a === "next" && boss(T, id) && ["dawn", "said", "talk"].includes(g.phase)) return this.time(T);
      return false; },
    tell(T, h, sub) { const g = T.g, n = {}; Object.values(g.votes || {}).forEach(v => { n[v] = (n[v] || 0) + 1; });
      g.said = { h, sub, list: g.phase === "day" ? Object.entries(n).sort((a, b) => b[1] - a[1]).map(([v, c], i) => [v === "-" ? "ما صوّتوا" : nm(T, v), c === 1 ? "صوت" : c === 2 ? "صوتين" : `${c} أصوات`, !i && v !== "-"]) : [] }; to(T, "said", 15); },
    time(T) { const g = T.g, M = this.M(T);
      if (g.phase === "deal" || g.phase === "said") { if (this.won(T)) return this.over(T); g.night++; Object.assign(g, { kill: {}, save: null, titan: false, susp: {}, seen: {}, eyes: null, line: mix(this.in(T)) }); return to(T, "night", 60, { wait: true }); }
      if (g.phase === "night") return this.dawn(T);
      if (g.phase === "dawn") { if (this.won(T)) return this.over(T); Object.assign(g, { votes: {}, truth: false, chat: [] }); return T.local ? to(T, "talk") : to(T, "day", 150, { wait: true }); }
      if (g.phase === "talk") return to(T, "day", 0, { wait: true });
      if (g.phase === "boom") { return this.act(T, g.boom, "pick", any(this.in(T, x => g.role[x] !== "bad"))); }
      if (g.phase === "day") { const n = {}; Object.values(g.votes).forEach(v => { if (v !== "-") n[v] = (n[v] || 0) + 1; });
        const s = Object.entries(n).sort((a, b) => b[1] - a[1]); let out = s.length && s[0][1] > (s[1]?.[1] || 0) ? s[0][0] : null, why = "تعادلت الأصوات، ما طلع أحد.";
        if (!out && s.length && M.rule === "captain") { const c = g.votes[g.cap]; if (c && n[c] === s[0][1]) { out = c; why = ""; } }
        if (!s.length) why = "ما صوّت أحد على اسم."; if (!out) return this.tell(T, "محد طلع اليوم", why);
        const name = nm(T, out), what = M[g.role[out]];
        if (g.truth) { g.used.truth = 1; return this.tell(T, `${name} انكشف`, `الجهاز ما يكذب: هو ${what}. بس ما طلع أحد اليوم.`); }
        if (M.rule === "trial" && !g.used.trial) { g.used.trial = 1; if (Math.random() < 1 / 3) return this.tell(T, `${name} كسب النزال`, "طلب محاكمة بالنزال ونجا. يرجع لمكانه في المجلس."); }
        this.kick(T, out);
        if (M.rule === "boom" && g.role[out] === "bad" && !this.won(T)) { g.boom = out; return to(T, "boom", 25); }
        return this.tell(T, `${name} طلع بالتصويت`, M.rule === "dark" ? "ما راح تعرفون دوره إلا في النهاية." : `كان ${what}.`); } },
    dawn(T) { const g = T.g, M = this.M(T), n = {}; Object.values(g.kill).forEach(x => { n[x] = (n[x] || 0) + 1; }); g.guard = g.save;
      const v = Object.keys(n).sort((a, b) => n[b] - n[a])[0], cl = []; let safe = v && g.save === v && !g.titan, why = M.safe;
      if (v && !safe && M.rule === "clone" && g.clone === v && !g.used.clone) { safe = true; g.used.clone = 1; why = M.cloneText; }
      if (!v) { safe = true; why = "الليلة عدّت بهدوء."; }
      if (!safe) this.kick(T, v);
      const first = !safe && !g.used.body, bads = this.in(T, x => g.role[x] === "bad"); if (first) g.used.body = 1;
      if (g.titan) cl.push(`${M.bad} تحوّل لعملاق الليلة، فما نفعت حماية ${M.doc}. ما يقدر يعيدها.`);
      if (first && M.rule === "lab" && bads.length) { const o = mix(this.in(T, x => g.role[x] !== "bad")).slice(0, 2); if (o.length === 2) cl.push(`${M.labText || "عينة المعمل، والقاتل واحد منهم"}: ${mix([any(bads), ...o]).map(x => nm(T, x)).join("، ")}`); }
      if (first && M.rule === "message" && bads.length) { const b = any(bads); cl.push(`الضحية كتبت حرف من اسم المجرم: ${any([...nm(T, b).replace(/[\s\d]|لاعب/g, "")]) || nm(T, b).at(-1)}`); }
      const s = Object.entries(g.susp).sort((a, b) => b[1] - a[1]); if (s.length && s[0][1] > 1 && s[0][1] > (s[1]?.[1] || 0) && g.alive[s[0][0]]) cl.push(`همس الليل: أكثر اسم انشك فيه ${nm(T, s[0][0])}`);
      g.news = { h: safe ? "الكل بخير" : `${nm(T, v)} ${M.out}`, sub: safe ? why : M.rule === "dark" ? "دوره بيبقى سر لين النهاية." : `كان ${M[g.role[v]]}.`, clues: cl, bad: !safe }; to(T, "dawn", 20); },
    view(T, id) { const g = T.g, M = this.M(T), r = g.role[id], cap = M.rule === "captain" ? `${M.ruleName}: ${nm(T, g.cap)}` : "", mates = r === "bad" ? g.ps.filter(x => x !== id && g.role[x] === "bad") : [];
      if (g.phase === "deal" && id != null) return { center: true, tone: r === "bad" ? "bad" : "", lead: "أنت", h: M[r], text: ROLE_DO[r], mates: mates.length ? `معك: ${mates.map(x => nm(T, x)).join("، ")}` : "", btns: g.done[id] ? [] : [["ok", "حفظته، خبّه", 1]], wait: g.done[id] ? waitFor(T) : null };
      if (id != null && !g.alive[id] && g.phase === "night") return { center: true, lead: `الليلة ${g.night}`, h: "أنت طلعت، تفرّج", text: M.night, wait: waitFor(T).length ? ["اللي بقوا"] : [] };
      if (g.phase === "night" && id != null) {
        if (g.seen[id] && !g.done[id]) { const b = g.role[g.seen[id]] === "bad"; return { center: true, tone: b ? "bad" : "", lead: nm(T, g.seen[id]), h: b ? `هو ${M.bad}` : "بريء", text: b ? "أقنعهم بدون ما تنكشف." : "واحد أقل في قائمة الشك.", btns: [["ok", "خبّه", 1]] }; }
        if (g.done[id]) return { center: true, lead: `الليلة ${g.night}`, h: "سوّيت اللي عليك", text: M.night, wait: waitFor(T).length ? [`${waitFor(T).length} لسا يختارون`] : [] };
        const told = mates.filter(x => g.kill[x]).map(x => `${nm(T, x)} اختار ${nm(T, g.kill[x])}`), eyes = g.eyes?.by === id ? `${nm(T, g.eyes.n)} هو ${M[g.role[g.eyes.n]]}` : "";
        return { lead: `الليلة ${g.night}. ${nm(T, id)}، أنت ${M[r]}`, text: { bad: `اللي تختاره يطلع الصبح، إلا إذا حماه ${M.doc}.`, doc: `إذا ${M.bad} اختار نفس الشخص، ينجو.`, det: "نعلّمك بدوره الحين، وأنت بس اللي تعرف.", civ: "شك سري بس، ما يطلّع أحد. التصويت الحقيقي الصبح." }[r], h: { bad: "مين يطلع الليلة؟", doc: "مين تحمي الليلة؟", det: "مين تكشف الليلة؟", civ: "مين تشك فيه؟" }[r], mates: [...told, eyes].filter(Boolean).join("، "), opts: { a: "pick", list: names(T, this.targets(T, id)), go: "تم", sw: r === "bad" && M.rule === "titan" && !g.used.titan ? `تحوّل لعملاق: حماية ${M.doc} ما تنفع الليلة (مرة وحدة)` : "", alt: r === "bad" && M.rule === "eyes" && !g.used.eyes ? ["eyes", "صفقة العيون: اعرف دوره (مرة وحدة)"] : null } }; }
      if (g.phase === "dawn") return { tone: g.news.bad ? "bad" : "", lead: `صبح اليوم ${g.night}`, h: g.news.h, text: g.news.sub, clues: g.news.clues, mates: cap, next: this.won(T) ? "شوفوا النهاية" : "ابدأوا النقاش" };
      if (g.phase === "said") return { h: g.said.h, text: g.said.sub, list: g.said.list?.length ? g.said.list : null, next: this.won(T) ? "شوفوا النهاية" : "الليلة الجاية" };
      if (g.phase === "boom") { const me = T.local || id === g.boom; return { h: `${nm(T, g.boom)} كان الكريبر، وبينفجر`, text: "يختار الحين واحد يطلع معه.", opts: me ? { a: "pick", list: names(T, this.in(T, x => g.role[x] !== "bad")), go: "انفجار" } : null, wait: me ? null : [nm(T, g.boom)] }; }
      const tr = M.rule === "truth" && !g.used.truth && boss(T, id), extra = [cap, g.truth ? `${M.ruleName} شغّال: اللي عليه أكثر أصوات ينكشف وما يطلع.` : ""].filter(Boolean).join("، "), btns = tr ? [["truth", g.truth ? `الغِ ${M.ruleName}` : `استخدموا ${M.ruleName}`]] : [];
      if (g.phase === "talk") return { lead: `النقاش، اليوم ${g.night}`, h: "مين تشكون فيه؟", text: "كل واحد يدافع عن نفسه. إذا خلصتوا يلف الجوال، وكل واحد يصوّت لحاله.", mates: extra, btns, next: "نصوّت", sum: 120 };
      const can = g.alive[id] && !g.done[id];
      return { lead: `التصويت، اليوم ${g.night}`, h: T.local ? `${nm(T, id)}، مين يطلع؟` : "تناقشوا وصوّتوا", text: T.local ? "كل واحد له صوت، واللي عليه أكثر أصوات يطلع." : g.alive[id] ? "دافعوا عن نفسكم هنا أو بالمكالمة. كل واحد له صوت، والأكثر يطلع." : "أنت طلعت. تقرأ بس ما تكتب.", mates: extra,
        opts: can ? { a: "vote", list: names(T, this.in(T).filter(x => x !== id)), go: "صوّت", alt: ["vote", "ما أصوّت", "-"] } : null, btns: T.local ? [] : btns, wait: can ? null : waitFor(T), chat: T.local ? null : g.chat, talk: !T.local && !!g.alive[id] }; } },

  // ---------- The outsider ----------
  out: { min: 3, max: 12, secret: true,
    init(T) { T.g.n = 4; this.deal(T); },
    deal(T) { const g = T.g, [Q] = forTable(T.theme, things(GAMES[T.theme].questions), 1);
      g.list = mix(words(Q, 14)).slice(0, 6); g.word = any(g.list); g.about = topic(Q.q); g.out = any(live(T)); g.hints = []; g.votes = {}; g.turn = 0; g.ring = mix(live(T)); to(T, "give", 30, { wait: true }); },
    need: T => { const g = T.g; return g.phase === "give" ? g.ps.filter(id => !g.done[id]) : g.phase === "hint" || g.phase === "vote" ? live(T).filter(id => !g.done[id]) : g.phase === "last" && !T.local ? [g.out].filter(id => !g.done[id]) : []; },
    act(T, id, a, v) { const g = T.g;
      if (g.phase === "give" && a === "ok") { g.done[id] = 1; return; }
      if (g.phase === "hint" && a === "say" && word(v) && !g.done[id]) { if (id !== g.out && norm(word(v)).includes(norm(g.word))) { g.bad = { ...g.bad, [id]: 1 }; return; } g.hints.push([nm(T, id), word(v)]); g.done[id] = 1; return; }
      if (g.phase === "ring" && T.local) { if (a === "next") return this.time(T); if (a === "now") return to(T, "vote", 0, { wait: true }); }
      if (g.phase === "vote" && a === "vote" && g.ps.includes(v)) { if (g.done[id] || v === id) return false; g.votes[id] = v; g.done[id] = 1; return; }
      if (g.phase === "last" && a === "pick" && (T.local || id === g.out)) { g.guess = v; g.done[g.out] = 1; return this.close(T); }
      if (g.phase === "res" && a === "next" && boss(T, id)) return this.time(T);
      return false; },
    // Whoever named the outsider gets a point; the outsider gets two for slipping by, and two for the word, caught or not.
    close(T) { const g = T.g, won = {}; g.ps.forEach(id => { if (id !== g.out && g.votes[id] === g.out) won[id] = 1; }); const x = (g.hit ? 0 : 2) + (g.guess === g.word ? 2 : 0); if (x) won[g.out] = x;
      g.won = won; for (const id in won) g.raw[id] += won[id]; to(T, "res", 15); },
    time(T) { const g = T.g;
      if (g.phase === "give") return T.local ? to(T, "ring") : (g.lap = 1, to(T, "hint", 45, { wait: true }));
      if (g.phase === "hint") { if (g.lap < 2) { g.lap++; g.bad = null; return to(T, "hint", 45, { wait: true }); } return to(T, "vote", 60, { wait: true }); }
      if (g.phase === "ring") { g.turn++; if (g.turn >= g.ring.length) to(T, "vote", 0, { wait: true }); return; }
      if (g.phase === "vote") { const n = {}; Object.values(g.votes).forEach(v => { n[v] = (n[v] || 0) + 1; }); const s = Object.entries(n).sort((a, b) => b[1] - a[1]); g.guess = null; g.hit = s.length > 0 && s[0][0] === g.out && s[0][1] > (s[1]?.[1] || 0); return to(T, "last", 30, { wait: !T.local }); }
      if (g.phase === "last") return this.close(T);
      g.k++; g.k >= g.n ? byPoints(T) : this.deal(T); },
    left(T) { if (!P(T, T.g.out)?.on && T.g.phase !== "res") this.deal(T); },
    view(T, id) { const g = T.g, me = id === g.out, lap = `الجولة ${g.k + 1} من ${g.n}. السالفة: ${g.about}`;
      if (g.phase === "give" && id != null) return { center: true, tone: me ? "bad" : "", lead: lap, h: me ? "أنت الدخيل" : g.word, text: me ? "ما تعرف الكلمة. جارهم، وحاول تصيدها من كلامهم." : "كلهم يعرفونها إلا واحد. لا تفضحها قدامه.", btns: g.done[id] ? [] : [["ok", "خبّه", 1]], wait: g.done[id] ? waitFor(T) : null };
      if (g.phase === "ring") { const a = g.ring[g.turn], b = g.ring[(g.turn + 1) % g.ring.length]; return { lead: `سؤال ${g.turn + 1} من ${g.ring.length}. السالفة: ${g.about}`, h: `${nm(T, a)} يسأل ${nm(T, b)}`, text: "سؤال واحد عن الكلمة، بدون ما تنقال.", btns: [["now", "نصوّت الحين"]], next: g.turn + 1 === g.ring.length ? "التصويت" : "اللي بعده" }; }
      const top = !T.local && id != null ? (me ? "أنت الدخيل، الكلمة: ؟" : `الكلمة: ${g.word}`) : "";
      if (g.phase === "hint") return { lead: lap, h: `لمّح عن الكلمة، ${g.lap === 1 ? "أول" : "ثاني"} تلميح`, mates: top, warn: g.bad?.[id] ? "لا تكتب الكلمة نفسها" : "", say: g.hints, inp: g.done[id] ? null : { a: "say", ph: "كلمة أو كلمتين، لا تفضحها" }, wait: g.done[id] ? waitFor(T) : null };
      if (g.phase === "vote") return { lead: lap, h: "مين الدخيل؟", mates: top, text: T.local ? `${nm(T, id)}، صوتك لك وحدك.` : "", say: g.hints, opts: !g.done[id] ? { a: "vote", list: names(T, live(T).filter(x => x !== id)), go: "صوّت" } : null, wait: g.done[id] ? waitFor(T) : null };
      if (g.phase === "last") return { h: g.hit ? `صدتوه! ${nm(T, g.out)} هو الدخيل` : `عدّاها عليكم! ${nm(T, g.out)} هو الدخيل`, text: `${nm(T, g.out)}، وش الكلمة؟ لو عرفتها لك نقطتين.`, opts: T.local || me ? { a: "pick", list: g.list.map(w => [w, w]) } : null,
        list: Object.entries(g.votes).map(([p, x]) => [nm(T, p), `صوّت على ${nm(T, x)}`, x === g.out]), wait: T.local || me ? null : [nm(T, g.out)] };
      return { doc: { win: true, big: g.word, sub: `${g.hit ? `انكشف ${nm(T, g.out)}` : `${nm(T, g.out)} هو الدخيل، وعدّاها عليكم`}${g.guess === g.word ? `${g.hit ? "، بس" : "، و"}عرف الكلمة` : g.hit ? " وما عرف الكلمة" : "، بس ما عرف الكلمة"}` }, list: g.ps.slice().sort((a, b) => g.raw[b] - g.raw[a]).map(p => [nm(T, p), `${pts(g.raw[p])}${g.won[p] ? ` (+${g.won[p]})` : ""}`, !!g.won[p]]), next: g.k + 1 >= g.n ? "النتيجة" : "كلمة ثانية" }; } },

  // ---------- Who am I: ten words or sixty seconds, whichever comes first ----------
  who: { min: 2, max: 10, secret: true, WORDS: 10, SKIPS: 3,
    init(T) { const g = T.g, seen = new Set(), deck = []; for (const q of mix(things(GAMES[T.theme].questions))) for (const w of words(q, 8)) if (!seen.has(w)) { seen.add(w); deck.push([w, topic(q.q)]); } g.deck = mix(deck); g.d = 0; to(T, "ready", 30, { wait: true }); },
    need: T => T.g.phase === "ready" && !T.g.done[T.g.ps[T.g.k]] || (T.local && T.g.phase === "go") ? [T.g.ps[T.g.k]] : [],
    act(T, id, a, v) { const g = T.g, me = g.ps[g.k];
      if (g.phase === "ready" && id === me && (a === "open" || a === "ok")) { Object.assign(g, { log: [], skips: 0, hints: [], tries: [], w: g.deck[g.d++ % g.deck.length] }); return to(T, "go", 60, { clock: true }); }
      if (g.phase === "sum" && a === "next" && boss(T, id)) return this.time(T);
      if (g.phase !== "go") return false;
      const step = ok => { g.log.push([g.w[0], ok]); if (ok) g.raw[me]++; else g.skips++; g.hints = []; g.tries = []; if (g.log.length >= this.WORDS) return this.time(T); g.w = g.deck[g.d++ % g.deck.length]; };
      if (id === me && a === "skip") return g.skips < this.SKIPS ? step(false) : false;
      if (id === me && a === "yes" && T.local) return step(true);
      if (id === me && a === "say" && word(v)) { const x = norm(word(v)), w = norm(g.w[0]), al = s => s.replace(/^ال(?=..)/, ""); if (al(x) === al(w) || (w.length > 4 && lev(al(x), al(w), 1) <= 1) || (x.length > 2 && g.w[0].split(" ").some(p => p.length > 2 && al(norm(p)) === al(x)))) return step(true); g.tries = [...g.tries, word(v)].slice(-4); return; }
      if (id !== me && a === "hint" && word(v)) { const x = norm(word(v)); if (g.w[0].split(" ").some(p => p.length > 2 && x.includes(norm(p).replace(/^ال(?=..)/, "")))) { g.bad = { ...g.bad, [id]: g.w[0] }; return; } g.hints = [...g.hints, [nm(T, id), word(v)]].slice(-8); return; }
      return false; },
    time(T) { const g = T.g; if (g.phase === "ready") return P(T, g.ps[g.k])?.on ? this.act(T, g.ps[g.k], "ok") : (g.log = [], to(T, "sum", 6)); if (g.phase === "go") return to(T, "sum", 12); g.k++; if (g.k >= g.ps.length) return byPoints(T); to(T, "ready", 30, { wait: true }); },
    view(T, id) { const g = T.g, me = g.ps[g.k], mine = id === me, name = nm(T, me);
      if (g.phase === "ready") return { center: true, lead: `الدور ${g.k + 1} من ${g.ps.length}`, h: mine ? "دورك تخمّن" : `${name} بيخمّن`, text: `${this.WORDS} كلمات في ستين ثانية. كل كلمة يعرفها بنقطة.`, btns: mine ? [["ok", "جاهز", 1]] : [], wait: mine ? null : [name] };
      if (g.phase === "sum") { const n = g.log.filter(x => x[1]).length; return { lead: name, h: n ? `عرف ${n} من ${this.WORDS}` : "ولا وحدة هالمرة", list: g.log.map(([w, ok]) => [w, ok ? "عرفها" : "تخطاها", ok]), next: g.k + 1 < g.ps.length ? "اللي بعده" : "النتيجة" }; }
      const bar = { n: this.WORDS, log: g.log.map(x => x[1]) }, got = g.log.filter(x => x[1]).length, left = this.SKIPS - g.skips;
      if (T.local) return { fore: true, h: g.w[0], text: g.w[1], bar, got, btns: [["yes", "عرفها", 1], ...(left ? [["skip", `تخطى (${left})`]] : [])] };
      return mine ? { lead: `الكلمة ${g.log.length + 1} من ${this.WORDS}. ${g.w[1]}`, h: "وش أنت؟", bar, say: g.hints, empty: "ربعك يكتبون التلميحات الحين…", warn: g.tries.length ? `مو ${g.tries.at(-1)}` : "", inp: { a: "say", ph: "خمّن" }, btns: left ? [["skip", `تخطى (${left})`]] : [] }
        : { lead: `${name} ما يشوف هالكلمة`, h: g.w[0], bar, say: g.hints, clues: g.tries.length ? [`${name} قال: ${g.tries.join("، ")}`] : [], warn: g.bad?.[id] === g.w[0] ? "لا تكتب الكلمة نفسها" : "", inp: { a: "hint", ph: "لمّح له" } }; } },

  // ---------- Which one is more famous ----------
  fame: { min: 2, max: 12,
    init(T) { const g = T.g; g.n = T.local ? g.ps.length * 3 : 10; g.seen = []; this.ask(T); },
    ask(T) { const g = T.g, D = duel(T.theme, g.seen, T.local ? Math.floor(g.k / g.ps.length) * 3 : g.k); g.q = D.q; g.pair = D.pair; g.ans = {}; to(T, "ask", 20, { wait: true }); },
    need: T => T.g.phase === "ask" ? asked(T).filter(id => !T.g.done[id]) : [],
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "show" && boss(T, id)) return this.time(T); if (T.local) id = asked(T)[0]; if (a !== "side" || g.phase !== "ask" || g.done[id] || !g.pair[v]) return false; g.ans[id] = +v; g.done[id] = 1; if (g.pair[v][1] > g.pair[1 - v][1]) g.raw[id]++; },
    time(T) { const g = T.g; if (g.phase === "ask") return to(T, "show", 10); g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, me = T.local ? asked(T)[0] : id, on = g.phase === "show"; return { lead: turnLine(T, g.n), h: g.q, text: on ? FAME_TEXT[FAME[T.theme].src] : "", duel: { a: g.pair.map(x => x[0]), pct: on ? g.pair.map(x => x[1]) : null, num: on ? g.pair.map(x => count(x[1])) : null, mine: g.ans[me] ?? -1, can: !on && !g.done[me] && asked(T).includes(me), by: on && !T.local ? [0, 1].map(s => live(T).filter(p => g.ans[p] === s).map(p => nm(T, p)).join("، ")) : null }, wait: !on && g.done[me] ? waitFor(T) : null, next: on ? (g.k + 1 >= g.n ? "النتيجة" : "اللي بعده") : null }; } },

  // ---------- Up close ----------
  pic: { min: 2, max: 12, STEP: 5,
    init(T) { const g = T.g, cat = PICS.filter(p => p.cat === T.theme), some = T.only?.length ? cat.filter(p => T.only.includes(p.work)) : [], all = some.length ? some : cat; g.n = Math.min(all.length, T.local ? Math.max(8, Math.min(g.ps.length * 2, 16)) : 10); if (T.local && g.n > g.ps.length) g.n -= g.n % g.ps.length; g.all = all; g.order = spreadPics(all, g.n); this.ask(T); },
    ask(T) { const g = T.g, p = g.order[g.k]; g.opts = mix([p.name, ...mix([...new Set(g.all.map(x => x.name).filter(n => n !== p.name))]).slice(0, 3)]); g.step = 0; g.t0 = Date.now(); g.ans = {}; to(T, "ask", this.STEP * 5 + 5, { wait: true, clock: true }); },
    need: T => T.g.phase === "ask" ? asked(T).filter(id => !T.g.done[id]) : [],
    beat(T) { const g = T.g, s = Math.min(4, Math.floor((Date.now() - g.t0) / 1000 / this.STEP)); if (g.phase !== "ask" || s === g.step) return false; g.step = s; return true; },
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "show" && boss(T, id)) return this.time(T); if (T.local) id = asked(T)[0]; if (a !== "pick" || g.phase !== "ask" || g.done[id]) return false; const ok = v === g.order[g.k].name, p = [100, 80, 60, 40, 20][g.step]; g.ans[id] = ok ? p : 0; g.done[id] = 1; if (ok) g.raw[id] += p; },
    time(T) { const g = T.g; if (g.phase === "ask") return to(T, "show", 10); g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, me = T.local ? asked(T)[0] : id, on = g.phase === "show", p = g.order[g.k]; return { lead: turnLine(T, g.n), h: on ? p.name : PIC_ASK[T.theme], pic: { f: p.f, at: p.at || 50, step: on ? 4 : g.step, worth: on ? null : [100, 80, 60, 40, 20][g.step] }, opts: !on && !g.done[me] && asked(T).includes(me) ? { a: "pick", list: g.opts.map(o => [o, o]) } : null, list: on ? asked(T).map(x => [nm(T, x), g.ans[x] ? `+${g.ans[x]}` : "راحت عليه", !!g.ans[x]]) : null, wait: !on && g.done[me] ? waitFor(T) : null, next: on ? (g.k + 1 >= g.n ? "النتيجة" : "الصورة الجاية") : null }; } },

  // ---------- The bomb ----------
  bomb: { min: 2, max: 12,
    init(T) { const g = T.g; g.lives = {}; g.max = g.ps.length > 5 ? 2 : 3; g.ps.forEach(id => { g.lives[id] = g.max; }); g.order = mix(g.ps); g.at = 0; this.light(T); },
    alive: T => T.g.order.filter(id => T.g.lives[id] > 0 && P(T, id)?.on),
    light(T) { const g = T.g; g.Q = longList(T, 4); g.said = []; g.warn = ""; g.miss = null; to(T, "burn", 16 + Math.random() * 24, { clock: true }); },
    turn(T) { const g = T.g; for (let i = 0; i < g.order.length; i++) { const id = g.order[(g.at + i) % g.order.length]; if (g.lives[id] > 0 && P(T, id)?.on) { g.at = (g.at + i) % g.order.length; return id; } } return null; },
    need(T) { return T.g.phase === "burn" ? [this.turn(T)].filter(Boolean) : []; },
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "boom" && boss(T, id)) return this.time(T); const me = this.turn(T);
      if (a === "agree" && g.phase === "burn" && g.miss && (T.local || id !== me)) { g.said.push([agree(T, g.Q, g.miss), me]); g.warn = ""; g.miss = null; g.at++; return; }
      if (T.local) id = me; if (g.phase !== "burn" || id !== me || a !== "say" || !word(v)) return false;
      const i = findAnswer(g.Q, word(v)); g.miss = null; if (i < 0) { if (same2(g.said.map(s => s[0]), word(v))) { g.warn = `«${word(v)}» انقالت قبلك`; return; } g.miss = word(v); g.warn = `«${word(v)}» مو من الإجابات`; return; } if (inAsk(g.Q.q, g.Q.a[i][0])) { g.warn = IN_ASK; return; } if (g.said.some(s => s[0] === i)) { g.warn = `${clean(g.Q.a[i][0])} انقالت قبلك`; return; }
      g.said.push([i, me]); g.warn = ""; g.at++; if (g.said.length >= g.Q.a.length) { const left = T.until; this.light(T); T.until = left; } },
    time(T) { const g = T.g; if (g.phase === "burn") { const id = this.turn(T); if (!id) return byPoints(T); g.hit = id; g.lives[id]--; g.at++; g.miss = null; g.rest = mix(g.Q.a.map((x, i) => [clean(x[0]), i]).filter(x => !g.said.some(s => s[0] === x[1]))).slice(0, 4).map(x => x[0]); g.fell = g.fell || []; if (!g.lives[id]) g.fell.push(id); return to(T, "boom", 9); }
      const l = this.alive(T); if (l.length < 2) { const order = [...(g.fell || []), ...l]; g.ps.forEach(id => { g.raw[id] = Math.max(0, order.indexOf(id) + 1 - (order.length - 3)); }); return finish(T, { win: true, big: l.length ? nm(T, l[0]) : "محد نجا", sub: "آخر واحد واقف" }, order.reverse().map((id, i) => [nm(T, id), i ? `طلع رقم ${order.length - i}` : "الناجي", !i])); }
      this.light(T); },
    left(T) { if (this.alive(T).length < 2) { T.g.phase = "boom"; this.time(T); } },
    view(T, id) { const g = T.g, hearts = g.order.map(x => [nm(T, x), g.lives[x], g.max, g.phase === "burn" && x === this.turn(T)]);
      if (g.phase === "boom") return { boom: true, tone: "bad", h: `انفجرت على ${nm(T, g.hit)}`, text: g.lives[g.hit] ? "" : "راح آخر قلب.", clues: g.rest.length ? [`كان باقي: ${g.rest.join("، ")}`] : [], hearts, next: this.alive(T).length < 2 ? "النتيجة" : "قنبلة جديدة" };
      const me = this.turn(T), mine = T.local || id === me; return { blind: true, fuse: true, lead: g.Q.q, h: T.local || id !== me ? `القنبلة عند ${nm(T, me)}` : "القنبلة عندك!", warn: mine || g.miss ? g.warn : "", btns: g.miss && (T.local || !mine) ? [["agree", T.local ? AGREE : "إلا صح، مشّوها"]] : [], inp: mine ? { a: "say", ph: "إجابة ما انقالت" } : null, chips: g.said.map(s => nameOf(g.Q, s[0])).slice(-12), hearts }; } },

  // ---------- The auction ----------
  bid: { min: 2, max: 10,
    init(T) { const g = T.g; g.n = Math.max(6, g.ps.length); g.first = 0; this.open(T); },
    open(T) { const g = T.g; g.Q = longList(T, g.n); g.price = 0; g.lead = null; g.miss = null; g.at = g.first++ % g.ps.length; g.said = []; g.warn = ""; this.turn(T); to(T, "bid", 25, { wait: true }); },
    turn(T) { const g = T.g; for (let i = 0; i < g.ps.length; i++) { const id = g.ps[(g.at + i) % g.ps.length]; if (P(T, id)?.on) { g.at = (g.at + i) % g.ps.length; return id; } } return g.ps[0]; },
    need(T) { const g = T.g; return g.phase === "bid" ? [this.turn(T)] : g.phase === "list" ? [g.lead] : []; },
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "res" && boss(T, id)) return this.time(T); const me = need(T)[0];
      if (a === "agree" && g.phase === "list" && g.miss && (T.local || id !== me)) { g.said.push(agree(T, g.Q, g.miss)); g.miss = null; g.warn = ""; if (g.said.length >= g.price) this.time(T); return; }
      if (T.local) id = me; if (id !== me) return false;
      if (g.phase === "bid") { if (a === "show" && g.price) { g.by = id; return to(T, "list", 60, { wait: true, clock: true }); } const n = +v; if (a !== "bid" || !Number.isInteger(n) || n <= g.price || n > Math.min(g.price + 3, g.Q.a.length)) return false; g.price = n; g.lead = id; g.at++; if (n >= g.Q.a.length || n >= 20) { g.by = this.turn(T); return to(T, "list", 60, { wait: true, clock: true }); } return to(T, "bid", 25, { wait: true }); }
      if (g.phase === "list") { if (a === "quit") return this.time(T); if (a !== "say" || !word(v)) return false; const i = findAnswer(g.Q, word(v)); g.miss = null; if (i < 0) { if (same2(g.said, word(v))) { g.warn = "قلتها قبل"; return; } g.miss = word(v); g.warn = `«${word(v)}» مو من الإجابات`; return; } if (inAsk(g.Q.q, g.Q.a[i][0])) { g.warn = IN_ASK; return; } if (g.said.includes(i)) { g.warn = "قلتها قبل"; return; } g.said.push(i); g.warn = ""; if (g.said.length >= g.price) this.time(T); return; }
      return false; },
    time(T) { const g = T.g;
      if (g.phase === "bid") { if (!g.price) { g.price = 1; g.lead = this.turn(T); g.at++; return to(T, "bid", 25, { wait: true }); } g.by = this.turn(T); return to(T, "list", 60, { wait: true, clock: true }); }
      if (g.phase === "list") { g.ok = g.said.length >= g.price; g.raw[g.ok ? g.lead : g.by] += g.price; return to(T, "res", 15); }
      g.k++; g.k >= g.n ? byPoints(T) : this.open(T); },
    view(T, id) { const g = T.g, lap = `المزاد ${g.k + 1} من ${g.n}`, who = need(T)[0], mine = T.local || id === who;
      if (g.phase === "bid") { const max = Math.min(g.price + 3, g.Q.a.length), list = []; for (let n = g.price + 1; n <= max; n++) list.push([n, `أقدر أعد ${n}`]); return { lead: lap, h: g.Q.q, ask: true, price: g.price ? [g.price, nm(T, g.lead)] : null, text: T.local ? `الدور على ${nm(T, who)}` : mine ? "دورك: زايد عليه أو خلّه يثبت" : "", opts: mine ? { a: "bid", list } : null, btns: mine && g.price ? [["show", `ورّنا يا ${nm(T, g.lead)}`, 1]] : [], wait: mine ? null : [nm(T, who)] }; }
      if (g.phase === "list") return { lead: g.Q.q, h: `${nm(T, g.lead)} يعد ${g.price}`, price: [`${g.said.length} / ${g.price}`, `${nm(T, g.by)} قال ورّنا`], warn: mine || g.miss ? g.warn : "", inp: mine ? { a: "say", ph: "إجابة ورا إجابة" } : null, chips: g.said.map(i => nameOf(g.Q, i)), btns: [...(mine ? [["quit", "استسلم"]] : []), ...(g.miss && (T.local || !mine) ? [["agree", T.local ? AGREE : "إلا صح، احسبوها"]] : [])] };
      return { tone: g.ok ? "" : "bad", lead: g.Q.q, h: g.ok ? `${nm(T, g.lead)} قدها!` : `${nm(T, g.lead)} ما قدر`, text: `+${g.price} لـ${nm(T, g.ok ? g.lead : g.by)}`, chips: g.said.map(i => nameOf(g.Q, i)), clues: [`باقي إجابات زي: ${mix(g.Q.a.filter((_, i) => !g.said.includes(i))).slice(0, 4).map(x => clean(x[0])).join("، ")}`], list: rows(T), next: g.k + 1 >= g.n ? "النتيجة" : "مزاد جديد" }; } },

  // ---------- The lie ----------
  fib: { min: 2, max: 10, secret: true,
    init(T) { const g = T.g; g.qs = mix(FACTS[T.theme]).slice(0, 6); g.n = g.qs.length; this.ask(T); },
    ask(T) { Object.assign(T.g, { lies: {}, picks: {}, warn: {}, know: {}, pass: {}, told: {} }); to(T, "write", 90, { wait: true }); },
    // First everyone answers for real. Right: a point, and now they write a lie. Wrong: what they wrote is their lie.
    need: T => { const g = T.g; return g.phase === "write" ? live(T).filter(id => !g.done[id]) : g.phase === "pick" ? live(T).filter(id => !g.done[id] && !g.know[id]) : []; },
    act(T, id, a, v) { const g = T.g, F = g.qs[g.k];
      if (g.phase === "write" && !g.done[id]) {
        if (a === "idk" && !g.know[id] && !g.told[id]) { g.pass[id] = 1; g.warn[id] = ""; return; }
        if (a === "ok" && g.told[id]) { g.done[id] = 1; return; }
        if (a !== "say" || !word(v) || g.told[id]) return false;
        const true_ = [F[1], ...F[2]].some(t => same(t, word(v)));
        if (true_ && !g.know[id]) { g.know[id] = g.pass[id] ? 2 : 1; g.warn[id] = ""; if (!g.pass[id]) g.raw[id]++; else g.warn[id] = "هذي الحقيقة نفسها! اكتب كذبة بدالها"; return; }
        if (true_) { g.warn[id] = "هذي الحقيقة! اكتب كذبة بدالها"; return; }
        if (Object.values(g.lies).some(l => same(l, word(v)))) { g.warn[id] = "غيرك كتبها، جرّب ثانية"; return; }
        g.lies[id] = word(v); if (g.know[id] || g.pass[id] || !T.local) g.done[id] = 1; else g.told[id] = 1; return; }
      if (g.phase === "pick" && a === "pick" && !g.done[id] && !g.know[id]) { const i = +v; if (!g.opts[i] || g.opts[i].by === id) return false; g.picks[id] = i; g.done[id] = 1; return; }
      if (g.phase === "res" && a === "next" && boss(T, id)) return this.time(T);
      return false; },
    time(T) { const g = T.g, F = g.qs[g.k];
      if (g.phase === "write") { const o = [{ t: F[1], by: "truth" }, ...Object.entries(g.lies).map(([by, t]) => ({ t, by }))]; for (const d of F[3]) if (o.length < 4 && !o.some(x => same(x.t, d))) o.push({ t: d, by: "house" }); g.opts = mix(o); return to(T, "pick", 40, { wait: true }); }
      if (g.phase === "pick") { for (const [id, i] of Object.entries(g.picks)) { const by = g.opts[i].by; if (by === "truth") g.raw[id]++; else if (by !== "house") g.raw[by]++; } return to(T, "res", 20); }
      g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, F = g.qs[g.k], q = F[0].replace("___", "ـــــــ"), lap = `السؤال ${g.k + 1} من ${g.n}`;
      if (g.phase === "write") {
        if (g.told[id]) return { center: true, lead: "مو صح", h: g.lies[id], text: "ما ضاعت: صارت هذي كذبتك، وكل واحد يصدقها لك عليه نقطة.", btns: [["ok", "خبّه", 1]] };
        if (g.done[id]) return { lead: lap, h: q, ask: true, text: g.know[id] === 1 ? `عرفتها، وكذبتك: ${g.lies[id]}` : `كذبتك: ${g.lies[id]}`, wait: waitFor(T) };
        const lie = g.know[id] || g.pass[id];
        return { lead: g.know[id] === 1 ? "صح عليك، +1" : lap, h: q, ask: true, text: lie ? `${g.know[id] === 1 ? `الجواب: ${F[1]}. ` : ""}يلا اكتب كذبة تنبلع وخرّب عليهم.` : "وش الجواب الصحيح؟ لو غلطت، جوابك يصير كذبة عليهم.", warn: g.warn[id] || "", inp: { a: "say", ph: lie ? "كذبتك" : "جوابك" }, btns: lie ? [] : [["idk", "ما عندي فكرة"]] }; }
      if (g.phase === "pick") { const out = g.done[id] || g.know[id]; return { lead: `${lap}. وحدة منها صدق`, h: q, ask: true, text: g.know[id] ? "أنت عارفها، خلهم يحتارون." : "", opts: out ? null : { a: "pick", list: g.opts.map((o, i) => [i, o.t]).filter(([i]) => g.opts[i].by !== id), go: "هذي الصدق" }, wait: out ? waitFor(T) : null }; }
      const first = g.ps.filter(p => g.know[p] === 1).map(p => nm(T, p)).join("، "), then = Object.entries(g.picks).filter(([, i]) => g.opts[i].by === "truth").map(([p]) => nm(T, p)).join("، ");
      return { lead: q, h: F[1], text: "هذا الجواب الصحيح.", list: g.opts.filter(o => o.by !== "truth").map(o => [o.t, `${o.by === "house" ? "من عندنا" : `كذبة ${nm(T, o.by)}`}${(n => n ? `، صدّقها ${n}` : "")(Object.entries(g.picks).filter(([, i]) => g.opts[i] === o).map(([p]) => nm(T, p)).join(" و"))}`, false]), clues: [first && `عرفها من البداية: ${first}`, then && `طلّعها من بين الكذبات: ${then}`, !first && !then && "محد عرف الصدق"].filter(Boolean), next: g.k + 1 >= g.n ? "النتيجة" : "اللي بعدها" }; } },

  // ---------- Draw it ----------
  draw: { min: 2, max: 10, secret: true,
    init(T) { const g = T.g; g.n = g.ps.length * (g.ps.length < 5 ? 2 : 1); g.deck = mix(DRAW[T.theme]); g.d = 0; this.next(T); },
    who: T => T.g.ps[T.g.k % T.g.ps.length],
    next(T) { const g = T.g; if (!P(T, this.who(T))?.on) { g.k++; if (g.k >= g.n) return byPoints(T); return this.next(T); } g.three = [0, 1, 2].map(() => g.deck[g.d++ % g.deck.length]); g.word = null; g.got = []; g.plus = {}; g.tries = []; T.ink = []; to(T, "choose", 20, { wait: true }); },
    need(T) { return T.g.phase === "choose" || (T.local && T.g.phase === "draw") ? [this.who(T)] : []; },
    act(T, id, a, v) { const g = T.g, me = this.who(T);
      if (g.phase === "choose" && id === me && a === "pick" && g.three.includes(v)) { g.word = v; return to(T, "draw", 80, { clock: true }); }
      if (g.phase === "draw" && T.local && a === "done") return to(T, "res");
      if (g.phase === "draw" && T.local && a === "who") { if (!g.ps.includes(v) || v === me || g.got.includes(v)) return false; this.knew(T, v); return; } // tapped in the order they knew it
      if (g.phase === "draw" && id !== me && a === "say" && word(v) && !g.got.includes(id)) { const x = norm(word(v)).replace(/^ال(?=..)/, ""), w = norm(g.word).replace(/^ال(?=..)/, "");
        if (x === w || (w.length > 4 && lev(x, w, 1) <= 1)) this.knew(T, id); else g.tries = [...g.tries, [nm(T, id), word(v)]].slice(-8); return; }
      if (g.phase === "res" && a === "next" && boss(T, id)) return this.time(T);
      return false; },
    // The first to know it gets five, the next four, and so on down to one; the drawer gets one for each of them.
    knew(T, id) { const g = T.g, me = this.who(T), n = Math.max(1, 5 - g.got.length); g.got.push(id); g.plus[id] = n; g.plus[me] = (g.plus[me] || 0) + 1; g.raw[id] += n; g.raw[me]++; if (g.got.length >= live(T).filter(p => p !== me).length) to(T, "res", 9); },
    time(T) { const g = T.g; if (g.phase === "choose") { g.word = g.three[0]; return to(T, "draw", 80, { clock: true }); } if (g.phase === "draw") return to(T, "res", 9); g.k++; g.k >= g.n ? byPoints(T) : this.next(T); },
    said: T => T.g.got.length ? [`عرفوها: ${T.g.got.map(x => `${nm(T, x)} +${T.g.plus[x]}`).join("، ")}`] : [],
    left(T) { if (["choose", "draw"].includes(T.g.phase) && !P(T, this.who(T))?.on) this.time(T); },
    view(T, id) { const g = T.g, me = this.who(T), mine = id === me, name = nm(T, me), lap = `الرسمة ${g.k + 1} من ${g.n}`, blanks = g.word?.replace(/\S/g, "_ ").trim();
      if (g.phase === "choose") return mine ? { lead: lap, h: "وش بترسم؟", opts: { a: "pick", list: g.three.map(w => [w, w]) } } : { center: true, lead: lap, h: `${name} يختار كلمة`, wait: [name] };
      if (g.phase === "draw") { if (mine) return { slim: true, lead: T.local ? `${name} يرسم. وش هالرسمة؟` : `ارسم: ${g.word}`, peek: T.local ? g.word : null, pad: "draw", opts: T.local ? { a: "who", list: names(T, g.ps.filter(x => x !== me && !g.got.includes(x))), title: g.got.length ? "ومين بعده؟" : "مين عرفها أول؟" } : null, btns: T.local ? [["done", g.got.length ? "خلاص، الباقي ما عرفوها" : "محد عرفها"]] : [], say: T.local ? null : g.tries, clues: this.said(T) };
        const ok = g.got.includes(id); return { slim: true, lead: ok ? `عرفتها: ${g.word}` : `${name} يرسم، ${g.word.replace(/\s/g, "").length} حروف`, pad: "see", inp: ok ? null : { a: "say", ph: "وش هالرسمة؟" }, say: g.tries, clues: this.said(T) }; }
      return { lead: name, h: g.word, text: g.got.length ? `عرفها ${g.got.map(x => nm(T, x)).join("، ثم ")}` : "محد عرفها!", pad: "see", list: g.ps.slice().sort((a, b) => g.raw[b] - g.raw[a]).map(p => [nm(T, p), `${pts(g.raw[p])}${g.plus[p] ? ` (+${g.plus[p]})` : ""}`, !!g.plus[p]]), next: g.k + 1 >= g.n ? "النتيجة" : "الرسمة الجاية" }; } },
};
export const badCount = n => n >= 10 ? 3 : n >= 7 ? 2 : 1;
const ROLE_DO = { bad: "اختر كل ليلة واحد يطلع، ولا تخليهم يشكون فيك.", doc: "احمِ كل ليلة لاعب واحد. تقدر تحمي نفسك، بس مو نفس الشخص ليلتين ورا بعض.", det: "اكشف كل ليلة لاعب واحد: معكم ولا عليكم؟", civ: "ما عندك قدرة، بس عندك صوت. راقب وناقش." };
const IN_ASK = "هذي مكتوبة في السؤال، جيب غيرها";
// The same words, near enough: with or without «ال», one letter off when the word is long.
export const same = (a, b) => { const f = s => norm(s).replace(/^ال(?=..)/, ""), x = f(a), y = f(b); return x === y || (x.length > 4 && y.length > 4 && lev(x, y, 1) <= 1); };
// ---------- «مين الأشهر؟»: two of one kind, and a count anyone can look up decides (js/fame.js, scripts/build-fame.mjs) ----------
export let FAME = null;
export const loadFame = async () => { FAME ||= (await import("./fame.js")).FAME; };
export const FAME_TEXT = { ani: "عدد اللي حاطينها في مفضلتهم على موقع AniList.", pop: "عدد اللي يتابعونه على موقع AniList.", wiki: "زيارات صفحته في ويكيبيديا في الشهر العادي." };
export const count = n => n >= 1e6 ? `${+(n / 1e6).toFixed(1)} مليون` : n >= 1e4 ? `${Math.round(n / 1e3)} ألف` : n.toLocaleString("en-US");
// The first pairs are far apart, then they close in: how many times the bigger count is the smaller one. Never nearer than twice as much.
const GAP = [[6, 1e9], [6, 1e9], [4, 40], [3, 15], [3, 10], [2.2, 6], [2, 5], [2, 4], [2, 3]];
export function duel(theme, seen, n = 0) {
  const F = FAME[theme], l = F.l, top = Math.ceil(l.length / 3);
  for (let t = Math.min(n, GAP.length - 1), wide = 1; ; wide *= 1.25) {
    const [lo, hi] = GAP[t], fit = [];
    for (let i = 0; i < (n < 3 ? top : l.length); i++) for (let j = i + 1; j < l.length; j++) { const r = l[i][1] / l[j][1], k = l[i][0] + "|" + l[j][0]; if (r >= Math.max(2, lo / wide) && r <= hi * wide && !seen.includes(k)) fit.push([i, j, k, seen.filter(s => s.split("|").some(x => x === l[i][0] || x === l[j][0])).length]); }
    if (fit.length) { const few = Math.min(...fit.map(x => x[3])), [i, j, k] = any(fit.filter(x => x[3] === few)); seen.push(k); return { q: F.ask, src: F.src, pair: mix([l[i], l[j]]) }; }
    if (wide > 40) { seen.length = 0; wide = 1; }
  }
}
// n pictures, and no work twice in a row while others are left.
export function spreadPics(all, n) { const l = mix(all), out = []; while (l.length && out.length < n) { const i = l.findIndex(p => p.name !== out.at(-1)?.name); out.push(...l.splice(Math.max(0, i), 1)); } return out; }
export let PICS = [];
export const setPics = l => { PICS = l; };
export const PIC_ASK = { anime: "وش هالأنمي؟", series: "وش هالمسلسل؟", movies: "وش هالفيلم؟", games: "وش هاللعبة؟", nature: "وش هالحيوان؟", places: "وين هالمكان؟" };
