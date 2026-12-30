// تحدي اليوم: five rarity questions, the same five for everybody, one go a day. Nothing is on a server: the day picks them.
// The day is Riyadh's, so it turns over at the same moment for all.
import { GAMES, loadGame } from "./games.js";
import { WORLDS, loadFaces } from "./worlds.js";
import { ICONS, esc, tierOf } from "./ui.js";
import { sfx } from "./sound.js";
import { isEn, tr } from "./lang.js";
import { findAnswer, pointsFor, prepGame, severalNames, inAsk } from "./match.js";
import { pctText } from "./rarity.js";
import { pickRound, seeded, shuffled } from "./pick.js";
import { countAnswer, countPlay } from "./stats.js";
import { report } from "./report.js";
import { logAnswer, noteHTML } from "./log.js";
import { profile } from "./profile.js";

const KEY = "oddo-today", RIYADH = 3 * 3600e3, DAY = 864e5, TRIES = 3;
export const N = 5;
// Sections everybody can answer from; a work is only for those who watched it.
export const POOL = ["food", "animals", "geo", "brands", "daily", "old", "tech", "web", "cars", "travel", "ksa", "science", "survive", "crime"];
export const dayOf = (t = Date.now()) => Math.floor((t + RIYADH) / DAY);
const dateOf = d => new Date(d * DAY).toLocaleDateString(isEn() ? "en-GB" : "ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", timeZone: "UTC" });
// [theme, question index] × 5. The pool is dealt out over two days, so a pair of days shares no section.
export function todays(day, banks) {
  const turn = Math.floor(day / 2), l = shuffled(POOL, seeded("oddo-pool-" + turn)), half = day % 2 ? l.slice(N, N * 2) : l.slice(0, N);
  return half.map(id => [id, pickRound(banks[id], 1, { min: 12, rnd: seeded(`oddo-${day}-${id}`), ok: q => !q.d }).order[0]]);
}

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
// What the front says about it. The streak is alive while yesterday or today was finished.
export function dailyState(now = dayOf()) {
  const s = load(), today = s.day === now ? s.got || [] : [];
  return { done: today.length >= N, started: today.length > 0, score: today.reduce((n, x) => n + x[1], 0), streak: s.last >= now - 1 ? s.streak || 0 : 0, best: s.best || 0 };
}
export function keepAnswer(day, item) {
  const s = load(); if (s.day !== day) { s.day = day; s.got = []; } if (s.got.length >= N) return s; s.got.push(item);
  if (s.got.length === N) { s.streak = s.last === day - 1 ? (s.streak || 0) + 1 : 1; s.last = day; s.best = Math.max(s.best || 0, s.got.reduce((n, x) => n + x[1], 0)); }
  save(s); return s;
}
const days = n => n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوم`;
const SQUARE = p => p >= 82 ? "🟪" : p >= 64 ? "🟦" : p >= 40 ? "🟩" : p > 0 ? "🟨" : "⬛";
export const shareText = (day, got, streak, url) => `تحدي أودو، ${dateOf(day)}\n${got.map(x => SQUARE(x[1])).join("")}  ${got.reduce((n, x) => n + x[1], 0)} من ${N * 100}${streak > 1 ? `\nسلسلتي ${days(streak)}` : ""}\n${url}#today`;

let C = null, live = false, clock = 0;
export const dailyLive = () => live;
export const stopDaily = () => { live = false; clearInterval(clock); };
const $ = s => C.app.querySelector(s);
const attr = id => `data-world="${id}"${WORLDS[id].dark ? " data-dark" : ""}`;
const squares = got => `<ol class="sq" aria-label="نتيجتك في كل سؤال">${Array.from({ length: N }, (_, i) => got[i] ? `<li data-tier="${got[i][1] ? got[i][2] : "none"}" aria-label="${got[i][1]} نقطة"><b>${got[i][1]}</b></li>` : `<li aria-label="باقي"></li>`).join("")}</ol>`;

export async function dailyScreen(ctx) {
  C = ctx; stopDaily(); C.setScreen("party"); const day = dayOf(), st = load();
  if (st.day === day && st.got?.length >= N) return end(day, st.got);
  await Promise.all(POOL.map(loadGame));
  const banks = Object.fromEntries(POOL.map(id => [id, GAMES[id].questions])), list = todays(day, banks);
  [...new Set(list.map(x => x[0]))].forEach(id => prepGame(GAMES[id]));
  live = true; if (!(st.day === day && st.got?.length)) countPlay("today");
  ask(day, list, st.day === day ? st.got.slice() : []);
}
function world(id) { C.applyTheme(id); loadFaces(WORLDS[id]); C.hud.innerHTML = ""; C.setScreen("party"); C.toTop(); }

function ask(day, list, got) {
  const k = got.length, [id, i] = list[k], Q = GAMES[id].questions[i], rates = Q.a.map(a => a[2]), tried = []; let x = 0, claimed = false; world(id);
  C.app.innerHTML = `<section class="sheet home party pop"><div class="paper" ${attr(id)}>
    <div class="talk"><p class="lead">تحدي اليوم، ${dateOf(day)}</p>${squares(got)}</div><h1 class="ask">${esc(Q.q)}</h1><p class="lead">جاوب صح، بس بشي ما يخطر على بال الكل.</p>
    <p class="warn" id="msg" aria-live="polite"></p>
    <form class="sayrow" id="f"><input type="text" id="say" maxlength="40" placeholder="إجابتك" aria-label="إجابتك" autocomplete="off" enterkeyhint="send"><button class="btn lg" type="submit" aria-label="أرسل">${ICONS.send}</button></form>${got.length ? "" : noteHTML()}
    <div class="actions"><button class="link-btn" id="claim" type="button" hidden>متأكد إنها صح؟ بلّغنا وخذ محاولتك</button><button class="link-btn" id="skip" type="button">تخطى</button></div></div></section>`;
  const inp = $("#say"), msg = $("#msg"), claim = $("#claim"); inp.focus({ preventScroll: true });
  const done = j => { const p = j < 0 ? 0 : pointsFor(rates[j], rates), item = [id, p, j < 0 ? "" : tierOf(rates[j], rates).id]; countAnswer(id, Q.q, j < 0 ? "" : Q.a[j][1]); logAnswer({ who: profile().name, game: "today", theme: id, q: Q.q, a: j < 0 ? tried.at(-1) : Q.a[j][0], ok: j >= 0, pts: p }); got.push(item); keepAnswer(day, item); shown(day, list, got, Q, id, j, p); };
  const left = () => TRIES - x === 1 ? "محاولة وحدة" : `${TRIES - x === 2 ? "محاولتين" : `${TRIES - x} محاولات`}`;
  inp.oninput = () => { msg.textContent = ""; };
  $("#skip").onclick = () => done(-1);
  claim.onclick = () => { claimed = true; claim.hidden = true; x--; report(id, Q.q, [tried.at(-1)]).catch(() => {}); msg.textContent = `وصلتنا «${tried.at(-1)}» ونراجعها. رجعت لك المحاولة.`; inp.focus(); };
  $("#f").onsubmit = e => {
    e.preventDefault(); const v = inp.value.trim().replace(/\s+/g, " "); if (!v) return; const j = findAnswer(Q, v);
    if (j >= 0 && inAsk(Q.q, Q.a[j][0])) { msg.textContent = "هذي مكتوبة في السؤال، جيب غيرها."; inp.select(); return; }
    if (j >= 0) return done(j);
    if (severalNames(Q, v)) { msg.textContent = "اكتب إجابة وحدة بس."; return; }
    if (tried.includes(v)) { msg.textContent = "جرّبت هذي قبل."; return; }
    tried.push(v); x++; if (x >= TRIES) return done(-1);
    sfx("wrong"); msg.textContent = `«${v}» مو من الإجابات. باقي لك ${left()}.`; claim.hidden = claimed; inp.select();
  };
}
function shown(day, list, got, Q, id, j, p) {
  const rates = Q.a.map(a => a[2]), W = WORLDS[id], h = j >= 0 ? W.hit : W.miss, t = j >= 0 && tierOf(rates[j], rates), head = typeof h === "function" ? h(t.id) : h, best = Q.a.map((a, i) => [a[0], rates[i], i]).filter(a => a[2] !== j).sort((a, b) => a[1] - b[1]).slice(0, 4), top = Q.a[rates.indexOf(Math.max(...rates))][0];
  sfx(j < 0 ? "wrong" : p >= 82 ? "rare" : "correct"); C.toTop();
  C.app.innerHTML = `<section class="sheet home party pop"><article class="result-banner bounty ${j < 0 ? "no" : "ok"}" ${attr(id)} data-doc="${W.doc}" style="--move:m-${W.move}" ${t ? `data-tier="${t.id}"` : ""}>
      <span class="by-head" lang="${/[\u0600-\u06ff]/.test(head) ? "ar" : "en"}">${esc(head)}</span><span class="ans${j >= 0 && Q.a[j][0].length > 14 ? " long" : ""}">${j < 0 ? "ما جبتها" : esc(Q.a[j][0])}</span>${t ? `<span class="sub">اختارها ${pctText(rates[j])}</span>` : ""}<span class="by-stamp">${t ? `<small>${t.name}</small>` : ""}<b class="pts">+${p}</b></span></article>
    <div class="paper" ${attr(id)}><div class="talk"><p class="lead">${esc(Q.q)}</p></div><h3>كانت بتعطيك أكثر</h3><ul class="who-was">${best.map(a => `<li><b>${esc(a[0])}</b><span>+${pointsFor(a[1], rates)}</span></li>`).join("")}</ul><p class="hint">والأشهر: ${esc(top)}</p>
      ${squares(got)}<div class="actions"><button class="btn lg" id="next" type="button">${got.length < N ? "السؤال الجاي" : "نتيجتي"}${ICONS.forward}</button></div></div></section>`;
  $("#next").onclick = () => got.length < N ? ask(day, list, got) : end(day, got); $("#next").focus({ preventScroll: true });
}
const VERDICT = [[420, "محد يفكر مثلك"], [330, "ذوقك نادر"], [230, "طالع من الصندوق شوي"], [120, "مع التيار"], [0, "يومك مو هنا"]];
function end(day, got) {
  live = false; const total = got.reduce((n, x) => n + x[1], 0), s = dailyState(day); C.applyTheme("hub"); delete document.body.dataset.sec; delete document.body.dataset.in; document.body.dataset.mode = "rare"; C.hud.innerHTML = ""; C.setScreen("daily"); C.toTop(); sfx("win");
  C.app.innerHTML = `<section class="lounge today pop"><div class="plan__h"><p class="lead">تحدي اليوم، ${dateOf(day)}</p><h1>${VERDICT.find(v => total >= v[0])[1]}</h1></div><p class="today__n"><b>${total}</b><span>من ${N * 100}</span></p>${squares(got)}
    <p class="lead">${s.streak > 1 ? `سلسلتك ${days(s.streak)} ورا بعض. ` : "أول يوم في سلسلتك. "}<span id="left"></span></p>
    <div class="actions"><button class="btn ghost lg" id="home" type="button">باقي الألعاب</button><button class="btn lg" id="share" type="button">${ICONS.share}شارك نتيجتك</button></div><p class="hint" id="smsg" role="status" aria-live="polite">الناس يشوفون ألوانك بس، بدون إجاباتك.</p></section>`;
  const tick = () => { const el = $("#left"); if (!el) return clearInterval(clock); const m = Math.max(0, Math.ceil(((day + 1) * DAY - RIYADH - Date.now()) / 60000)); el.textContent = m ? `التحدي الجاي بعد ${m >= 60 ? `${Math.floor(m / 60)} س ` : ""}${m % 60} د.` : "نزل تحدي جديد!"; };
  tick(); clock = setInterval(tick, 20000);
  $("#home").onclick = C.back;
  $("#share").onclick = async () => { const text = shareText(day, got, s.streak, location.origin + location.pathname), m = $("#smsg");
    if (navigator.share) { try { await navigator.share({ text: tr(text) }); return; } catch (e) { if (e?.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(tr(text)); m.textContent = "انتسخت، الصقها لربعك."; } catch { m.textContent = "ما قدرنا ننسخها من متصفحك."; } };
}
