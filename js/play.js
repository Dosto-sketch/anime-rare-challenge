// The rules of every group game, with no page code. One table runs them all: on one phone that goes round,
// or on the host's browser in a room (see table.js). A game is a small state machine; view() says what one player sees.
import { GAMES, loadGame } from "./games.js";
import { findAnswer, pointsFor, prepGame, norm, lev } from "./match.js";
import { pctText } from "./rarity.js";
import { THEMES } from "./mafia-themes.js";
import { FACTS, DRAW } from "./content.js";

export const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const any = a => a[Math.floor(Math.random() * a.length)];
export const pts = n => !n ? "ولا نقطة" : n === 1 ? "نقطة" : n === 2 ? "نقطتين" : n <= 10 ? `${n} نقاط` : `${n} نقطة`;
const clean = s => s.replace(/\s*[(\[].*?[)\]]/g, "").split(" / ")[0].trim();
export const topic = q => q.replace(/^اذكر\s+/, "").replace(/\?|؟$/, "").replace(/ًا(?=\s|$)/g, "");
export const words = (Q, n) => [...new Set(Q.a.slice().sort((x, y) => y[2] - x[2]).slice(0, n).map(a => clean(a[0])))].filter(w => w && w.length <= 22);

// ---------- The table ----------
export const newTable = (ps, local) => ({ local, ps: ps.map(p => ({ on: true, score: 0, ...p })), kind: null, theme: null, g: null, until: 0 });
const P = (T, id) => T.ps.find(p => p.id === id);
const nm = (T, id) => P(T, id)?.name || "؟";
const live = T => T.g.ps.filter(id => P(T, id)?.on);
const boss = (T, id) => id == null || id === T.ps[0].id;
const sec = s => Date.now() + s * 1000;
// Enter a phase. wait: it moves on by itself once everyone who had to act did. The clock is only kept on one phone when it is part of the game.
function to(T, phase, secs = 0, { wait = false, clock = false } = {}) { const g = T.g; g.phase = phase; g.wait = wait; g.done = {}; T.until = secs && (!T.local || clock) ? sec(secs) : 0; }
const rule = T => RULES[T.kind];
export const need = T => T.g && T.g.phase !== "end" ? rule(T).need(T).filter(id => P(T, id)?.on) : [];
export const secret = T => !!rule(T).secret;
export async function begin(T, kind, theme) {
  const world = RULES[kind].world ? theme : null;
  if (GAMES[theme] && !world && kind !== "pic") { await loadGame(theme); prepGame(GAMES[theme]); }
  T.kind = kind; T.theme = theme; T.ink = [];
  T.g = { ps: T.ps.filter(p => p.on).map(p => p.id), raw: {}, done: {}, k: 0 };
  T.g.ps.forEach(id => { T.g.raw[id] = 0; });
  RULES[kind].init(T); settle(T);
}
function settle(T) { let n = 0; while (T.g && T.g.wait && T.g.phase !== "end" && !need(T).length && n++ < 40) rule(T).time(T); }
export function act(T, id, a, v) {
  if (!T.g || T.g.phase === "end" || (id != null && !T.g.ps.includes(id))) return false;
  const r = rule(T).act(T, id, a, v) !== false; settle(T); return r;
}
export function tick(T) {
  if (!T.g || T.g.phase === "end") return false;
  if (rule(T).beat?.(T)) return true;
  if (T.until && Date.now() >= T.until) { T.until = 0; rule(T).time(T); settle(T); return true; }
  return false;
}
export function gone(T) { if (T.g && T.g.phase !== "end") { if (live(T).length < Math.min(2, rule(T).min)) return finish(T, null); rule(T).left?.(T); settle(T); } }
// First, second and third take 3, 2 and 1 to the gathering's table.
function finish(T, doc, list) {
  const g = T.g, tops = [...new Set(Object.values(g.raw).filter(x => x > 0))].sort((a, b) => b - a);
  g.gain = {}; for (const id of g.ps) { const i = tops.indexOf(g.raw[id]); g.gain[id] = i >= 0 && i < 3 ? 3 - i : 0; const p = P(T, id); if (p) p.score += g.gain[id]; }
  g.end = { doc, list: list || rows(T) }; to(T, "end");
}
const rows = T => { const g = T.g, top = Math.max(...Object.values(g.raw)); return g.ps.slice().sort((a, b) => g.raw[b] - g.raw[a]).map(id => [nm(T, id), pts(g.raw[id]), g.raw[id] > 0 && g.raw[id] === top]); };
const winners = T => { const g = T.g, top = Math.max(...Object.values(g.raw)); return top > 0 ? g.ps.filter(id => g.raw[id] === top).map(id => nm(T, id)).join(" و") : "محد فاز"; };
const byPoints = T => finish(T, { win: true, big: winners(T), sub: `الأول بـ${pts(Math.max(...Object.values(T.g.raw)))}` });
export function view(T, id) {
  const g = T.g; if (!g) return null;
  const v = g.phase === "end" ? { ...g.end, end: true, title: "النتيجة", gain: g.gain[id] || 0 } : rule(T).view(T, id);
  if (T.until && !v.blind) v.left = Math.max(0, T.until - Date.now());
  if (v.next && !boss(T, id)) { v.next = null; v.note = v.note || "المضيف يكمّل"; }
  return v;
}
const waitFor = T => need(T).map(id => nm(T, id));
const names = (T, ids) => ids.map(id => [id, nm(T, id)]);
const word = v => String(v ?? "").trim().slice(0, 40);
// Whose go it is: on one phone the questions go round, in a room everyone answers together.
const asked = T => T.local ? [T.g.ps[T.g.k % T.g.ps.length]] : live(T);
const turnLine = (T, total) => `${T.local ? `الدور على ${nm(T, asked(T)[0])}. ` : ""}${T.g.k + 1} من ${total}`;

export const RULES = {
  // ---------- Rarity, together ----------
  rare: { min: 2, max: 12,
    init(T) { const g = T.g, qs = GAMES[T.theme].questions.filter(q => q.a.length >= 8); g.n = T.local ? Math.max(6, g.ps.length * 2) : 6; if (T.local) g.n -= g.n % g.ps.length; g.qs = mix(qs).slice(0, g.n); g.n = g.qs.length; this.ask(T); },
    ask(T) { T.g.ans = {}; T.g.miss = {}; to(T, "ask", 40, { wait: true, clock: true }); },
    need: T => T.g.phase === "ask" ? asked(T).filter(id => !T.g.done[id]) : [],
    act(T, id, a, v) { const g = T.g, Q = g.qs[g.k];
      if (a === "next" && g.phase === "show" && boss(T, id)) return this.time(T);
      if (T.local) id = asked(T)[0];
      if (g.phase !== "ask" || g.done[id] || !asked(T).includes(id)) return false;
      if (a === "skip") { g.done[id] = 1; return; }
      if (a !== "say" || !word(v)) return false;
      const i = findAnswer(Q, word(v));
      if (i < 0) { g.miss[id] = [...(g.miss[id] || []), word(v)]; if (g.miss[id].length >= 3) g.done[id] = 1; return; }
      const rates = Q.a.map(x => x[2]); g.ans[id] = i; g.done[id] = 1; g.raw[id] += pointsFor(rates[i], rates); },
    time(T) { const g = T.g; if (g.phase === "ask") return to(T, "show", 20); g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, Q = g.qs[g.k], rates = Q.a.map(x => x[2]);
      if (g.phase === "ask") { const me = asked(T).includes(id) && !g.done[id], m = g.miss[id] || [];
        return { lead: turnLine(T, g.n), h: Q.q, ask: true, inp: me ? { a: "say", ph: "اكتب أندر إجابة صحيحة" } : null, btns: me ? [["skip", "تخطى"]] : [], warn: m.length ? `«${m.at(-1)}» مو من الإجابات. باقي لك ${3 - m.length}` : "", wait: me ? null : waitFor(T) }; }
      return { lead: Q.q, h: "وش جاوبتوا؟", list: asked(T).map(p => [nm(T, p), g.ans[p] == null ? "ما جاب شي" : `${clean(Q.a[g.ans[p]][0])}، ${pctText(rates[g.ans[p]])}، +${pointsFor(rates[g.ans[p]], rates)}`, g.ans[p] != null]), clues: [`أندر إجابة كانت: ${clean(Q.a.reduce((x, y) => y[2] < x[2] ? y : x)[0])}`], next: g.k + 1 >= g.n ? "النتيجة" : "السؤال الجاي" }; } },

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
    need(T) { const g = T.g; return g.phase === "deal" ? g.ps.filter(id => !g.done[id]) : g.phase === "night" ? (g.line || g.ps).filter(id => g.alive[id] && !g.done[id]) : g.phase === "day" && !T.local ? this.in(T).filter(id => !g.done[id]) : []; },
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
      if (g.phase === "day") {
        if (a === "truth" && boss(T, id) && M.rule === "truth" && !g.used.truth) { g.truth = !g.truth; return; }
        if (a === "vote" && T.local) { g.votes = { all: v }; return this.time(T); }
        if (a === "vote" && g.alive[id] && (v === "-" || this.in(T).includes(v))) { g.votes[id] = v; g.done[id] = 1; return; }
        return false;
      }
      if (g.phase === "boom" && a === "pick" && (T.local || id === g.boom) && this.in(T, x => g.role[x] !== "bad").includes(v)) { this.kick(T, v); return this.tell(T, `${nm(T, v)} طلع مع الانفجار`, `كان ${M[g.role[v]]}.`); }
      if (a === "next" && boss(T, id) && ["dawn", "said"].includes(g.phase)) return this.time(T);
      return false; },
    tell(T, h, sub) { T.g.said = { h, sub }; to(T, "said", 15); },
    time(T) { const g = T.g, M = this.M(T);
      if (g.phase === "deal" || g.phase === "said") { if (this.won(T)) return this.over(T); g.night++; Object.assign(g, { kill: {}, save: null, titan: false, susp: {}, seen: {}, eyes: null, line: mix(this.in(T)) }); return to(T, "night", 60, { wait: true }); }
      if (g.phase === "night") return this.dawn(T);
      if (g.phase === "dawn") { if (this.won(T)) return this.over(T); Object.assign(g, { votes: {}, truth: false, chat: [] }); return to(T, "day", 150, { wait: !T.local, clock: false }); }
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
      if (g.titan) cl.push("صوت انفجار من ورا السور: الخاين تحوّل لعملاق.");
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
        return { lead: `${nm(T, id)}، أنت ${M[r]}`, h: { bad: "مين يطلع الليلة؟", doc: "مين تحمي الليلة؟", det: "مين تكشف الليلة؟", civ: "مين أكثر واحد تشك فيه؟" }[r], mates: [...told, eyes].filter(Boolean).join("، "), opts: { a: "pick", list: names(T, this.targets(T, id)), go: "تم", sw: r === "bad" && M.rule === "titan" && !g.used.titan ? "تحوّل لعملاق (مرة وحدة)" : "", alt: r === "bad" && M.rule === "eyes" && !g.used.eyes ? ["eyes", "صفقة العيون: اعرف دوره (مرة وحدة)"] : null } }; }
      if (g.phase === "dawn") return { tone: g.news.bad ? "bad" : "", lead: `صباح اليوم ${g.night}`, h: g.news.h, text: g.news.sub, clues: g.news.clues, mates: cap, next: this.won(T) ? "شوفوا النهاية" : "ابدأوا النقاش" };
      if (g.phase === "said") return { h: g.said.h, text: g.said.sub, next: this.won(T) ? "شوفوا النهاية" : "الليلة الجاية" };
      if (g.phase === "boom") { const me = T.local || id === g.boom; return { h: `${nm(T, g.boom)} كان الكريبر، وبينفجر`, text: "يختار الحين واحد يطلع معه.", opts: me ? { a: "pick", list: names(T, this.in(T, x => g.role[x] !== "bad")), go: "انفجار" } : null, wait: me ? null : [nm(T, g.boom)] }; }
      const can = T.local || (g.alive[id] && !g.done[id]), tr = M.rule === "truth" && !g.used.truth && boss(T, id);
      return { h: "تناقشوا وصوّتوا", text: T.local ? "كل واحد يدافع عن نفسه، وبعدها ارفعوا أيديكم وسجلوا الاسم هنا." : g.alive[id] ? "دافعوا عن نفسكم هنا أو بالمكالمة، وكل واحد يصوّت." : "أنت طلعت. تقرأ بس ما تكتب.", mates: [cap, g.truth ? `${M.ruleName} شغّال: اللي عليه أكثر أصوات ينكشف وما يطلع.` : ""].filter(Boolean).join("، "),
        opts: can ? { a: "vote", list: names(T, this.in(T)), go: T.local ? (g.truth ? "اكشفوه" : "يطلع") : "صوّت", alt: ["vote", T.local ? "ما اتفقنا، نكمل" : "ما أصوّت", "-"] } : null, btns: tr ? [["truth", g.truth ? `الغِ ${M.ruleName}` : `استخدموا ${M.ruleName}`]] : [], wait: can ? null : waitFor(T), chat: T.local ? null : g.chat, talk: !T.local && !!g.alive[id], sum: T.local ? 120 : 0 }; } },

  // ---------- The outsider ----------
  out: { min: 3, max: 12, secret: true,
    init(T) { T.g.n = 3; T.g.used = []; this.deal(T); },
    deal(T) { const g = T.g, qs = GAMES[T.theme].questions.filter(q => words(q, 14).length >= 6 && !g.used.includes(q.q)), Q = any(qs); g.used.push(Q.q);
      g.list = mix(words(Q, 14)).slice(0, 6); g.word = any(g.list); g.about = topic(Q.q); g.out = any(live(T)); g.hints = []; g.votes = {}; g.turn = 0; g.ring = mix(live(T)); to(T, "give", 30, { wait: true }); },
    need: T => { const g = T.g; return g.phase === "give" ? g.ps.filter(id => !g.done[id]) : g.phase === "hint" || (g.phase === "vote" && !T.local) ? live(T).filter(id => !g.done[id]) : g.phase === "last" && !T.local ? [g.out].filter(id => !g.done[id]) : []; },
    act(T, id, a, v) { const g = T.g;
      if (g.phase === "give" && a === "ok") { g.done[id] = 1; return; }
      if (g.phase === "hint" && a === "say" && word(v) && !g.done[id]) { if (id !== g.out && norm(word(v)).includes(norm(g.word))) { g.bad = { ...g.bad, [id]: 1 }; return; } g.hints.push([nm(T, id), word(v)]); g.done[id] = 1; return; }
      if (g.phase === "ring" && T.local) { if (a === "next") return this.time(T); if (a === "now") return to(T, "vote"); }
      if (g.phase === "vote" && a === "vote" && g.ps.includes(v)) { if (T.local) { g.votes = { all: v }; return this.time(T); } if (g.done[id] || v === id) return false; g.votes[id] = v; g.done[id] = 1; return; }
      if (g.phase === "last" && a === "pick" && (T.local || id === g.out)) { g.guess = v; g.done[g.out] = 1; return this.close(T, true); }
      if (g.phase === "res" && a === "next" && boss(T, id)) return this.time(T);
      return false; },
    close(T, hit) { const g = T.g; g.hit = hit; const ok = g.guess === g.word; if (!hit) g.raw[g.out] += 2; else { if (ok) g.raw[g.out] += 1; g.ps.forEach(id => { if (id !== g.out) g.raw[id] += 1; }); } to(T, "res", 15); },
    time(T) { const g = T.g;
      if (g.phase === "give") return T.local ? to(T, "ring") : (g.lap = 1, to(T, "hint", 45, { wait: true }));
      if (g.phase === "hint") { if (g.lap < 2) { g.lap++; g.bad = null; return to(T, "hint", 45, { wait: true }); } return to(T, "vote", 60, { wait: true }); }
      if (g.phase === "ring") { g.turn++; if (g.turn >= g.ring.length) to(T, "vote"); return; }
      if (g.phase === "vote") { const n = {}; Object.values(g.votes).forEach(v => { n[v] = (n[v] || 0) + 1; }); const s = Object.entries(n).sort((a, b) => b[1] - a[1]); g.guess = null; const hit = s.length && s[0][0] === g.out && s[0][1] > (s[1]?.[1] || 0); return hit ? to(T, "last", 25, { wait: !T.local }) : this.close(T, false); }
      if (g.phase === "last") return this.close(T, true);
      g.k++; g.k >= g.n ? byPoints(T) : this.deal(T); },
    left(T) { if (!P(T, T.g.out)?.on && T.g.phase !== "res") this.deal(T); },
    view(T, id) { const g = T.g, me = id === g.out, lap = `الجولة ${g.k + 1} من ${g.n}. السالفة: ${g.about}`;
      if (g.phase === "give" && id != null) return { center: true, tone: me ? "bad" : "", lead: lap, h: me ? "أنت الدخيل" : g.word, text: me ? "ما تعرف الكلمة. جارهم، وحاول تصيدها من كلامهم." : "كلهم يعرفونها إلا واحد. لا تفضحها قدامه.", btns: g.done[id] ? [] : [["ok", "خبّه", 1]], wait: g.done[id] ? waitFor(T) : null };
      if (g.phase === "ring") { const a = g.ring[g.turn], b = g.ring[(g.turn + 1) % g.ring.length]; return { lead: `سؤال ${g.turn + 1} من ${g.ring.length}. السالفة: ${g.about}`, h: `${nm(T, a)} يسأل ${nm(T, b)}`, text: "سؤال واحد عن الكلمة، بدون ما تنقال.", btns: [["now", "نصوّت الحين"]], next: g.turn + 1 === g.ring.length ? "التصويت" : "اللي بعده" }; }
      const top = !T.local && id != null ? (me ? "أنت الدخيل، الكلمة: ؟" : `الكلمة: ${g.word}`) : "";
      if (g.phase === "hint") return { lead: lap, h: `لمّح عن الكلمة، ${g.lap === 1 ? "أول" : "ثاني"} تلميح`, mates: top, warn: g.bad?.[id] ? "لا تكتب الكلمة نفسها" : "", say: g.hints, inp: g.done[id] ? null : { a: "say", ph: "كلمة أو كلمتين، لا تفضحها" }, wait: g.done[id] ? waitFor(T) : null };
      if (g.phase === "vote") return { lead: lap, h: "مين الدخيل؟", mates: top, text: T.local ? "صوّتوا مع بعض وسجلوا اسم واحد." : "", say: g.hints, opts: T.local || !g.done[id] ? { a: "vote", list: names(T, T.local ? g.ps : live(T).filter(x => x !== id)), go: T.local ? "اكشفوه" : "صوّت" } : null, wait: g.done[id] ? waitFor(T) : null };
      if (g.phase === "last") return { h: `صدتوه! ${nm(T, g.out)} هو الدخيل`, text: `${nm(T, g.out)}، عندك فرصة أخيرة: وش الكلمة؟`, opts: T.local || me ? { a: "pick", list: g.list.map(w => [w, w]) } : null, wait: T.local || me ? null : [nm(T, g.out)] };
      return { doc: { win: true, big: g.word, sub: !g.hit ? `${nm(T, g.out)} هو الدخيل، وعدّاها عليكم` : g.guess === g.word ? `انكشف ${nm(T, g.out)}، بس عرف الكلمة` : `انكشف ${nm(T, g.out)} وما عرف الكلمة` }, list: rows(T), next: g.k + 1 >= g.n ? "النتيجة" : "كلمة ثانية" }; } },

  // ---------- Who am I: ten words or sixty seconds, whichever comes first ----------
  who: { min: 2, max: 10, secret: true, WORDS: 10, SKIPS: 3,
    init(T) { const g = T.g, seen = new Set(), deck = []; for (const q of mix(GAMES[T.theme].questions)) for (const w of words(q, 8)) if (!seen.has(w)) { seen.add(w); deck.push([w, topic(q.q)]); } g.deck = mix(deck); g.d = 0; to(T, "ready", 30, { wait: true }); },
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
    init(T) { const g = T.g; g.n = T.local ? g.ps.length * 3 : 8; g.seen = []; this.ask(T); },
    ask(T) { const g = T.g, qs = GAMES[T.theme].questions.filter(q => q.a.length >= 6 && !g.seen.includes(q.q)); g.Q = any(qs.length ? qs : GAMES[T.theme].questions.filter(q => q.a.length >= 6)); g.seen.push(g.Q.q); g.pair = pair(g.Q, 1.5); g.ans = {}; to(T, "ask", 20, { wait: true }); },
    need: T => T.g.phase === "ask" ? asked(T).filter(id => !T.g.done[id]) : [],
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "show" && boss(T, id)) return this.time(T); if (T.local) id = asked(T)[0]; if (a !== "side" || g.phase !== "ask" || g.done[id] || !g.pair[v]) return false; g.ans[id] = +v; g.done[id] = 1; if (g.pair[v][2] >= g.pair[1 - v][2]) g.raw[id]++; },
    time(T) { const g = T.g; if (g.phase === "ask") return to(T, "show", 10); g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, me = T.local ? asked(T)[0] : id, on = g.phase === "show"; return { lead: turnLine(T, g.n), h: topic(g.Q.q), text: "أي وحدة يقولها ناس أكثر؟", duel: { a: g.pair.map(x => x[0]), pct: on ? g.pair.map(x => x[2]) : null, mine: g.ans[me] ?? -1, can: !on && !g.done[me] && asked(T).includes(me), by: on && !T.local ? [0, 1].map(s => live(T).filter(p => g.ans[p] === s).map(p => nm(T, p)).join("، ")) : null }, wait: !on && g.done[me] ? waitFor(T) : null, next: on ? (g.k + 1 >= g.n ? "النتيجة" : "اللي بعده") : null }; } },

  // ---------- Up close ----------
  pic: { min: 2, max: 12, STEP: 5,
    init(T) { const g = T.g, all = PICS.filter(p => p.cat === T.theme); g.n = Math.min(all.length, T.local ? Math.min(g.ps.length * 2, 12) : 7); if (T.local && g.n > g.ps.length) g.n -= g.n % g.ps.length; g.all = all; g.order = mix(all).slice(0, g.n); this.ask(T); },
    ask(T) { const g = T.g, p = g.order[g.k]; g.opts = mix([p.name, ...mix([...new Set(g.all.map(x => x.name).filter(n => n !== p.name))]).slice(0, 3)]); g.step = 0; g.t0 = Date.now(); g.ans = {}; to(T, "ask", this.STEP * 5 + 5, { wait: true, clock: true }); },
    need: T => T.g.phase === "ask" ? asked(T).filter(id => !T.g.done[id]) : [],
    beat(T) { const g = T.g, s = Math.min(4, Math.floor((Date.now() - g.t0) / 1000 / this.STEP)); if (g.phase !== "ask" || s === g.step) return false; g.step = s; return true; },
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "show" && boss(T, id)) return this.time(T); if (T.local) id = asked(T)[0]; if (a !== "pick" || g.phase !== "ask" || g.done[id]) return false; const ok = v === g.order[g.k].name, p = [100, 80, 60, 40, 20][g.step]; g.ans[id] = ok ? p : 0; g.done[id] = 1; if (ok) g.raw[id] += p; },
    time(T) { const g = T.g; if (g.phase === "ask") return to(T, "show", 10); g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, me = T.local ? asked(T)[0] : id, on = g.phase === "show", p = g.order[g.k]; return { lead: turnLine(T, g.n), h: on ? p.name : PIC_ASK[T.theme], pic: { f: p.f, at: p.at || 50, step: on ? 4 : g.step, worth: on ? null : [100, 80, 60, 40, 20][g.step] }, opts: !on && !g.done[me] && asked(T).includes(me) ? { a: "pick", list: g.opts.map(o => [o, o]) } : null, list: on ? asked(T).map(x => [nm(T, x), g.ans[x] ? `+${g.ans[x]}` : "راحت عليه", !!g.ans[x]]) : null, wait: !on && g.done[me] ? waitFor(T) : null, next: on ? (g.k + 1 >= g.n ? "النتيجة" : "الصورة الجاية") : null }; } },

  // ---------- The bomb ----------
  bomb: { min: 2, max: 12,
    init(T) { const g = T.g; g.lives = {}; g.max = g.ps.length > 5 ? 2 : 3; g.ps.forEach(id => { g.lives[id] = g.max; }); g.order = mix(g.ps); g.at = 0; g.seen = []; this.light(T); },
    alive: T => T.g.order.filter(id => T.g.lives[id] > 0 && P(T, id)?.on),
    light(T) { const g = T.g, big = GAMES[T.theme].questions.filter(q => q.a.length >= 12), all = big.length > 3 ? big : GAMES[T.theme].questions.filter(q => q.a.length >= 8), fresh = all.filter(q => !g.seen.includes(q.q)); g.Q = any(fresh.length ? fresh : all); g.seen.push(g.Q.q); g.said = []; g.warn = ""; to(T, "burn", 16 + Math.random() * 24, { clock: true }); },
    turn(T) { const g = T.g; for (let i = 0; i < g.order.length; i++) { const id = g.order[(g.at + i) % g.order.length]; if (g.lives[id] > 0 && P(T, id)?.on) { g.at = (g.at + i) % g.order.length; return id; } } return null; },
    need(T) { return T.g.phase === "burn" ? [this.turn(T)].filter(Boolean) : []; },
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "boom" && boss(T, id)) return this.time(T); const me = this.turn(T); if (T.local) id = me; if (g.phase !== "burn" || id !== me || a !== "say" || !word(v)) return false;
      const i = findAnswer(g.Q, word(v)); if (i < 0) { g.warn = `«${word(v)}» مو من الإجابات`; return; } if (g.said.some(s => s[0] === i)) { g.warn = `${clean(g.Q.a[i][0])} انقالت قبلك`; return; }
      g.said.push([i, me]); g.warn = ""; g.at++; if (g.said.length >= g.Q.a.length) { const left = T.until; this.light(T); T.until = left; } },
    time(T) { const g = T.g; if (g.phase === "burn") { const id = this.turn(T); if (!id) return byPoints(T); g.hit = id; g.lives[id]--; g.at++; g.rest = mix(g.Q.a.map((x, i) => [clean(x[0]), i]).filter(x => !g.said.some(s => s[0] === x[1]))).slice(0, 4).map(x => x[0]); g.fell = g.fell || []; if (!g.lives[id]) g.fell.push(id); return to(T, "boom", 9); }
      const l = this.alive(T); if (l.length < 2) { const order = [...(g.fell || []), ...l]; g.ps.forEach(id => { g.raw[id] = Math.max(0, order.indexOf(id) + 1 - (order.length - 3)); }); return finish(T, { win: true, big: l.length ? nm(T, l[0]) : "محد نجا", sub: "آخر واحد واقف" }, order.reverse().map((id, i) => [nm(T, id), i ? `طلع رقم ${order.length - i}` : "الناجي", !i])); }
      this.light(T); },
    left(T) { if (this.alive(T).length < 2) { T.g.phase = "boom"; this.time(T); } },
    view(T, id) { const g = T.g, hearts = g.order.map(x => [nm(T, x), g.lives[x], g.max, g.phase === "burn" && x === this.turn(T)]);
      if (g.phase === "boom") return { boom: true, tone: "bad", h: `انفجرت على ${nm(T, g.hit)}`, text: g.lives[g.hit] ? "" : "راح آخر قلب.", clues: g.rest.length ? [`كان باقي: ${g.rest.join("، ")}`] : [], hearts, next: this.alive(T).length < 2 ? "النتيجة" : "قنبلة جديدة" };
      const me = this.turn(T), mine = T.local || id === me; return { blind: true, fuse: true, lead: g.Q.q, h: T.local || id !== me ? `القنبلة عند ${nm(T, me)}` : "القنبلة عندك!", warn: mine ? g.warn : "", inp: mine ? { a: "say", ph: "إجابة ما انقالت" } : null, chips: g.said.map(s => clean(g.Q.a[s[0]][0])).slice(-12), hearts }; } },

  // ---------- The auction ----------
  bid: { min: 2, max: 10,
    init(T) { const g = T.g; g.n = Math.max(4, g.ps.length); g.seen = []; g.first = 0; this.open(T); },
    open(T) { const g = T.g, qs = GAMES[T.theme].questions.filter(q => q.a.length >= 8 && !g.seen.includes(q.q)); g.Q = any(qs.length ? qs : GAMES[T.theme].questions.filter(q => q.a.length >= 8)); g.seen.push(g.Q.q); g.price = 0; g.lead = null; g.at = g.first++ % g.ps.length; g.said = []; g.warn = ""; this.turn(T); to(T, "bid", 25, { wait: true }); },
    turn(T) { const g = T.g; for (let i = 0; i < g.ps.length; i++) { const id = g.ps[(g.at + i) % g.ps.length]; if (P(T, id)?.on) { g.at = (g.at + i) % g.ps.length; return id; } } return g.ps[0]; },
    need(T) { const g = T.g; return g.phase === "bid" ? [this.turn(T)] : g.phase === "list" ? [g.lead] : []; },
    act(T, id, a, v) { const g = T.g; if (a === "next" && g.phase === "res" && boss(T, id)) return this.time(T); const me = need(T)[0]; if (T.local) id = me; if (id !== me) return false;
      if (g.phase === "bid") { if (a === "show" && g.price) { g.by = id; return to(T, "list", 60, { wait: true, clock: true }); } const n = +v; if (a !== "bid" || !Number.isInteger(n) || n <= g.price || n > Math.min(g.price + 3, g.Q.a.length)) return false; g.price = n; g.lead = id; g.at++; if (n >= g.Q.a.length || n >= 20) { g.by = this.turn(T); return to(T, "list", 60, { wait: true, clock: true }); } return to(T, "bid", 25, { wait: true }); }
      if (g.phase === "list") { if (a === "quit") return this.time(T); if (a !== "say" || !word(v)) return false; const i = findAnswer(g.Q, word(v)); if (i < 0) { g.warn = `«${word(v)}» مو من الإجابات`; return; } if (g.said.includes(i)) { g.warn = "قلتها قبل"; return; } g.said.push(i); g.warn = ""; if (g.said.length >= g.price) this.time(T); return; }
      return false; },
    time(T) { const g = T.g;
      if (g.phase === "bid") { if (!g.price) { g.price = 1; g.lead = this.turn(T); g.at++; return to(T, "bid", 25, { wait: true }); } g.by = this.turn(T); return to(T, "list", 60, { wait: true, clock: true }); }
      if (g.phase === "list") { g.ok = g.said.length >= g.price; g.raw[g.ok ? g.lead : g.by] += g.price; return to(T, "res", 15); }
      g.k++; g.k >= g.n ? byPoints(T) : this.open(T); },
    view(T, id) { const g = T.g, lap = `المزاد ${g.k + 1} من ${g.n}`, who = need(T)[0], mine = T.local || id === who;
      if (g.phase === "bid") { const max = Math.min(g.price + 3, g.Q.a.length), list = []; for (let n = g.price + 1; n <= max; n++) list.push([n, `أقدر أعد ${n}`]); return { lead: lap, h: g.Q.q, ask: true, price: g.price ? [g.price, nm(T, g.lead)] : null, text: T.local ? `الدور على ${nm(T, who)}` : mine ? "دورك: زايد عليه أو خلّه يثبت" : "", opts: mine ? { a: "bid", list } : null, btns: mine && g.price ? [["show", `ورّنا يا ${nm(T, g.lead)}`, 1]] : [], wait: mine ? null : [nm(T, who)] }; }
      if (g.phase === "list") return { lead: g.Q.q, h: `${nm(T, g.lead)} يعد ${g.price}`, price: [`${g.said.length} / ${g.price}`, `${nm(T, g.by)} قال ورّنا`], warn: mine ? g.warn : "", inp: mine ? { a: "say", ph: "إجابة ورا إجابة" } : null, chips: g.said.map(i => clean(g.Q.a[i][0])), btns: mine ? [["quit", "استسلم"]] : [] };
      return { tone: g.ok ? "" : "bad", lead: g.Q.q, h: g.ok ? `${nm(T, g.lead)} قدها!` : `${nm(T, g.lead)} ما قدر`, text: `+${g.price} لـ${nm(T, g.ok ? g.lead : g.by)}`, chips: g.said.map(i => clean(g.Q.a[i][0])), clues: [`باقي إجابات زي: ${mix(g.Q.a.filter((_, i) => !g.said.includes(i))).slice(0, 4).map(x => clean(x[0])).join("، ")}`], list: rows(T), next: g.k + 1 >= g.n ? "النتيجة" : "مزاد جديد" }; } },

  // ---------- The lie ----------
  fib: { min: 2, max: 10, secret: true,
    init(T) { const g = T.g; g.qs = mix(FACTS[T.theme]).slice(0, 5); g.n = g.qs.length; this.ask(T); },
    ask(T) { Object.assign(T.g, { lies: {}, picks: {}, warn: {} }); to(T, "write", 75, { wait: true }); },
    need: T => ["write", "pick"].includes(T.g.phase) ? live(T).filter(id => !T.g.done[id]) : [],
    act(T, id, a, v) { const g = T.g, F = g.qs[g.k];
      if (g.phase === "write" && a === "say" && word(v) && !g.done[id]) { const x = norm(word(v)); if ([F[1], ...F[2]].some(t => norm(t) === x)) { g.warn[id] = "هذي الحقيقة! اكتب كذبة بدالها"; return; } if (Object.values(g.lies).some(l => norm(l) === x)) { g.warn[id] = "غيرك كتبها، جرّب ثانية"; return; } g.lies[id] = word(v); g.done[id] = 1; return; }
      if (g.phase === "pick" && a === "pick" && !g.done[id]) { const i = +v; if (!g.opts[i] || g.opts[i].by === id) return false; g.picks[id] = i; g.done[id] = 1; return; }
      if (g.phase === "res" && a === "next" && boss(T, id)) return this.time(T);
      return false; },
    time(T) { const g = T.g, F = g.qs[g.k];
      if (g.phase === "write") { const o = [{ t: F[1], by: "truth" }, ...Object.entries(g.lies).map(([by, t]) => ({ t, by }))]; for (const d of F[3]) if (o.length < 4 && !o.some(x => norm(x.t) === norm(d))) o.push({ t: d, by: "house" }); g.opts = mix(o); return to(T, "pick", 40, { wait: true }); }
      if (g.phase === "pick") { for (const [id, i] of Object.entries(g.picks)) { const by = g.opts[i].by; if (by === "truth") g.raw[id] += 2; else if (by !== "house") g.raw[by]++; } return to(T, "res", 20); }
      g.k++; g.k >= g.n ? byPoints(T) : this.ask(T); },
    view(T, id) { const g = T.g, F = g.qs[g.k], q = F[0].replace("___", "ـــــــ"), lap = `الحقيقة ${g.k + 1} من ${g.n}`;
      if (g.phase === "write") return { lead: lap, h: q, ask: true, text: "اكتب كذبة تنبلع، وخلهم يصدقونها.", warn: g.warn[id] || "", inp: g.done[id] ? null : { a: "say", ph: "كذبتك" }, wait: g.done[id] ? waitFor(T) : null };
      if (g.phase === "pick") return { lead: `${lap}. وحدة منها صدق`, h: q, ask: true, opts: g.done[id] ? null : { a: "pick", list: g.opts.map((o, i) => [i, o.t]).filter(([i]) => g.opts[i].by !== id), go: "هذي الصدق" }, wait: g.done[id] ? waitFor(T) : null };
      return { lead: q, h: F[1], text: "هذي هي الحقيقة.", list: g.opts.filter(o => o.by !== "truth").map(o => [o.t, `${o.by === "house" ? "من عندنا" : `كذبة ${nm(T, o.by)}`}${(n => n ? `، صدّقها ${n}` : "")(Object.entries(g.picks).filter(([, i]) => g.opts[i] === o).map(([p]) => nm(T, p)).join(" و"))}`, false]), clues: [(n => n ? `عرفها: ${n}` : "محد عرف الحقيقة")(Object.entries(g.picks).filter(([, i]) => g.opts[i].by === "truth").map(([p]) => nm(T, p)).join("، "))], next: g.k + 1 >= g.n ? "النتيجة" : "اللي بعدها" }; } },

  // ---------- Draw it ----------
  draw: { min: 2, max: 10, secret: true,
    init(T) { const g = T.g; g.n = g.ps.length * (g.ps.length < 5 ? 2 : 1); g.deck = mix(DRAW[T.theme]); g.d = 0; this.next(T); },
    who: T => T.g.ps[T.g.k % T.g.ps.length],
    next(T) { const g = T.g; if (!P(T, this.who(T))?.on) { g.k++; if (g.k >= g.n) return byPoints(T); return this.next(T); } g.three = [0, 1, 2].map(() => g.deck[g.d++ % g.deck.length]); g.word = null; g.got = []; g.tries = []; T.ink = []; to(T, "choose", 20, { wait: true }); },
    need(T) { return T.g.phase === "choose" || (T.local && T.g.phase === "draw") ? [this.who(T)] : []; },
    act(T, id, a, v) { const g = T.g, me = this.who(T);
      if (g.phase === "choose" && id === me && a === "pick" && g.three.includes(v)) { g.word = v; return to(T, "draw", 80, { clock: true }); }
      if (g.phase === "draw" && T.local && a === "who") { if (g.ps.includes(v) && v !== me) { g.got = [v]; g.raw[v] += 3; g.raw[me] += 2; } return to(T, "res"); }
      if (g.phase === "draw" && id !== me && a === "say" && word(v) && !g.got.includes(id)) { const x = norm(word(v)).replace(/^ال(?=..)/, ""), w = norm(g.word).replace(/^ال(?=..)/, "");
        if (x === w || (w.length > 4 && lev(x, w, 1) <= 1)) { g.got.push(id); g.raw[id] += [3, 2][g.got.length - 1] || 1; g.raw[me]++; if (g.got.length >= live(T).filter(p => p !== me).length) this.time(T); } else g.tries = [...g.tries, [nm(T, id), word(v)]].slice(-8); return; }
      if (g.phase === "res" && a === "next" && boss(T, id)) return this.time(T);
      return false; },
    time(T) { const g = T.g; if (g.phase === "choose") { g.word = g.three[0]; return to(T, "draw", 80, { clock: true }); } if (g.phase === "draw") return to(T, "res", 9); g.k++; g.k >= g.n ? byPoints(T) : this.next(T); },
    left(T) { if (["choose", "draw"].includes(T.g.phase) && !P(T, this.who(T))?.on) this.time(T); },
    view(T, id) { const g = T.g, me = this.who(T), mine = id === me, name = nm(T, me), lap = `الرسمة ${g.k + 1} من ${g.n}`, blanks = g.word?.replace(/\S/g, "_ ").trim();
      if (g.phase === "choose") return mine ? { lead: lap, h: "وش بترسم؟", opts: { a: "pick", list: g.three.map(w => [w, w]) } } : { center: true, lead: lap, h: `${name} يختار كلمة`, wait: [name] };
      if (g.phase === "draw") { if (mine) return { slim: true, lead: T.local ? `${name} يرسم. وش هالرسمة؟` : `ارسم: ${g.word}`, peek: T.local ? g.word : null, pad: "draw", opts: T.local ? { a: "who", list: [...names(T, g.ps.filter(x => x !== me)), ["-", "محد عرفها"]], title: "مين عرفها أول؟" } : null, say: g.tries, clues: g.got.length ? [`عرفوها: ${g.got.map(x => nm(T, x)).join("، ")}`] : [] };
        const ok = g.got.includes(id); return { slim: true, lead: ok ? `عرفتها: ${g.word}` : `${name} يرسم، ${g.word.replace(/\s/g, "").length} حروف`, pad: "see", inp: ok ? null : { a: "say", ph: "وش هالرسمة؟" }, say: g.tries, clues: g.got.length ? [`عرفوها: ${g.got.map(x => nm(T, x)).join("، ")}`] : [] }; }
      return { lead: name, h: g.word, text: g.got.length ? `عرفها ${g.got.map(x => nm(T, x)).join(" و")}` : "محد عرفها!", pad: "see", list: rows(T), next: g.k + 1 >= g.n ? "النتيجة" : "الرسمة الجاية" }; } },
};
export const badCount = n => n >= 10 ? 3 : n >= 7 ? 2 : 1;
const ROLE_DO = { bad: "اختر كل ليلة واحد يطلع، ولا تخليهم يشكون فيك.", doc: "احمِ كل ليلة لاعب واحد. تقدر تحمي نفسك، بس مو نفس الشخص ليلتين ورا بعض.", det: "اكشف كل ليلة لاعب واحد: معكم ولا عليكم؟", civ: "ما عندك قدرة، بس عندك صوت. راقب وناقش." };
// Two answers whose shares are apart enough to be fair, closer as gap falls.
export function pair(Q, gap) {
  const all = Q.a.filter(a => a[2] >= 1);
  for (let t = 0; t < 80; t++) { const [a, b] = mix(all); if (!a || !b) break; const r = Math.max(a[2], b[2]) / Math.min(a[2], b[2]); if (r >= gap && r < gap * 4) return [a, b]; }
  return mix([Q.a.reduce((x, y) => y[2] > x[2] ? y : x), Q.a.reduce((x, y) => y[2] < x[2] ? y : x)]);
}
export let PICS = [];
export const setPics = l => { PICS = l; };
export const PIC_ASK = { anime: "وش هالأنمي؟", series: "وش هالمسلسل؟", movies: "وش هالفيلم؟", games: "وش هاللعبة؟", nature: "وش هالحيوان؟", places: "وين هالمكان؟" };
