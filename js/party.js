// The two games you can play alone: who is more famous, and the close-up picture. The group games are in play.js and table.js.
// Each one is played inside a work's world: its scene behind, its paper, its lettering (css/worlds.css).
import { GAMES, CATS, loadGame } from "./games.js";
import { WORLDS, loadFaces } from "./worlds.js";
import { ICONS, esc } from "./ui.js";
import { sfx } from "./sound.js";
import { profile } from "./profile.js";
import { PICS } from "./pics.js";
import { PIC_ASK, FAME, FAME_TEXT, loadFame, duel, count, spreadPics } from "./play.js";
import { logAnswer } from "./log.js";

let C = null;            // from app.js: { app, hud, applyTheme, toTop, setScreen, back }
let live = false;        // a session is running: leaving asks first
let clock = 0;
export const setupParty = ctx => { C = ctx; };
export const partyLive = () => live;
export function stopParty() { live = false; clearInterval(clock); document.body.classList.remove("held"); }

const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const any = a => a[Math.floor(Math.random() * a.length)];
const $ = s => C.app.querySelector(s);
const $$ = s => [...C.app.querySelectorAll(s)];
const attr = id => `data-world="${id}"${WORLDS[id]?.dark ? " data-dark" : ""}`;
const pts = n => n === 1 ? "نقطة" : n === 2 ? "نقطتين" : n >= 3 && n <= 10 ? `${n} نقاط` : `${n} نقطة`;
const btn = (id, label, cls = "") => `<button class="btn lg ${cls}" id="${id}" type="button">${label}${cls.includes("ghost") ? "" : ICONS.forward}</button>`;
// A work has its own paper; a whole section (the most famous anime) is played on the section's own look.
const sheet = (id, html, top = "") => { C.app.innerHTML = `<section class="sheet home party pop${WORLDS[id] ? "" : " cat-page plainp"}"${WORLDS[id] ? "" : ` data-sec="${id}"`}>${top}<div class="paper" ${WORLDS[id] ? attr(id) : ""}>${html}</div></section>`; };
function show(id, html) { clearInterval(clock); C.toTop(); sheet(id, html); }
// The same document an answer lands on, with other words on it.
const doc = (id, head, big, sub, stamp = "") => `<article class="result-banner bounty ok" ${attr(id)} data-doc="poster" style="--move:m-${WORLDS[id].move}">
  <span class="by-head" lang="${/[\u0600-\u06ff]/.test(head) ? "ar" : "en"}">${esc(head)}</span><span class="ans${big.length > 14 ? " long" : ""}">${esc(big)}</span><span class="sub">${sub}</span>${stamp ? `<span class="by-stamp"><b class="pts">${stamp}</b></span>` : ""}</article>`;
const headOf = id => { const h = WORLDS[id].hit; return typeof h === "function" ? h("legendary") : h; };
function world(id) { if (WORLDS[id]) { C.applyTheme(id); loadFaces(WORLDS[id]); } else { C.applyTheme("hub"); document.body.dataset.sec = id; } C.hud.innerHTML = ""; C.setScreen("party"); }

const rankAt = (id, score) => (GAMES[id].ranks.find(r => score >= r[0]) || GAMES[id].ranks.at(-1))[1];
// ==========================================================================
// Who is more famous: two answers, which one do more people say? One mistake ends it.
// ==========================================================================
const best = k => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } };
const keep = (k, v) => { try { if (v > best(k)) localStorage.setItem(k, v); } catch {} };
export async function fameStart(id) { stopParty(); world(id); await loadFame(); live = true; fameAsk({ id, n: 0, seen: [] }); }
function fameAsk(F) {
  const { q, pair } = duel(F.id, F.seen, F.n), top = Math.max(pair[0][1], pair[1][1]);
  show(F.id, `<p class="lead streak">السلسلة <b>${F.n}</b></p><h1 class="ask">${esc(q)}</h1><p class="lead" id="why">${F.n < 3 ? "الفرق بينهم كبير" : F.n < 6 ? "بدأوا يتقاربون" : "الفرق بينهم صغير"}</p>
    <div class="versus">${pair.map((a, i) => `<button type="button" class="vs" data-i="${i}"><b>${esc(a[0])}</b><span class="vs-bar"><i></i></span><span class="vs-pct">؟</span></button>`).join("")}</div><div class="actions" id="after"></div>`);
  $$(".vs").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, hit = pair[i][1] > pair[1 - i][1];
    logAnswer({ who: profile().name, game: "fame", theme: F.id, q: `${q} (${pair.map(x => x[0]).join(" أو ")})`, a: pair[i][0], ok: hit });
    $$(".vs").forEach((x, k) => { x.disabled = true; x.classList.add(pair[k][1] === top ? "more" : "less"); if (k === i) x.classList.add("mine"); x.querySelector(".vs-pct").textContent = count(pair[k][1]); x.querySelector("i").style.transform = `scaleX(${pair[k][1] / top})`; });
    sfx(hit ? "correct" : "wrong"); if (hit) F.n++; $(".streak b").textContent = F.n; $("#why").textContent = FAME_TEXT[FAME[F.id].src];
    $("#after").innerHTML = `<span class="lead">${hit ? "صح عليك" : "خانتك الشهرة"}</span>${btn("go", hit ? "اللي بعده" : "النتيجة")}`;
    $("#go").onclick = () => hit ? fameAsk(F) : fameEnd(F); $("#go").focus({ preventScroll: true });
  });
}
function fameEnd(F) {
  live = false; const k = "oddo-fame-" + F.id, was = best(k); keep(k, F.n); sfx(F.n > was ? "win" : "end"); C.toTop(); const how = `سلسلتك ${F.n}${F.n > was ? "، أطول سلسلة لك" : was ? `، وأطول وحدة لك ${was}` : ""}`, acts = `<div class="actions"><button class="link-btn" id="p-back" type="button">رجوع للقسم</button>${btn("again", "مرة ثانية")}</div>`;
  if (WORLDS[F.id]) sheet(F.id, acts, doc(F.id, headOf(F.id), rankAt(F.id, F.n * 60), how)); else sheet(F.id, `<div class="plain-win"><h1>${F.n >= 9 ? "تعرف السوق كله" : F.n >= 5 ? "عينك على الترند" : F.n >= 2 ? "متابع من بعيد" : "وين كنت عايش؟"}</h1><p class="lead">${how}</p></div>${acts}`);
  $("#p-back").onclick = C.back; $("#again").onclick = () => fameAsk({ id: F.id, n: 0, seen: [...F.seen] });
}

// ==========================================================================
// The picture: it starts very close and moves away. The sooner you know it, the more it pays.
// ==========================================================================
export const PIC_CATS = ["anime", "series", "movies", "games", "nature", "places"];
const EYE = { anime: ["عين الشارينغان", "أوتاكو معتمد", "متابع موسمي", "يحتاج مراجعة"], series: ["مخرج المسلسل", "ما يفوّت حلقة", "يشوف وهو على الجوال", "نام بأول حلقة"], movies: ["ناقد سينمائي", "صاحب السينما", "ياكل الفشار ويسأل", "دخل القاعة الغلط"], games: ["جاب البلاتينيوم", "قيمر معتّق", "يلعب على السهل", "ما قرأ التعليمات"], nature: ["مصور ناشونال جيوغرافيك", "عينه عين صقر", "يعرفها من الصوت أكثر", "كل شي عنده قطو"], places: ["رحالة", "جوازه مليان أختام", "يسافر بخرائط قوقل", "ما طلع من الحارة"] };
export function picStart(cat) { stopParty(); live = true; const all = PICS.filter(p => p.cat === cat); picAsk({ cat, all, order: spreadPics(all, 10), k: 0, score: 0, log: [] }); }
function picAsk(P) {
  if (P.k >= P.order.length) return picEnd(P);
  const g = P.order[P.k], id = g.name, opts = mix([id, ...mix([...new Set(P.all.map(x => x.name).filter(x => x !== id))]).slice(0, 3)]);
  C.setScreen("party"); C.hud.innerHTML = ""; clearInterval(clock); C.toTop();
  let step = 0; const Z = [6, 4.4, 3, 1.9, 1];
  C.app.innerHTML = `<section class="hub cat-page picq" data-sec="${P.cat}"><div class="picq__h"><h1>${PIC_ASK[P.cat]}</h1><p class="lead">صورة ${P.k + 1} من ${P.order.length}، ومعك ${pts(P.score) === "0 نقطة" ? "صفر" : pts(P.score)}</p></div>
    <div class="lens"><img src="img/pic/${g.f}.webp" alt="" style="transform:scale(${Z[0]});transform-origin:${g.at}"><b class="lens__p" id="worth">100</b></div>
    <div class="picks two">${opts.map(o => `<button type="button" class="pick" data-id="${esc(o)}">${esc(o)}</button>`).join("")}</div><div class="actions" id="after"></div></section>`;
  // A picture that never arrives is no question: another one takes its place.
  const img = $(".lens img"); img.onerror = () => { if (!img.isConnected) return; const spare = P.all.filter(x => !P.order.includes(x) && !(P.lost ||= new Set()).has(x)); (P.lost ||= new Set()).add(g); if (spare.length && P.lost.size < 6) P.order[P.k] = any(spare); else P.order.splice(P.k, 1); picAsk(P); };
  const worth = () => 100 - step * 20;
  clock = setInterval(() => { if (!img.isConnected) return clearInterval(clock); if (!img.complete) return; step++; img.style.transform = `scale(${Z[step]})`; $("#worth").textContent = worth(); if (step >= 4) clearInterval(clock); }, 3500);
  $$(".pick").forEach(b => b.onclick = () => {
    clearInterval(clock); const hit = b.dataset.id === id, got = hit ? worth() : 0; P.score += got; P.log.push([g.name, got]); logAnswer({ who: profile().name, game: "pic", theme: P.cat, q: `صورة: ${g.name}`, a: b.dataset.id, ok: hit, pts: got }); P.k++; sfx(hit ? got > 60 ? "rare" : "correct" : "wrong");
    img.style.transform = "scale(1)"; $("#worth").textContent = `+${got}`;
    $$(".pick").forEach(x => { x.disabled = true; x.classList.toggle("yes", x.dataset.id === id); x.classList.toggle("no", x === b && !hit); });
    $("#after").innerHTML = `<span class="lead">${hit ? "صح عليك" : `هذا ${esc(g.name)}`}</span>${btn("go", P.k < P.order.length ? "الصورة الجاية" : "النتيجة")}`; $("#go").onclick = () => picAsk(P); $("#go").focus({ preventScroll: true });
  });
}
function picEnd(P) {
  live = false; const max = P.order.length * 100, r = P.score / max, k = "oddo-pic-" + P.cat, was = best(k); keep(k, P.score); sfx(P.score > was ? "win" : "end"); C.toTop();
  C.app.innerHTML = `<section class="hub cat-page picq" data-sec="${P.cat}"><div class="picq__h"><p class="lead">رتبتك في ${CATS.find(c => c[0] === P.cat)[1]}</p><h1>${EYE[P.cat][r >= .75 ? 0 : r >= .5 ? 1 : r >= .25 ? 2 : 3]}</h1><p class="lead">${P.score} من ${max}${was ? `، وأفضل نتيجة لك ${Math.max(was, P.score)}` : ""}</p></div>
    <ul class="who-was">${P.log.map(([n, s]) => `<li class="${s ? "won" : ""}"><b>${esc(n)}</b><span>${s ? `+${s}` : "راحت"}</span></li>`).join("")}</ul>
    <div class="actions"><button class="link-btn" id="p-back" type="button">قسم ثاني</button>${btn("again", "صور ثانية")}</div></section>`;
  $("#p-back").onclick = C.back; $("#again").onclick = () => picStart(P.cat);
}
