import { GAMES, CATS, loadGame } from "./games.js";
import { tierOf, ICONS, LOGO, esc } from "./ui.js";
import { drawLeaderboard } from "./board.js";
import { findAnswer, pointsFor, prepGame, severalNames, norm, syncScore, SYNC_PTS, inAsk } from "./match.js";
import { sfx, isSoundOn, setSoundOn } from "./sound.js";
import { installHTML, bindInstall } from "./install.js";
import { profile, setName, setPic, picFromFile, cleanName, cleanPic, initial, NAME_MAX } from "./profile.js";
import { smoothScroll, toTop, rollNumbers, tilt, splitFlap } from "./fx.js";
import { countVisit, countPlay, readStats, countAnswer, readAnswers, readCounts } from "./stats.js";
import { report, sendReports } from "./report.js";
import { logAnswer, noteHTML, collects, nameWith } from "./log.js";
import { dailyScreen, dailyState, dailyLive, stopDaily, dayOf } from "./daily.js";
import { RULES } from "./play.js";
import { blend, cleanRates, pctText } from "./rarity.js";
import { loadSeen, clearSeen, markSeen, orderUnseen } from "./seen.js";
import { pickRound } from "./pick.js";
import { shareResult } from "./share.js";
import { teamsScreen, teamsBack, leaveTeams } from "./teams.js";
import { PAGES } from "./pages.js";
import { setupParty, partyLive, stopParty, fameStart, picStart, PIC_CATS } from "./party.js";
import { THEMES } from "./mafia-themes.js";
import { PICS } from "./pics.js";
import { setupTable, tableLive, isJam, leaveTable, startScreen, playAs, jamScreen, SHOW, KINDS, WORKS, themesOf, themesIn, catOf, themeName } from "./table.js";
import { DECKS, deckSec } from "./play2.js";
import { AVATARS } from "./avatars.js";
import { SECTION, WORK } from "./doors.js";
import { tr, isEn, setLang, keepName, toArabic } from "./lang.js";
import { WORLDS, loadFaces, loadCardFaces, cardAt, framing } from "./worlds.js";
import { PROTOCOL, CODE_LEN, secureOK, newCode, cleanCode, validCode, roomSecrets, newIdentity, connect, bankId } from "./net.js";

let G = GAMES.op;
let QUESTIONS = G.questions;

const TOTAL_Q = 9; // questions per game, drawn at random from the bank
// Only open questions: ones with 3+ right answers, so a rare answer always exists. Short ones only fill a gap.
const MIN_ANSWERS = 5; // a question needs room for rare answers: fewer than five is never asked
// Questions you have not played yet come first; when they run out, a new cycle starts.
function pickOrder() {
  const seen = loadSeen(G.id);
  const { order, reset } = isSync() ? orderUnseen(shuffle(QUESTIONS.map((_, i) => i)), i => QUESTIONS[i].q, seen, TOTAL_Q) : pickRound(QUESTIONS, TOTAL_Q, { seen, min: MIN_ANSWERS });
  if (reset) clearSeen(G.id);
  return order;
}
// ---------- Live rarity ----------
// Each question's percents blend our estimate with what players on the site really picked
// (see rarity.js). One snapshot per question is used for everyone in it, so scores agree.
const LIVE = new Map(); // question text -> blended percents, once fetched
const priorOf = Q => Q.a.map(a => a[2]);
const ratesNow = Q => LIVE.get(Q.q) || priorOf(Q);
function prefetchRates(Q) {
  if (!Q || LIVE.has(Q.q)) return;
  LIVE.set(Q.q, null);
  readCounts(G.id, Q.q, Q.a.map(a => a[1])).then(c => { if (c) LIVE.set(Q.q, blend(priorOf(Q), c)); else LIVE.delete(Q.q); });
}
const TIME_LIMIT = 30;

// ---------- The same-word game ("كود نيمز", G.mode "sync") ----------
// A word on screen; every player in the room writes one word; the room scores only when ALL wrote the same one.
const isSync = () => G.mode === "sync";


// ---------- Switching games ----------
async function selectGame(id) {
  const g = GAMES[id]; if (!g) return false;
  await loadGame(id);
  G = g; QUESTIONS = g.questions; prepGame(g);
  applyTheme(id);
  return true;
}
// Each game is its own world: its scene behind everything, its colours and material on the panels (see style.css).
const art = (id, small) => `img/bg/${id}${small ? "-sm" : ""}.jpg`;
// Scenes that exist in real 4K (never upscaled): a 3840px file for big or sharp screens.
const XL = new Set(["mha", "friends", "twd", "bab", "potc", "jp", "ac", "cod", "quran", "seerah", "prophets", "worship", "op", "hxh", "aot", "got", "hotd", "bb", "fb", "monster", "sopranos", "dexter", "dark", "aksk", "lotr", "words", "naruto", "jjk", "jojo", "mcu", "dc", "re", "rdr", "tlou", "souls", "sh", "gow", "daily", "homealone", "bcs", "st", "spl", "ucl", "epl", "clasico", "db", "conan", "pb", "disney", "mc", "geo", "ksa", "animals", "science", "brands", "tech", "web", "hist", "arab", "old", "crime", "survive", "whatif", "ours", "villain", "cars"]);
const artXL = id => XL.has(id) ? `img/bg/${id}-xl.jpg` : art(id);
// A real picture element, not a CSS background: browsers' night modes repaint backgrounds and would wipe the scene.
function setScene(back, id) {
  const fr = framing(id);
  back.dataset.scene = id; back.style.setProperty("--at", fr.pos + "%"); back.style.setProperty("--shift", fr.shift + "%"); back.style.setProperty("--up", fr.up + "vh");
  const [sm, xl] = back.querySelectorAll("source"), img = back.querySelector("img");
  if (img.getAttribute("src") === art(id)) return;
  sm.srcset = art(id, true); xl.srcset = artXL(id); img.src = art(id);
}
function applyTheme(id) {
  document.body.dataset.game = id;
  if (id !== "hub") delete document.body.dataset.sec; delete document.body.dataset.in;
  const g = GAMES[id];
  const back = document.getElementById("backdrop");
  if (g) { setScene(back, id); loadFaces(WORLDS[id]); document.body.dataset.side = framing(id).side; }
  back.classList.toggle("on", !!g);
  document.getElementById("emblem").innerHTML = LOGO;
  document.getElementById("brand").innerHTML = g ? esc(g.name) : "";
  document.title = g ? `${g.title} · ODDO` : "ODDO · أودو: ألعاب الجَمعات";
  showMe();
}
// Hub only: put a game's scene behind the game list while it is pointed at or focused.
function showScene(id) {
  if (id) return; // the new outside has no scene behind it: a scene belongs to its game

  const back = document.getElementById("backdrop");
  setScene(back, id);
  back.classList.add("on");
}
// The profile button in the top bar.
function avatar(p, cls = "avatar") {
  keepName(p.name);
  return `<span class="${cls}">${p.pic ? `<img src="${p.pic}" alt="">` : p.name ? esc(initial(p.name)) : ICONS.user}</span>`;
}
function showMe() {
  const me = profile(), b = document.getElementById("nav-me");
  b.innerHTML = avatar(me);
  b.setAttribute("aria-label", me.name ? `ملفك: ${me.name}` : "ملفك");
  b.title = me.name ? `ملفك: ${me.name}` : "سوّ ملفك";
}

// The five tiers as a row of chips (or a ladder of bars on the game list).
const tierChip = (t, label = t.name) => `<span class="chip" data-tier="${t.id}"><span class="dot"></span>${label}</span>`;
const numAr = n => n.toLocaleString("ar-SA-u-nu-latn");

// The front door: pick a category first, then a work inside it.
// The "?v=" on the pictures below: bump it when a section picture changes, so no device shows an older one.
const CAT_INFO = {
  anime: { sub: "ون بيس، ناروتو، هجوم العمالقة وغيرها" },
  series: { sub: "صراع العروش، بريكنغ باد، دارك وغيرها" },
  movies: { sub: "هاري بوتر، مارفل، سيد الخواتم وغيرها" },
  games: { sub: "ريزدنت إيفل، ريد ديد، غاد أوف وار وغيرها" },
  sports: { sub: "الدوري السعودي، دوري الأبطال، الكلاسيكو وغيرها" },
  places: { sub: "دول العالم وعواصمها، ومدن السعودية وأكلها" },
  food: { sub: "أكل وشرب، مطاعم وكوفيات وماركات" },
  nature: { sub: "حيوانات، فضاء، علماء واختراعات" },
  tech: { sub: "أجهزة، برمجة، تطبيقات، سوشال ميديا" },
  history: { sub: "حضارات، حروب، خلفاء، شعراء" },
  cars: { sub: "شركات، موديلات، فورمولا، ومواقف كل سواق" },
  travel: { sub: "مطارات، فنادق، وجهات، وشنطة ضايعة" },
  old: { sub: "سبيستون، المقصف، الماسنجر، وبيت الجدة" },
  mystery: { sub: "كل سؤال قضية، وأنت اللي تحلها" },
  survive: { sub: "جزيرة، زومبي، غرزت في البر. بتنجو؟" },
  ours: { sub: "عزايمنا، يومك العادي، ماذا لو، وأنت الشرير" },
  islam: { sub: "القرآن، السيرة، قصص الأنبياء والعبادات" },
  general: { sub: "كلمات مرتبطة، اسم حيوان جماد، كود نيمز" },
};
let lastCat = null;
// ---------- The outside ----------
// The page opens from the thing you pressed.
function enter(e, go) {
  if (!document.startViewTransition || still()) return go();
  const b = e.currentTarget.getBoundingClientRect(), root = document.documentElement.style;
  root.setProperty("--ex", `${b.left + b.width / 2}px`); root.setProperty("--ey", `${b.top + b.height / 2}px`);
  document.startViewTransition(go);
}
// Each section's name in its own lettering: one request with only the letters used.
let sectionFaces = false;
function loadSectionFaces() {
  if (sectionFaces) return; sectionFaces = true;
  const faces = ["Lalezar", "Amiri:wght@700", "Cairo:wght@700", "Kufam:wght@700", "Tajawal:wght@700", "El+Messiri:wght@700", "Changa:wght@700", "Rubik:wght@700", "Marhey:wght@700", "Lemonada:wght@700", "Readex+Pro:wght@700", "Aref+Ruqaa:wght@700", "IBM+Plex+Sans+Arabic:wght@700", "Baloo+Bhaijaan+2:wght@700", "Playpen+Sans+Arabic:wght@700"];
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?${faces.map(f => "family=" + f).join("&")}&text=${encodeURIComponent([...new Set(CATS.map(c => tr(c[1])).join("") + Object.values(GAMES).map(g => tr(g.name)).join(""))].join(""))}&display=swap`;
  document.head.append(l);
}
// Three real answers, drawn by the same function that draws yours.
async function showDocs(list = [["animals", "يعيش في الصحراء", "فنك"], ["op", "طاقم قبعة القش", "جينبي"], ["hxh", "زولديك", "كيكيو"]]) {
  await Promise.all(list.map(([id]) => loadGame(id)));
  const box = document.getElementById("docs"); if (!box) return;
  const now = G;
  box.innerHTML = list.map(([id, part, ans]) => {
    G = GAMES[id]; loadFaces(WORLDS[id]);
    const Q = G.questions.find(q => q.q.includes(part)), idx = Math.max(Q.a.findIndex(a => a[0] === ans), Q.a.findIndex(a => a[2] < 3 && !Q.a.some(x => x[0] === ans))), rates = Q.a.map(a => a[2]);
    return answerDoc({ idx, text: ans, pts: pointsFor(rates[idx], rates) }, Q, rates, "");
  }).join("");
  G = now;
}
// "Play now" opens the game played last on this device, or One Piece the first time.
const LAST = "oddo-last";
function quickGame() { let id; try { id = localStorage.getItem(LAST); } catch {} const g = GAMES[id]; return g && g.mode !== "sync" ? g : GAMES.op; }
// ":2": points became relative to each question in December 2026; older bests were on another scale.
const bestKey = g => g.store + ":2";
const bestOf = g => { try { return +localStorage.getItem(bestKey(g)) || 0; } catch { return 0; } };
// ---------- The house: every game is a room with its own colour ----------
// solo / group says who can play it; cats: which sections it has questions for.
const MODES = SHOW; // name, one line, who can play, how it goes (table.js)
const catsOf = k => k === "pic" ? PIC_CATS : WORKS.filter(c => themesIn(k, c).length);
let MODE = "rare";
const themes = n => n === 1 ? "ثيم واحد" : n === 2 ? "ثيمين" : n <= 10 ? `${n} ثيمات` : `${n} ثيم`;
const stopAll = () => { stopTimer(); leaveOnline(); leaveTeams(); stopParty(); stopDaily(); leaveTable(); S = null; };
// The front: how many are you, one game on stage, today's challenge and a friend's code, then all ten games.
let onStage = "";
const SOLO = ["rare", "quiz", "fame", "pic", "order", "emoji", "link", "num"], CROWD = [[1, "لحالي"], [2, "اثنين"], [3, "3 أو 4"], [5, "5 وأكثر"]], HOW_MANY = "oddo-many", LAST_GAME = "oddo-last-game";
const howMany = () => { try { return +localStorage.getItem(HOW_MANY) || 0; } catch { return 0; } };
const suits = (k, n) => !n || (n === 1 ? SOLO.includes(k) : RULES[k].min <= n);
const lastGame = () => { try { const [k, t] = localStorage.getItem(LAST_GAME).split(":"); return KINDS.includes(k) && themesOf(k).includes(t) ? [k, t] : null; } catch { return null; } };
function launchScreen() {
  stopAll(); screen = "launch"; lastCat = null; MODE = "rare";
  toTop(); applyTheme("hub"); hud.innerHTML = ""; delete document.body.dataset.sec; delete document.body.dataset.in;
  let n = howMany(); const last = lastGame(), day = dailyState();
  const line = () => KINDS.filter(k => suits(k, n));
  if (!onStage) onStage = last?.[0] || ["quiz", "out", "bomb", "mute", "bid", "emoji", "who", "taboo", "draw", "most"][dayOf() % 10]; // somebody new meets a different game each day
  if (!suits(onStage, n)) onStage = line()[0];
  app.innerHTML = `<div class="launch">
    <div class="intro"><p>عشرين لعبة لك ولربعك، على جوال واحد أو كل واحد بجواله.</p><div class="many" role="group" aria-labelledby="many-q"><span id="many-q">كم أنتم؟</span>${CROWD.map(([v, t]) => `<button type="button" data-n="${v}" aria-pressed="${v === n}">${t}</button>`).join("")}</div></div>
    <div class="stage" id="stage"></div>
    <div class="quick"><button class="plate" id="q-today" type="button"><img class="cut" src="img/cover/rare-s.webp" alt=""><span><b>تحدي اليوم</b><small>${day.done ? `جبت ${day.score} من 500${day.streak > 1 ? `، وسلسلتك ${day.streak}` : ""}` : day.started ? "كمّل من وين وقفت" : day.streak ? `لا تقطع سلسلتك: ${day.streak}` : "5 أسئلة، نفسها لكل الناس"}</small></span>${ICONS.forward}</button>
      <form class="plate join" id="q-join"><label for="q-code">عندك رمز غرفة؟</label><input type="text" id="q-code" maxlength="${CODE_LEN + 2}" placeholder="ABC234" autocapitalize="characters" autocomplete="off" spellcheck="false" dir="ltr"><button class="btn" type="submit">ادخل</button><span class="join__m" id="q-msg" role="status" aria-live="polite"></span></form></div>
    <section class="all" aria-labelledby="all-h"><h2 id="all-h">كل الألعاب</h2><div class="gts" id="gts"></div></section></div>`;
  const stage = app.querySelector("#stage"), gts = app.querySelector("#gts");
  const open = k => { MODE = k; playAs(n); hubScreen(); };
  const put = (k, dir = 0) => {
    onStage = k; document.body.dataset.mode = k; const m = MODES[k], again = last?.[0] === k ? last[1] : "";
    stage.innerHTML = `<div class="stage__o"><img class="cut" src="img/cover/${k}.webp" alt=""></div>
      <div class="stage__t"><h1>${m.name}</h1><p class="lead">${m.line}</p><p class="stage__w">${m.who}</p>
      <div class="stage__go"><button class="btn lg" id="st-play" type="button">العبها${ICONS.forward}</button>${n === 1 ? "" : `<button class="btn ghost lg" id="st-jam" type="button">${ICONS.users}<span>افتحوا جَمعة</span></button>`}</div>
      <div class="stage__x">${again ? `<button class="link-btn" id="st-again" type="button">نفس آخر مرة: ${esc(k === "mafia" ? THEMES.find(t => t.id === again).name : themeName(k, again))}</button>` : ""}<button class="link-btn" id="st-next" type="button">غيّر اللعبة</button></div></div>`;
    stage.style.setProperty("--dir", dir); stage.classList.remove("in"); void stage.offsetWidth; stage.classList.add("in");
    stage.querySelector("#st-play").onclick = e => enter(e, () => open(k));
    stage.querySelector("#st-jam")?.addEventListener("click", e => enter(e, () => jamScreen()));
    stage.querySelector("#st-again")?.addEventListener("click", e => enter(e, () => { MODE = k; playAs(n); openPlay(again); }));
    stage.querySelector("#st-next").onclick = () => { sfx("click"); step(1); stage.querySelector("#st-next").focus({ preventScroll: true }); };
  };
  const step = d => { const l = line(), i = l.indexOf(onStage); put(l[(i + d + l.length) % l.length], d); };
  const tiles = () => { gts.innerHTML = [...line(), ...KINDS.filter(k => !suits(k, n))].map(k => `<button type="button" class="gt" data-k="${k}" data-mode="${k}"${suits(k, n) ? "" : " data-off"}><img class="cut" src="img/cover/${k}-s.webp" alt="" loading="lazy" width="160" height="160"><span class="gt__t"><b>${MODES[k].name}</b><span>${MODES[k].line}</span><small>${MODES[k].who}</small></span></button>`).join("");
    gts.querySelectorAll(".gt").forEach(b => b.onclick = e => enter(e, () => open(b.dataset.k))); };
  put(onStage); tiles();
  app.querySelectorAll(".many button").forEach(b => b.onclick = () => { const v = +b.dataset.n; n = n === v ? 0 : v; try { localStorage.setItem(HOW_MANY, n); } catch {} sfx("click"); app.querySelectorAll(".many button").forEach(x => x.setAttribute("aria-pressed", +x.dataset.n === n)); put(suits(onStage, n) ? onStage : line()[0]); tiles(); });
  app.querySelector("#q-today").onclick = e => enter(e, todayScreen);
  const code = app.querySelector("#q-code"), note = app.querySelector("#q-msg"); code.oninput = () => { note.textContent = ""; };
  app.querySelector("#q-join").onsubmit = e => { e.preventDefault(); const c = cleanCode(code.value); if (!validCode(c)) { note.textContent = c ? `الرمز ${CODE_LEN} حروف وأرقام.` : "اكتب الرمز اللي عند المضيف."; code.focus(); return; } jamScreen(c); };
  let x0 = null; stage.onpointerdown = e => { x0 = e.pointerType === "mouse" ? null : e.clientX; }; stage.onpointerup = e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) step((e.clientX > x0) === isEn() ? -1 : 1); x0 = null; };
}
const todayScreen = () => { stopAll(); dailyScreen({ app, hud, applyTheme, toTop, setScreen: s => { screen = s; }, back: launchScreen }).catch(oops); };
const heroHTML = (m, go) => `<section class="hub-hero front"><div class="front__txt"><h1>${m.name}</h1><ol class="steps">${m.steps.map(s => `<li>${s}</li>`).join("")}</ol><div class="front-go">${go}</div></div>
      <img class="cut front__o" src="img/cover/${MODE}.webp" alt=""></section>`;
// A game's own page: how it goes, a quick start, then its themes.
function gamePage() {
  const m = MODES[MODE], all = Object.values(GAMES), byCat = !["mafia", "fib", "draw"].includes(MODE) && !DECKS[MODE];
  const cards = byCat ? `<div class="cat-tiles">${CATS.filter(c => catsOf(MODE).includes(c[0])).map((c, i) => tileHTML(c, i, all)).join("")}</div>`
    : `<div class="cat-tiles">${themesOf(MODE).map((id, i) => { const t = MODE === "mafia" && THEMES.find(x => x.id === id); return doorHTML(DECKS[MODE] ? deckShot(MODE, id) : shot(SECTION[MODE]?.[id], GAMES[id] ? `img/bg/${id}-md.jpg` : `img/cat/${id}.jpg?v=3`), t ? t.ask : themeName(MODE, id), t ? t.name : "", i, `data-id="${id}"`); }).join("")}</div>`;
  app.innerHTML = `<div class="hub">${heroHTML(m, `<button class="btn lg" id="hub-play" type="button"><span>أي ثيم، يلا<small>${m.who}</small></span>${ICONS.forward}</button>`)}
    <section class="cat"><h2 class="cat-title">${byCat ? "اختر القسم" : "اختر الثيم"}</h2>${cards}</section>
    ${installHTML()}</div>`;
  bindInstall(app);
  loadSectionFaces();
  app.querySelector("#hub-play").onclick = e => enter(e, () => { const t = themesOf(MODE); openPlay(t[Math.floor(Math.random() * t.length)]); });
  app.querySelectorAll(".door[data-id]").forEach(b => b.onclick = e => enter(e, () => openPlay(b.dataset.id)));
  app.querySelectorAll(".door[data-cat]").forEach(b => b.onclick = e => enter(e, () => MODE === "pic" ? openPlay(b.dataset.cat) : catScreen(b.dataset.cat)));
}
function openPlay(id) {
  const c = catOf(MODE, id); lastCat = !WITH_WORKS.includes(MODE) || themesIn(MODE, c).length < 2 ? null : c; loadSectionFaces(); // back goes to the works of the section, or to the sections
  startScreen(MODE, id, MODE === "fame" ? () => fameStart(id) : MODE === "pic" ? () => picStart(id) : null);
}
// A way into a section or a theme, made of the game's own material (house.css, .door): a stone, a role card, a sticky note...
// Its picture is this game's own (doors.js); without one, the usual picture.
const shot = (p, usual) => { const [f, x] = (p || "").split("@"); return f ? { src: `img/door/${f}.webp`, x } : { src: usual, x: 50 }; };
const worksIn = cat => Object.values(GAMES).filter(g => g.cat === cat);
const WITH_WORKS = ["out", "who", "bomb", "bid", "fame"];
const workShot = id => { const l = WORK[id] || [], n = WITH_WORKS.indexOf(MODE); return shot(l.length > n ? l[n] : n % 2 ? l[n % l.length] : null, `img/bg/${id}-md.jpg`); };
// The new games borrow from every picture their section has, each starting at another place in the list.
const POOL = {}; const poolOf = c => POOL[c] ||= [...new Set([...Object.values(SECTION).map(s => s[c]), ...worksIn(c).flatMap(g => WORK[g.id] || [])].filter(Boolean))];
const deckShot = (k, id) => { const own = SECTION[k]?.[id]; if (own) return shot(own); const c = deckSec(id), l = poolOf(c), at = Object.keys(DECKS).indexOf(k); return l.length ? shot(l[(at * 3 + 7 + DECKS[k].indexOf(id)) % l.length]) : shot(null, GAMES[id] ? `img/bg/${id}-md.jpg` : `img/cat/${c}.jpg?v=3`); };
const insidePic = (k, id) => (DECKS[k] ? deckShot(k, id) : shot(SECTION[k]?.[id], `img/cat/${id}.jpg?v=3`)).src;
const secShot = id => shot(SECTION[MODE]?.[id], `img/cat/${id}.jpg?v=3`);
// A theme about the whole section («أشهر الأنميات») takes a picture no other door of this game shows.
const wholeShot = id => { const n = WITH_WORKS.indexOf(MODE), out = Object.values(SECTION).map(s => s[id]), l = worksIn(id).flatMap(g => (WORK[g.id] || []).filter((_, i) => i !== n && i !== n % 2)).filter(p => !out.includes(p)); return l.length ? shot(l[(n * 7 + 3) % l.length]) : secShot(id); };
const doorHTML = ({ src, x }, name, small, i, data) => `
      <button class="door" ${data} style="--i:${i}" type="button"><span class="door__p"><img src="${src}" style="object-position:${x}% 50%" alt=""${i > 9 ? ` loading="lazy"` : ""}></span><span class="door__b"><b>${name}</b>${small ? `<small>${small}</small>` : ""}</span></button>`;
const tileHTML = ([cat, label], i, all) => doorHTML(secShot(cat), label, MODE === "pic" ? `${PICS.filter(p => p.cat === cat).length} صورة` : themes(MODE === "rare" ? all.filter(g => g.cat === cat).length : themesIn(MODE, cat).length), i, `data-cat="${cat}"`);
function hubScreen() {
  stopTimer(); leaveOnline(); leaveTeams(); S = null; screen = "hub"; lastCat = null;
  toTop();
  applyTheme("hub"); hud.innerHTML = ""; delete document.body.dataset.sec; delete document.body.dataset.in;
  document.body.dataset.mode = MODE; stopParty(); leaveTable();
  if (MODE !== "rare") return gamePage();
  const all = Object.values(GAMES);
  const me = profile(), quick = quickGame();
  app.innerHTML = `
  <div class="hub">
    ${heroHTML(MODES.rare, `<button class="btn lg" id="hub-play" type="button"><span>العب الحين<small>${esc(quick.name)}</small></span>${ICONS.forward}</button>
      <button class="btn ghost lg" id="hub-teams" type="button">${ICONS.users}<span>لوحة الفرق<small>فريقين إلى أربعة</small></span></button>`)}
    <section class="cat">
      <h2 class="cat-title">اختر القسم</h2>
      <div class="cat-tiles">${CATS.map((c, i) => tileHTML(c, i, all)).join("")}</div>
    </section>
    <section class="hub-extra">
      <button class="me-chip" id="hub-me" type="button">${avatar(me)}<span>${me.name ? `تلعب باسم <b>${esc(me.name)}</b>` : "سوّ ملفك: اسمك وصورتك"}</span>${ICONS.edit}</button>
      ${installHTML()}
    </section>
  </div>`;
  loadSectionFaces();
  app.querySelector("#hub-teams").onclick = () => openTeams();
  app.querySelector("#hub-play").onclick = async e => {
    e.currentTarget.disabled = true; // the questions may take a moment to load
    await selectGame(quick.id); setup.mode = "solo"; start();
  };
  app.querySelectorAll(".door[data-cat]").forEach(b => {
    b.onclick = e => enter(e, () => catScreen(b.dataset.cat));
    const first = all.find(g => g.cat === b.dataset.cat);
    const show = () => first && showScene(first.id);
    b.addEventListener("pointerenter", show); b.addEventListener("focus", show);
  });
  app.querySelector("#hub-me").onclick = () => profileScreen(hubScreen);
  bindInstall(app);
  showScene(all[0].id);
}

// One category: its works, each with its own picture.
function catScreen(cat) {
  if (WITH_WORKS.includes(MODE) && themesIn(MODE, cat).length === 1) return openPlay(themesIn(MODE, cat)[0]); // nothing to choose from
  stopTimer(); leaveOnline(); S = null; screen = "cat"; lastCat = cat; loadSectionFaces();
  toTop();
  applyTheme("hub"); hud.innerHTML = "";
  const label = (CATS.find(c => c[0] === cat) || [, ""])[1];
  const list = Object.values(GAMES).filter(g => g.cat === cat);
  // Every game but rarity: the section in this game's own look. Rarity has a look for each section.
  if (WITH_WORKS.includes(MODE)) {
    delete document.body.dataset.sec; document.body.dataset.in = cat; const p = secShot(cat);
    app.innerHTML = `<div class="hub"><button class="sec-back" id="to-cats" type="button">${ICONS.back}<span>كل الأقسام</span></button>
      <header class="sec-top" data-cat="${cat}"><img src="${p.src}" width="1280" height="720" alt=""><div class="sec-top__b"><h1 class="sec-top__h">${label}</h1><p>اختر الثيم اللي تبيه</p></div></header>
      <div class="cat-tiles">${themesIn(MODE, cat).map((id, i) => doorHTML(GAMES[id] ? workShot(id) : wholeShot(id), esc(themeName(MODE, id)), MODE === "out" ? "سرّي" : "", i, `data-id="${id}"`)).join("")}</div></div>`;
    app.querySelector("#to-cats").onclick = hubScreen;
    app.querySelectorAll(".door").forEach(b => b.onclick = e => enter(e, () => openPlay(b.dataset.id)));
    return;
  }
  document.body.dataset.sec = cat;
  app.innerHTML = `
  <div class="hub cat-page" data-sec="${cat}">
    <section class="hub-hero cat-head pop">
      <button class="link-btn" id="to-cats" type="button">${ICONS.back}<span>كل الأقسام</span></button>
      <h1 class="cat-name">${label}</h1>
      <p class="lead">${["general", "daily", "places", "food", "nature", "tech", "history", "old", "mystery", "survive", "ours", "islam", "cars", "travel"].includes(cat) ? "اختر الثيم اللي يعجبك." : "اختر العمل اللي تعرفه زين."}</p>
    </section>
    <div class="games">${list.map((g, i) => `
        <button class="game-card${g.how ? " has-how" : ""} obj" data-id="${g.id}" data-world="${g.id}" style="--i:${i};--at:${cardAt(g.id)}%;--l:${WORLDS[g.id]?.en?.length ?? 1}">
          <img class="gc-art" src="img/bg/${g.id}-th.jpg" srcset="img/bg/${g.id}-th.jpg 720w, img/bg/${g.id}-md.jpg 1280w, img/bg/${g.id}-sm.jpg 1920w" sizes="(min-width: 1000px) 800px, 400px" alt=""${i > 5 ? ` loading="lazy"` : ""}>
          ${WORLDS[g.id]?.en ? `<span class="gc-en" lang="en" aria-hidden="true">${WORLDS[g.id].en}</span>` : ""}
          <span class="gc-body">
            <span class="gc-name">${esc(g.name)}</span>
            ${g.how ? `<span class="gc-how">${g.how}</span>` : ""}
            <span class="gc-tags"><span class="gc-meta">${MODE === "rare" ? `${g.count} ${g.mode === "sync" ? "كلمة" : "سؤال"}` : MODES[MODE].name}</span>${MODE === "rare" && bestOf(g) ? `<span class="gc-best">أفضل نتيجة لك <b>${bestOf(g)}</b></span>` : ""}</span>
          </span>
        </button>`).join("")}</div>
    ${cat === "places" ? `<p class="credit">صورة الرياض: <a href="https://commons.wikimedia.org/wiki/File:Riyadh_Skyline.jpg" target="_blank" rel="noopener">B.alotaby</a>، رخصة <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>، بعد القص</p>` : ""}
  </div>`;
  loadCardFaces(list);
  app.querySelector("#to-cats").onclick = hubScreen;
  // A count missing from counts.js (an older saved copy of it): count the bank itself.
  list.filter(g => !g.count).forEach(async g => {
    await loadGame(g.id);
    g.count = g.questions.filter(q => q.a.length >= 5).length;
    const el = app.querySelector(`.game-card[data-id="${g.id}"] .gc-meta`);
    if (el) el.textContent = `${g.count} سؤال`;
  });
  app.querySelectorAll(".game-card[data-id]").forEach(b => {
    b.onclick = e => enter(e, async () => { if (MODE !== "rare") return openPlay(b.dataset.id); await selectGame(b.dataset.id); home(); });
    const show = () => showScene(b.dataset.id);
    b.addEventListener("pointerenter", show); b.addEventListener("focus", show);
  });
  if (list[0]) showScene(list[0].id);
}
const backToList = () => catScreen(G.cat);
// The plain pages (about, privacy), linked from the footer.
function pageScreen(kind) {
  const pg = PAGES[kind]; if (!pg) return launchScreen(); stopParty(); leaveTable(); document.body.dataset.mode = "rare"; delete document.body.dataset.sec; delete document.body.dataset.in;
  stopTimer(); leaveOnline(); leaveTeams(); S = null; screen = "page";
  applyTheme("page"); hud.innerHTML = ""; toTop();
  app.innerHTML = `<article class="sheet narrow page pop"><h1>${pg.title}</h1>${pg.body}
    <div class="actions"><button class="link-btn" id="pg-home" type="button">الرئيسية</button></div></article>`;
  app.querySelector("#pg-home").onclick = launchScreen;
}
document.querySelectorAll("[data-page]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); pageScreen(a.dataset.page); }));
// Team mode lives in teams.js; it gets what it shares from here.
function openTeams(opts = {}) {
  stopTimer(); leaveOnline(); S = null;
  teamsScreen({ app, hud, esc, applyTheme, toTop, hubScreen, jamScreen: () => { leaveTeams(); jamScreen(); }, tierOf, tierChip, ICONS, setScreen: s => { screen = s; } }, opts);
}

// How many came in and what they played (anonymous counts).
async function statsScreen() {
  stopTimer(); leaveOnline(); S = null; screen = "cat"; lastCat = null;
  toTop();
  applyTheme("hub"); hud.innerHTML = "";
  app.innerHTML = `<section class="sheet narrow pop stats"><h2>الإحصائيات</h2><p class="lead" id="st-body">نجيب الأرقام…</p></section>`;
  const games = Object.values(GAMES);
  const st = await readStats(games.map(g => g.id));
  if (screen !== "cat" || !app.querySelector(".stats")) return;
  const rows = games.map(g => [g, st.per[g.id]]).sort((a, b) => b[1] - a[1]);
  const top = Math.max(1, ...rows.map(r => r[1]));
  app.querySelector(".stats").innerHTML = `
    <button class="link-btn top-back" id="st-back" type="button">${ICONS.back}<span>رجوع</span></button>
    <h2>الإحصائيات</h2>
    <div class="st-nums">
      <div><b>${numAr(st.players)}</b><span>لاعب دخل الموقع</span></div>
      <div><b>${numAr(st.visits)}</b><span>زيارة</span></div>
      <div><b>${numAr(st.rounds)}</b><span>جولة انلعبت</span></div>
    </div>
    <h3>وش لعبوا</h3>
    <ol class="st-list">${rows.map(([g, n]) => `<li><span class="st-name">${esc(g.name)}</span><span class="st-bar"><i style="width:${Math.round(n / top * 100)}%"></i></span><b>${numAr(n)}</b></li>`).join("")}</ol>
    <p class="muted">أرقام مجهولة فقط: ما نحفظ أسماء ولا أي شي عن اللاعب.</p>`;
  app.querySelector("#st-back").onclick = hubScreen;
}

// Ready-made pictures: the site's own sections, and under the open one its works' characters.
const avatarCats = CATS.filter(([cat]) => Object.keys(AVATARS).some(id => GAMES[id]?.cat === cat));
const avatarTabs = open => avatarCats.map(([cat, label]) =>
  `<button type="button" class="av-cat" data-cat="${cat}" aria-pressed="${cat === open}">${label}</button>`).join("");
const avatarGrid = cat => Object.keys(AVATARS).filter(id => GAMES[id]?.cat === cat).map(id =>
  `<div class="av-group"><h3>${esc(GAMES[id].name)}</h3><div class="av-row">${AVATARS[id].map((name, i) =>
    `<button type="button" class="av-pick" data-src="img/av/${id}-${i + 1}.jpg" aria-label="${esc(name)} من ${esc(GAMES[id].name)}" aria-pressed="false"><img src="img/av/${id}-${i + 1}.jpg" alt="" loading="lazy"><span>${esc(name)}</span></button>`).join("")}</div></div>`).join("");

// ---------- Profile: name and picture, on this device ----------
let profileBack = null;
function profileScreen(back) {
  const was = document.body.dataset.game, leave = () => { if (GAMES[was]) applyTheme(was); back(); };
  stopTimer(); screen = "profile"; profileBack = leave; applyTheme("page"); // the same page wherever it is opened from
  toTop();
  const me = profile();
  let pic = me.pic, picked = "";
  let avCat = avatarCats.some(([c]) => c === G?.cat) ? G.cat : avatarCats[0][0];
  // You are a card, like the ones you pick from below it.
  app.innerHTML = `
  <section class="sheet narrow pop me-page">
    <button class="link-btn top-back" id="pf-back" type="button">${ICONS.back}<span>رجوع</span></button>
    <h1>ملفك</h1>
    <p class="lead">اسمك وصورتك يطلعون على ورقة الفوز، وعند أصحابك في الأونلاين. ${collects() ? "" : "محفوظين على هذا الجهاز بس."}</p>${noteHTML()}
    <div class="me-top">
      <div class="me-card"><span class="me-card__p" id="pf-pic"></span><b id="pf-show"></b></div>
      <div class="field me-form"><label for="pf-name">اسمك</label><input type="text" id="pf-name" maxlength="${NAME_MAX}" placeholder="مثلًا: ${esc(G.ph[0])}" value="${esc(me.name)}" autocomplete="nickname" enterkeyhint="done"><button class="btn" id="pf-save" type="button">احفظ</button>
        <label class="btn ghost" for="pf-file">${ICONS.camera}<span>صورة من جهازك</span></label><input type="file" id="pf-file" accept="image/*" hidden>
        <button class="link-btn sm" id="pf-clear" type="button">${ICONS.trash}<span>احذف الصورة</span></button>
        <div class="msg" id="pf-msg" aria-live="polite"></div></div>
    </div>
    <div class="av-picker">
      <h2 class="cat-title">أو اختر شخصية</h2>
      <div class="av-cats" role="group" aria-label="أقسام الشخصيات">${avatarTabs(avCat)}</div>
      <div class="av-list" id="av-list"></div>
    </div>
  </section>`;
  const msg = app.querySelector("#pf-msg"), nameIn = app.querySelector("#pf-name");
  const draw = () => {
    app.querySelector("#pf-pic").innerHTML = pic ? `<img src="${pic}" alt="">` : esc(initial(nameIn.value || "؟"));
    app.querySelector("#pf-clear").hidden = !pic;
    app.querySelector("#pf-show").textContent = nameIn.value.trim() || "لاعب";
  };
  draw();
  nameIn.oninput = draw;
  nameIn.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) app.querySelector("#pf-save").click(); };
  app.querySelector("#pf-file").onchange = async e => {
    const f = e.target.files?.[0]; if (!f) return;
    msg.textContent = "";
    try { pic = await picFromFile(f); picked = ""; draw(); mark(); }
    catch { msg.textContent = "ما قدرنا نقرأ هالصورة. جرّب صورة ثانية (JPG أو PNG)."; }
  };
  app.querySelector("#pf-clear").onclick = () => { pic = ""; picked = ""; draw(); mark(); };
  const list = app.querySelector("#av-list");
  const mark = () => list.querySelectorAll(".av-pick").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.src === picked)));
  const openCat = cat => {
    avCat = cat; list.innerHTML = avatarGrid(cat); mark();
    app.querySelectorAll(".av-cat").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.cat === cat)));
  };
  openCat(avCat);
  app.querySelectorAll(".av-cat").forEach(b => b.onclick = () => openCat(b.dataset.cat));
  list.onclick = async e => {
    const b = e.target.closest(".av-pick"); if (!b) return;
    msg.textContent = "";
    try { pic = await picFromFile(await (await fetch(b.dataset.src)).blob()); picked = b.dataset.src; draw(); mark(); } // up to the preview and the save button
    catch { msg.textContent = "ما قدرنا نحمّل الصورة. جرّب مرة ثانية."; }
    toTop();
  };
  app.querySelector("#pf-back").onclick = leave;
  app.querySelector("#pf-save").onclick = () => {
    setName(nameIn.value); setPic(pic);
    setup.names[0] = profile().name;
    showMe(); leave();
  };
}

// ---------- State ----------
let S = null;
let setup = { mode: "solo", names: [profile().name, ""], timer: true };
let tick = null;

function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function bestSolo() { return bestOf(G); }
function saveBest(v) { try { if (v > bestSolo()) localStorage.setItem(bestKey(G), String(v)); } catch {} }

const app = document.getElementById("app");
const hud = document.getElementById("hud");

function renderHud() {
  const pill = (label, n, me) => `<span class="pill${me ? " me" : ""}">${label}<span class="sr">: </span><b>${n}</b></span>`;
  if (!S) { const b = bestSolo(); hud.innerHTML = b ? pill("أفضل نتيجة", b) : ""; return; }
  if (!S.online) { hud.innerHTML = S.players.map((p, i) => pill(esc(p.name), p.score, i === 0 && !S.vs)).join(""); return; }
  // With friends: a leaderboard. It unfolds with the results of each question; the final screen has its own ranking.
  const R = S.online.room;
  if (!R || !inMyRound() || R.phase === "done") { hud.innerHTML = ""; return; }
  const open = R.stage === "reveal";
  drawLeaderboard(hud, S.players.map(p => ({ id: p.id, name: p.name, score: p.score, pic: avatar(p), on: p.id === S.online.me, gain: open ? ansOf(R.answers[p.id], R.r)?.pts || 0 : 0 })), open);
}

// ---------- Worlds ----------
// Every game plays on its own world's material (worlds.js), and each answer lands as a document of that world.
const world = () => WORLDS[G.id];
const worldAttr = () => `data-world="${G.id}"${world().dark ? " data-dark" : ""}`;
const paper = html => `<div class="paper" ${worldAttr()}>${html}</div>`;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Screens ----------
function home() {
  stopTimer(); leaveOnline(); S = null; applyTheme(G.id); renderHud(); screen = "home";
  toTop();
  const pairs = isSync() && setup.mode !== "online"; // the same-word game needs friends: teams on this device, or online
  const online = setup.mode === "online";
  const me = profile();
  app.innerHTML = `
  <section class="sheet home pop">${paper(`
    <div class="home-head">
      <h1>${isEn() ? esc(tr(G.hero)) : G.hero.replace(G.work || G.name, w => `<em class="work">${w}</em>`)}</h1>
      ${G.how ? `<p class="lead how-line">${G.how}</p>` : ""}
    </div>
    <div class="setup">
      <div class="modes" role="group" aria-label="طريقة اللعب">
        ${isSync() ? `<button class="mode" id="m-solo" aria-pressed="${pairs}">${ICONS.users}<span><b>فرق</b><span>على جهاز واحد، عضوين من كل فريق</span></span></button>`
          : `<button class="mode" id="m-solo" aria-pressed="${!online}">${ICONS.user}<span><b>لحالي</b><span>اكسر أفضل نتيجة لك</span></span></button>`}
        <button class="mode" id="m-on" aria-pressed="${online}" ${db ? "" : "disabled"}>${ICONS.users}<span><b>أونلاين</b><span>${db ? "مع أصحابك، برمز غرفة" : "يشتغل من رابط https فقط."}</span></span></button>
      </div>
      <div class="setup-row">
        <button class="me-chip" id="home-me" type="button">${avatar(me)}<span>${me.name ? `تلعب باسم <b>${esc(me.name)}</b>` : "سوّ ملفك: اسمك وصورتك"}</span>${ICONS.edit}</button>
        <label class="switch">${ICONS.clock}<span class="grow">مؤقت ${TIME_LIMIT} ثانية لكل سؤال</span><input type="checkbox" id="tmr" ${setup.timer ? "checked" : ""}><span class="track"></span></label>
      </div>
    </div>
    ${noteHTML()}
    <div class="actions"><button class="link-btn" id="to-hub">رجوع للقسم</button><button class="btn lg" id="go">${pairs ? "جهّزوا الفرق" : G.start}${ICONS.forward}</button></div>`)}
  </section>`;
  app.querySelector("#to-hub").onclick = backToList;
  const keep = () => { setup.timer = app.querySelector("#tmr").checked; };
  app.querySelector("#home-me").onclick = () => { keep(); profileScreen(home); };
  app.querySelector("#m-solo").onclick = () => { keep(); setup.mode = "solo"; home(); };
  app.querySelector("#m-on").onclick = () => { keep(); setup.mode = "online"; home(); };
  app.querySelector("#go").onclick = () => { keep(); if (online) onlineScreen(); else if (pairs) openTeams({ pairs: true, timer: setup.timer, back: home }); else start(); };
}

// ---------- Online (2–5 browsers with a room code; the room creator's browser runs the room) ----------
// The host's browser is the referee: it alone knows the whole question order, opens one question at a time
// for everyone, keeps the clock, and checks every answer itself from the text the player typed.
// A player's browser never says "my answer is number N": it can't pick the rarest answer, or answer late.
// Messages are encrypted and signed (see net.js).
const db = secureOK; // online play needs https
let screen = "home";
const MAX_PLAYERS = 5;
const BEAT = 3000;          // host re-sends the room, players ping, this often
const GONE_AFTER = 60000;   // silence longer than this = that player (or the host) left. Long on purpose: a phone
                            // that locks its screen or switches apps goes quiet for a while, then comes back.
const GRACE = 3000;         // extra time the host allows for an answer to arrive
const REVEAL_WAIT = 25000;  // with the timer on, the next question opens this long after the results at the latest

function leaveOnline() {
  const O = S?.online; if (!O) return;
  clearTimeout(O.slowTimer);
  O.timers.forEach(clearInterval); O.timers = [];
  if (O.net && !O.closing) O.net.send(O.isHost ? "down" : "up", { t: O.isHost ? "closed" : "bye" });
  O.closing = true;
  const net = O.net; O.net = null;
  if (net) setTimeout(() => net.close(), 600); // let the goodbye go out first
}
function fail(message) { leaveOnline(); S = null; renderHud(); onlineScreen(message); }
addEventListener("pagehide", () => leaveOnline());

function onlineScreen(err = "") {
  screen = "online-setup";
  const name = setup.names[0].trim();
  app.innerHTML = `
  <section class="sheet narrow pop">
    <div class="stack">
      <h2>أنشئ غرفة، أو ادخل غرفة صديقك</h2>
      <p class="lead">أونلاين من 2 إلى ${MAX_PLAYERS} لاعبين. اسمك وصورتك يطلعون عند الكل.</p>
    </div>
    <div class="name-row">${avatar(profile())}<div class="field grow"><label for="on-name">اسمك</label><input type="text" id="on-name" maxlength="${NAME_MAX}" placeholder="مثلًا: ${G.ph[0]}" value="${esc(name)}" autocomplete="nickname"></div></div>
    <div class="split">
      <div class="box">
        <h3>غرفة جديدة</h3>
        <p class="muted">يطلع لك رمز من ${CODE_LEN} حروف ترسله لأصحابك (لين ${MAX_PLAYERS - 1} لاعبين معك). خلّ الصفحة مفتوحة لين تخلصون.</p>
        <label class="switch">${ICONS.clock}<span style="flex:1">مؤقت ${TIME_LIMIT} ثانية</span><input type="checkbox" id="on-tmr" ${setup.timer ? "checked" : ""}><span class="track"></span></label>
        <button class="btn" id="on-create">أنشئ غرفة</button>
      </div>
      <div class="box">
        <h3>عندي رمز</h3>
        <p class="muted">اكتب الرمز اللي وصلك من صاحب الغرفة.</p>
        <input type="text" id="on-code" class="code-input" maxlength="${CODE_LEN + 2}" placeholder="${"ABC234".slice(0, CODE_LEN)}" aria-label="رمز الغرفة" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <button class="btn" id="on-join">ادخل الغرفة</button>
      </div>
    </div>
    <div class="msg" id="on-msg" aria-live="polite">${esc(err)}</div>
    <div class="actions"><button class="link-btn" id="on-back">رجوع</button></div>
  </section>`;
  const msg = app.querySelector("#on-msg");
  const getName = () => { const n = cleanName(app.querySelector("#on-name").value); setup.names[0] = n; if (n) { setName(n); showMe(); } return n; };
  const busy = on => app.querySelectorAll(".btn").forEach(b => b.disabled = on);
  app.querySelector("#on-back").onclick = home;
  app.querySelector("#on-create").onclick = () => {
    const n = getName(); if (!n) { msg.textContent = "اكتب اسمك أولًا."; return; }
    setup.timer = app.querySelector("#on-tmr").checked;
    busy(true); msg.innerHTML = `<span class="spin"></span>ننشئ الغرفة…`;
    hostRoom(n);
  };
  app.querySelector("#on-join").onclick = () => {
    const n = getName(); if (!n) { msg.textContent = "اكتب اسمك أولًا."; return; }
    const code = cleanCode(app.querySelector("#on-code").value);
    if (!validCode(code)) { msg.textContent = `الرمز ${CODE_LEN} حروف وأرقام، مثل اللي وصلك من صاحب الغرفة.`; return; }
    busy(true); msg.innerHTML = `<span class="spin"></span>ندوّر على الغرفة…`;
    joinRoom(code, n);
  };
}

// Room = the shared truth. The host owns it and sends a full copy to everyone on every change.
// { v, bank, game, round, phase: "lobby"|"play"|"done", timer, players: [{id,name,left}], roster: [ids playing this round],
//   r: question number now, stage: "ask"|"reveal", order: question indexes up to r (never ahead), left: ms left to answer,
//   ready: [ids done reading the results], answers: {id: {r0: {idx, pts, text, timedOut}}},
//   rates: {r0: [percent per answer]} (the host fixes each question's percents once, so everyone scores alike) }
function makeState(code, isHost) {
  S = {
    vs: true, timer: setup.timer, players: [], order: [], qi: 0, turn: 0, answers: [], history: [], rates: [],
    online: { code, isHost, me: null, hostId: null, room: null, round: -1, net: null, timers: [], lastSeen: new Map(), joined: false, lastRoom: 0,
      slowTimer: null, closing: false, hostGone: false, pending: null, ready: null, shown: "", askEnds: 0, pics: {}, beats: 0 },
  };
  return S.online;
}
const activePlayers = R => R.players.filter(p => !p.left);
function ansOf(answers, qi) { return answers?.["r" + qi]; }
function isLeft(R, id) { return !!R.players.find(p => p.id === id)?.left; }
function allAnswered(R, qi) { return R.roster.every(id => isLeft(R, id) || ansOf(R.answers[id], qi)); }
function allReady(R) { return R.roster.every(id => isLeft(R, id) || R.ready.includes(id)); }
// Crypto setup for a room; fails on old browsers or plain http.
async function prepareRoom(O) {
  const [secrets, ident] = await Promise.all([roomSecrets(O.code), newIdentity()]);
  O.secrets = secrets; O.ident = ident; O.me = ident.id;
}

// ----- host side -----
async function hostRoom(name) {
  const O = makeState(newCode(), true);
  O.slowTimer = setTimeout(() => { if (screen !== "lobby" && S?.online === O) fail("ما قدرنا ننشئ الغرفة. تأكد من الإنترنت وجرّب مرة ثانية."); }, 15000);
  try { await prepareRoom(O); } catch { if (S?.online === O) fail("متصفحك ما يدعم اللعب أونلاين. جرّب متصفح ثاني."); return; }
  if (S?.online !== O) return;
  O.hostId = O.me;
  O.pics[O.me] = profile().pic;
  O.room = { v: PROTOCOL, bank: bankId(QUESTIONS), game: G.id, round: 0, phase: "lobby", timer: setup.timer, players: [{ id: O.me, name, left: false }],
    roster: [], r: 0, stage: "ask", order: [], left: 0, ready: [], answers: {} };
  O.net = connect({ ...O.secrets, ident: O.ident, listen: "up", onMsg: (from, m) => { if (S?.online === O) hostOnMsg(from, m); }, onReady: () => {
    if (S?.online !== O) return;
    clearTimeout(O.slowTimer);
    applyRoom();
    O.timers.push(setInterval(() => {
      const now = Date.now();
      for (const p of O.room.players) if (p.id !== O.me && !p.left && now - (O.lastSeen.get(p.id) || 0) > GONE_AFTER) hostDrop(p.id);
      hostBroadcast();
      if (++O.beats % 5 === 0) hostSendPics();
    }, BEAT));
    O.timers.push(setInterval(hostClock, 500));
  } });
}

function hostOnMsg(from, m) {
  const O = S.online, R = O.room;
  O.lastSeen.set(from, Date.now());
  const p = R.players.find(x => x.id === from);
  if (m.t === "hello") {
    if (p && !p.left) return hostBroadcast(); // they missed the room: send it again
    const name0 = cleanName(m.name) || "لاعب";
    // Back after a lost connection (same page): their place and points are still here.
    if (p) { p.left = false; p.name = name0; O.pics[from] = cleanPic(m.pic); hostChanged(); return; }
    // Back after reloading the page (a new id), mid-round: take over the dropped player with the same name.
    const old = R.phase === "play" && R.players.find(x => x.id !== O.me && x.name === name0 && (x.left || Date.now() - (O.lastSeen.get(x.id) || 0) > 4000));
    if (old) {
      const was = old.id;
      old.id = from; old.left = false;
      if (R.answers[was]) { R.answers[from] = R.answers[was]; delete R.answers[was]; }
      R.roster = R.roster.map(id => id === was ? from : id); R.ready = R.ready.map(id => id === was ? from : id);
      O.pics[from] = cleanPic(m.pic) || O.pics[was] || "";
      hostChanged(); hostSendPics(); return;
    }
    if (R.phase === "play") return O.net.send("down", { t: "reject", to: from, why: "started" });
    if (activePlayers(R).length >= MAX_PLAYERS) return O.net.send("down", { t: "reject", to: from, why: "full" });
    const name = cleanName(m.name) || "لاعب";
    if (p) { p.name = name; p.left = false; } else R.players.push({ id: from, name, left: false });
    O.pics[from] = cleanPic(m.pic);
    hostChanged(); hostSendPics();
  } else if (m.t === "answer") hostTakeAnswer(from, m);
  else if (m.t === "ready") hostTakeReady(from, m);
  else if (m.t === "bye") hostDrop(from);
}

// The host checks the answer itself, from what the player typed, on its own clock.
function hostTakeAnswer(id, m) {
  const O = S.online, R = O.room;
  if (R.phase !== "play" || R.stage !== "ask" || m.round !== R.round || m.r !== R.r || !R.roster.includes(id) || isLeft(R, id)) return;
  const mine = (R.answers[id] ||= {});
  if (mine["r" + R.r]) return;
  const late = R.timer && Date.now() > O.deadline;
  const text = late ? "" : String(m.text ?? "").trim().slice(0, 60);
  const Q = QUESTIONS[O.fullOrder[R.r]], idx = text && !isSync() ? findAnswer(Q, text) : -1;
  const rates = (R.rates ||= {})["r" + R.r] ||= ratesNow(Q);
  mine["r" + R.r] = { idx, pts: idx >= 0 ? pointsFor(rates[idx], rates) : 0, text, timedOut: late || !!m.timedOut };
  if (allAnswered(R, R.r)) hostCloseQuestion();
  hostChanged();
}

function hostTakeReady(id, m) {
  const R = S.online.room;
  if (R.phase !== "play" || R.stage !== "reveal" || m.round !== R.round || m.r !== R.r || !R.roster.includes(id) || R.ready.includes(id)) return;
  R.ready.push(id);
  if (allReady(R)) hostNextQuestion();
  hostChanged();
}

function hostCloseQuestion() {
  const O = S.online, R = O.room;
  for (const id of R.roster) if (!ansOf(R.answers[id], R.r)) (R.answers[id] ||= {})["r" + R.r] = { idx: -1, pts: 0, text: "", timedOut: true };
  if (isSync()) { // the room scores only if every player still here wrote the same word
    const ids = R.roster.filter(id => !isLeft(R, id)), Q = QUESTIONS[O.fullOrder[R.r]];
    const { pts } = syncScore(Q, ids.map(id => ansOf(R.answers[id], R.r).text));
    ids.forEach(id => { R.answers[id]["r" + R.r].pts = pts; });
  }
  (R.rates ||= {})["r" + R.r] ||= ratesNow(QUESTIONS[O.fullOrder[R.r]]);
  R.stage = "reveal"; R.ready = []; O.revealAt = Date.now();
}

function hostNextQuestion() {
  const O = S.online, R = O.room;
  if (R.r >= TOTAL_Q - 1) { R.phase = "done"; return; }
  R.r++; R.stage = "ask"; R.ready = []; R.order = O.fullOrder.slice(0, R.r + 1);
  prefetchRates(QUESTIONS[O.fullOrder[R.r]]);
  O.deadline = Date.now() + TIME_LIMIT * 1000 + GRACE;
}

// Time's up: close the question, or move on from the results.
function hostClock() {
  const O = S?.online, R = O?.room;
  if (!R || !O.isHost || R.phase !== "play" || !R.timer) return;
  const now = Date.now();
  if (R.stage === "ask" && now > O.deadline) { hostCloseQuestion(); hostChanged(); }
  else if (R.stage === "reveal" && now > O.revealAt + REVEAL_WAIT) { hostNextQuestion(); hostChanged(); }
}

function hostDrop(id) {
  const O = S?.online;
  if (!O || !O.isHost || O.closing) return;
  const R = O.room, p = R.players.find(p => p.id === id);
  if (!p || p.left) return;
  p.left = true;
  if (R.phase === "play" && R.stage === "ask" && allAnswered(R, R.r)) hostCloseQuestion();
  else if (R.phase === "play" && R.stage === "reveal" && allReady(R)) hostNextQuestion();
  hostChanged();
}

function hostBroadcast() {
  const O = S.online, R = O.room;
  R.left = R.phase === "play" && R.stage === "ask" && R.timer ? Math.max(0, O.deadline - GRACE - Date.now()) : 0;
  O.net?.send("down", { t: "room", room: R });
}

function hostChanged() { hostBroadcast(); applyRoom(); }
// Pictures go in their own message (only when someone joins, and now and then), not in every room update.
function hostSendPics() {
  const O = S.online, ids = new Set(O.room.players.map(p => p.id)), pics = {};
  for (const [id, pic] of Object.entries(O.pics)) if (pic && ids.has(id)) pics[id] = pic;
  O.net?.send("down", { t: "pics", pics });
}

function hostStartRound() {
  const O = S.online, R = O.room, now = Date.now();
  // anyone silent for a few seconds closed their page without saying bye
  R.players.forEach(p => { if (p.id !== O.me && now - (O.lastSeen.get(p.id) || 0) > 30000) p.left = true; });
  R.players = activePlayers(R);
  if (R.players.length < 2) return;
  O.fullOrder = pickOrder();
  countPlay(G.id);
  R.round++; R.phase = "play"; R.r = 0; R.stage = "ask"; R.order = O.fullOrder.slice(0, 1);
  R.roster = R.players.map(p => p.id); R.answers = {}; R.ready = []; R.rates = {};
  prefetchRates(QUESTIONS[O.fullOrder[0]]);
  O.deadline = now + TIME_LIMIT * 1000 + GRACE;
  hostChanged();
}

// ----- guest side -----
async function joinRoom(code, name) {
  const O = makeState(code, false);
  O.slowTimer = setTimeout(() => { if (!O.joined && S?.online === O) fail("ما لقينا غرفة بهالرمز. تأكد منه، وتأكد إن صاحب الغرفة فاتح الصفحة وإن الكل محدّث الصفحة."); }, 15000);
  try { await prepareRoom(O); } catch { if (S?.online === O) fail("متصفحك ما يدعم اللعب أونلاين. جرّب متصفح ثاني."); return; }
  if (S?.online !== O) return;
  const hello = () => O.net?.send("up", { t: "hello", name, pic: profile().pic });
  O.hello = hello;
  O.net = connect({ ...O.secrets, ident: O.ident, listen: "down", onMsg: (from, m) => { if (S?.online === O) guestOnMsg(from, m); }, onReady: () => {
    if (S?.online !== O) return;
    hello();
    O.timers.push(setInterval(() => {
      if (!O.joined) return hello();
      O.net?.send("up", { t: "ping" });
      // messages can get lost on the way: repeat what the host hasn't taken yet
      if (O.pending) O.net?.send("up", O.pending);
      if (O.ready) O.net?.send("up", O.ready);
      if (Date.now() - O.lastRoom > GONE_AFTER) hostLeft();
    }, BEAT));
  } });
}

function hostLeft() {
  const O = S?.online;
  if (!O || O.closing || O.hostGone) return;
  O.hostGone = true;
  if (screen === "finish") { finishRoomInfo(); leaveOnline(); return; }
  fail("صاحب الغرفة طلع أو انقطع اتصاله. ابدأوا غرفة جديدة.");
}

function guestOnMsg(from, m) {
  const O = S.online;
  if (O.hostId && from !== O.hostId) return; // only listen to the host we joined
  if (m.t === "reject" && m.to === O.me) return fail(m.why === "full" ? `الغرفة مليانة (${MAX_PLAYERS} لاعبين).` : "الجولة بادية. انتظر لين تخلص وادخل بالرمز مرة ثانية.");
  if (m.t === "closed" && O.hostId) return hostLeft();
  if (m.t === "pics" && O.hostId && m.pics && typeof m.pics === "object") {
    O.pics = {};
    for (const [id, pic] of Object.entries(m.pics).slice(0, 20)) { const ok = cleanPic(pic); if (ok) O.pics[String(id).slice(0, 40)] = ok; }
    syncPlayers();
    if (screen === "lobby") lobby(); else if (screen === "finish") finishPics();
    return;
  }
  if (m.t !== "room" || !m.room || typeof m.room !== "object") return;
  if (!O.hostId && !(Array.isArray(m.room.players) && m.room.players.some(p => p?.id === O.me && !p.left))) return; // not let in yet
  if (m.room.v !== PROTOCOL) return fail("نسخة اللعبة عند صاحب الغرفة مختلفة. خلّوا الكل يحدّث الصفحة.");
  if (m.room.game !== G.id && GAMES[m.room.game]) {
    // the host's game: switch to it (loading its bank), then read this message again (the host re-sends the room anyway)
    selectGame(m.room.game).then(ok => ok && S?.online === O && guestOnMsg(from, m));
    return;
  }
  if (m.room.bank !== bankId(QUESTIONS)) return fail("نسخة اللعبة عند صاحب الغرفة مختلفة. خلّوا الكل يحدّث الصفحة.");
  const R = cleanRoom(m.room);
  if (!R) return;
  if (!R.players.some(p => p.id === O.me && !p.left)) {
    // The host dropped us while we were away: say hello again; it puts us back. Give up only if it keeps not.
    if ((O.rejoins = (O.rejoins || 0) + 1) > 8) return fail("انقطع اتصالك بالغرفة. ادخل بالرمز مرة ثانية باسمك نفسه، وترجع بنقاطك.");
    O.hello?.(); return;
  }
  O.rejoins = 0;
  O.hostId = from;
  O.joined = true;
  O.lastRoom = Date.now();
  clearTimeout(O.slowTimer);
  if (O.pending && (R.round !== O.pending.round || R.r !== O.pending.r || R.stage !== "ask" || ansOf(R.answers[O.me], R.r))) O.pending = null;
  if (O.ready && (R.round !== O.ready.round || R.r !== O.ready.r || R.stage !== "reveal" || R.ready.includes(O.me))) O.ready = null;
  O.room = R;
  applyRoom();
}

// What the host sends is checked before use: right shapes, sizes and ranges only, points recomputed here.
function cleanRoom(R) {
  const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  if (!Array.isArray(R.players) || !Array.isArray(R.roster) || !Array.isArray(R.order) || !Array.isArray(R.ready)) return null;
  const phase = ["lobby", "play", "done"].includes(R.phase) ? R.phase : null, stage = ["ask", "reveal"].includes(R.stage) ? R.stage : null;
  if (!phase || !stage || !int(R.round, 0, 1e6) || !int(R.r, 0, TOTAL_Q - 1)) return null;
  const order = R.order.slice(0, TOTAL_Q);
  if (!order.every(i => int(i, 0, QUESTIONS.length - 1)) || (phase !== "lobby" && order.length !== R.r + 1)) return null;
  const players = R.players.slice(0, 20).map(p => ({ id: String(p?.id ?? "").slice(0, 40), name: cleanName(p?.name) || "لاعب", left: !!p?.left }));
  const roster = R.roster.slice(0, MAX_PLAYERS).map(String);
  const rates = {};
  order.forEach((qIdx, r) => { const Q = QUESTIONS[qIdx], v = cleanRates(R.rates?.["r" + r], Q.a.length); if (v) rates["r" + r] = v; });
  const answers = {};
  if (R.answers && typeof R.answers === "object") for (const id of roster) {
    const src = R.answers[id];
    if (!src || typeof src !== "object") continue;
    const d = {};
    order.forEach((qIdx, r) => {
      const a = src["r" + r]; if (!a || typeof a !== "object") return;
      const Q = QUESTIONS[qIdx], idx = int(a.idx, 0, Q.a.length - 1) ? a.idx : -1;
      d["r" + r] = { idx, pts: idx >= 0 ? pointsFor((rates["r" + r] || priorOf(Q))[idx], rates["r" + r] || priorOf(Q)) : 0, text: String(a.text ?? "").slice(0, 60), timedOut: !!a.timedOut };
      if (isSync()) d["r" + r].pts = a.pts === SYNC_PTS ? SYNC_PTS : 0; // no answer list to work it out from: the host compared the words
    });
    answers[id] = d;
  }
  return { round: R.round, phase, stage, r: R.r, game: G.id, order, timer: !!R.timer, left: int(R.left, 0, 600000) ? R.left : 0,
    players, roster, ready: R.ready.slice(0, MAX_PLAYERS).map(String), answers, rates };
}

// ----- both sides -----
function inMyRound() { const O = S.online, R = O.room; return R.phase !== "lobby" && R.roster.includes(O.me) && R.round === O.round; }

function syncPlayers() {
  const O = S.online, R = O.room;
  const ids = inMyRound() ? R.roster : activePlayers(R).map(p => p.id);
  const ordered = ids.includes(O.me) ? [O.me, ...ids.filter(id => id !== O.me)] : ids;
  S.players = ordered.map(id => {
    const p = R.players.find(x => x.id === id);
    // The open question's points stay hidden until everyone has answered: nobody's total moves before the results.
    const open = R.phase === "play" && R.stage === "ask" ? "r" + R.r : "";
    const score = inMyRound() ? Object.entries(R.answers[id] || {}).reduce((s, [k, a]) => s + (k === open ? 0 : a.pts || 0), 0) : 0;
    return { id, name: p?.name || "لاعب", pic: O.pics[id] || "", score, left: !!p?.left };
  });
  renderHud();
}

// Called after every room change: moves this screen along.
function applyRoom() {
  const O = S.online, R = O.room;
  if (!R) return;
  if (R.phase !== "lobby" && R.roster.includes(O.me) && R.round !== O.round) { O.round = R.round; O.shown = ""; S.history = []; S.rates = []; }
  syncPlayers();
  if (!inMyRound()) { lobby(); return; }
  S.order = R.order; S.timer = R.timer; S.qi = R.r;
  if (R.phase === "done") { if (screen === "finish") finishRoomInfo(); else finish(); return; }
  const key = `${R.round}:${R.r}:${R.stage}`;
  if (R.stage === "ask") {
    const sent = ansOf(R.answers[O.me], R.r) || (O.pending && O.pending.round === R.round && O.pending.r === R.r);
    if (sent) { if (O.shown !== key + "w" || screen !== "wait") { O.shown = key + "w"; waitScreen(); } else refreshWait(); }
    else if (O.shown !== key) { O.shown = key; O.askEnds = Date.now() + R.left; screen = "ask"; askScreen(0); }
  } else {
    const done = R.ready.includes(O.me) || (O.ready && O.ready.round === R.round && O.ready.r === R.r);
    if (done) { if (O.shown !== key + "+" || screen !== "wait") { O.shown = key + "+"; waitScreen(); } else refreshWait(); }
    else if (O.shown !== key) { O.shown = key; onlineReveal(); }
  }
}

const flapped = new Set(); // room codes already flipped in: a re-drawn lobby shows them still
function lobby() {
  stopTimer(); screen = "lobby";
  const O = S.online, R = O.room;
  const ps = activePlayers(R);
  const between = R.phase !== "lobby";
  app.innerHTML = `
  <section class="sheet narrow pop">
    <div class="stack">
      <h2>${O.isHost ? "أرسل هالرمز لأصحابك" : R.phase === "play" ? "دخلت الغرفة، والجولة الحالية شغالة" : "دخلت الغرفة"}</h2>
      <p class="lead">غرفة ${esc(G.name)} · ${ps.length} من ${MAX_PLAYERS} لاعبين</p>
    </div>
    <div class="code-wrap"><div class="code" aria-label="رمز الغرفة" dir="ltr">${esc(O.code)}</div><button class="icon-btn copy" id="lb-copy" type="button" aria-label="انسخ الرمز" title="انسخ الرمز">${ICONS.copy}</button></div>
    <p class="muted">${O.isHost ? `كل واحد يفتح نفس رابط اللعبة، يختار «أونلاين» ثم «عندي رمز» ويكتب الرمز.` : between ? "تدخل معهم من الجولة الجاية أول ما يبدأها صاحب الغرفة." : "ننتظر صاحب الغرفة يبدأ اللعبة."}</p>
    <ul class="plist">
      ${ps.map(p => `<li>${avatar({ name: p.name, pic: O.pics[p.id] || "" })}<span class="grow">${esc(p.name)}</span><small>${p.id === O.me ? "أنت" : p.id === O.hostId ? "صاحب الغرفة" : "جاهز"}</small></li>`).join("")}
      ${ps.length < MAX_PLAYERS ? `<li class="wait"><span class="spin"></span>ننتظر لاعبين ثانيين…</li>` : ""}
    </ul>
    <div class="msg" id="lobby-msg" aria-live="polite">${O.isHost && ps.length < 2 ? "تحتاج لاعب واحد على الأقل معك عشان تبدأ." : ""}</div>
    <div class="actions">
      <button class="link-btn" id="lb-back">اطلع من الغرفة</button>
      ${O.isHost ? `<button class="btn lg" id="lb-start" ${ps.length < 2 ? "disabled" : ""}>ابدأ اللعبة (${ps.length} لاعبين)</button>` : ""}
    </div>
  </section>`;
  app.querySelector("#lb-back").onclick = home;
  splitFlap(app.querySelector(".code"), O.code, { animate: !flapped.has(O.code) });
  flapped.add(O.code);
  const copy = app.querySelector("#lb-copy");
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(O.code); } catch { return; }
    copy.innerHTML = ICONS.check; setTimeout(() => { copy.innerHTML = ICONS.copy; }, 1500);
  };
  const st = app.querySelector("#lb-start");
  if (st) st.onclick = hostStartRound;
}

// Waiting for the others. After answering you see only your own answer, its rarity and its points;
// everyone else's answers, the full list and the new totals open when the whole room has answered.
function waitScreen() {
  stopTimer(); screen = "wait";
  const R = S.online.room, asking = R.stage === "ask";
  app.innerHTML = `
  <section class="sheet narrow pass pop">
    <p class="count">السؤال ${S.qi + 1} من ${TOTAL_Q}</p>
    ${asking ? `<p class="q-mini">${currentQ().q}</p><div class="answers-now" id="w-mine"></div>` : ""}
    <h2 id="w-names"></h2>
    <p class="lead">${asking ? (isSync() ? `كلمات الباقين تطلع أول ما يكتب الكل${R.timer ? " أو يخلص الوقت" : ""}.` : `إجابات الباقين ونقاطهم تطلع أول ما يجاوب الكل${R.timer ? " أو يخلص الوقت" : ""}.`) : `السؤال الجاي يطلع للكل مع بعض أول ما يخلصون قراءة النتائج${R.timer ? "، أو بعد شوي" : ""}.`}</p>
    <button class="link-btn" id="w-back">اطلع من الغرفة</button>
  </section>`;
  app.querySelector("#w-back").onclick = home;
  refreshWait();
}
// Updates the wait screen in place: who is still answering, and my own result once the host checked it.
function refreshWait() {
  const O = S.online, R = O.room, asking = R.stage === "ask";
  const waiting = S.players.filter(p => !p.left && (asking ? !ansOf(R.answers[p.id], S.qi) : !R.ready.includes(p.id))).map(p => esc(p.name));
  const names = `<span class="spin"></span>ننتظر ${waiting.length ? waiting.join("، ") : "الباقين"}`;
  const h = app.querySelector("#w-names");
  if (h && h.dataset.k !== names) { h.dataset.k = names; h.innerHTML = names; }
  const box = app.querySelector("#w-mine");
  if (!box) return;
  const a = ansOf(R.answers[O.me], S.qi) || (O.pending?.r === S.qi && O.pending?.round === R.round && isSync() ? { text: O.pending.text, idx: -1, pts: 0 } : null);
  const k = a ? `${a.idx}:${a.pts}:${a.text}` : "-";
  if (box.dataset.k === k) return;
  box.dataset.k = k;
  if (!a) { box.innerHTML = `<div class="result-banner"><span class="spin"></span><div class="rb-main"><span class="ans">نتحقق من إجابتك…</span></div></div>`; return; }
  box.innerHTML = bannerHTML(a, currentQ(), R.rates?.["r" + S.qi] || priorOf(currentQ()), "");
  countUp(box.querySelectorAll(".pts[data-count]"));
  if (!isSync()) sfx(a.idx >= 0 ? (a.pts >= 82 ? "rare" : "correct") : "wrong");
}

// My answer: the host checks it. (idx and pts worked out on this screen are not sent.)
function onlineRecord(text, timedOut) {
  const O = S.online, R = O.room;
  const m = { t: "answer", round: R.round, r: R.r, text: text.slice(0, 60), timedOut };
  if (O.isHost) { hostTakeAnswer(O.me, m); return; }
  O.pending = m;
  O.net?.send("up", m);
  applyRoom();
}

// Done reading the results.
function onlineNext() {
  const O = S.online, R = O.room;
  const m = { t: "ready", round: R.round, r: R.r };
  if (O.isHost) { hostTakeReady(O.me, m); return; }
  O.ready = m;
  O.net?.send("up", m);
  applyRoom();
}

function onlineReveal() {
  stopTimer(); screen = "reveal";
  const R = S.online.room;
  S.answers = S.players.map((p, i) => { const a = ansOf(R.answers[p.id], S.qi); return a ? { p: i, ...a } : null; }).filter(Boolean);
  (S.rates ||= [])[S.qi] = R.rates?.["r" + S.qi] || priorOf(currentQ());
  reveal();
}

function onlineHistory() {
  const R = S.online.room;
  return S.order.map((qIdx, i) => ({
    q: QUESTIONS[qIdx].q, rates: R.rates?.["r" + i] || priorOf(QUESTIONS[qIdx]),
    answers: S.players.map((p, pi) => ({ p: pi, ...(ansOf(R.answers[p.id], i) || { idx: -1, pts: 0 }) })),
  }));
}

function finishRoomInfo() {
  const el = app.querySelector("#room-info");
  if (!el || !S?.online) return;
  const O = S.online, R = O.room;
  const here = activePlayers(R);
  const again = app.querySelector("#again");
  if (again) again.disabled = here.length < 2;
  if (O.hostGone) { el.textContent = "صاحب الغرفة طلع، فما يمدي تبدأ جولة جديدة بهالغرفة."; return; }
  el.style.color = "var(--ink)";
  el.innerHTML = `في الغرفة الآن: <b>${here.map(p => esc(p.name)).join("، ")}</b> · الرمز <b dir="ltr">${esc(O.code)}</b> (يقدر أحد جديد يدخل قبل الجولة الجاية)` +
    (O.isHost ? (here.length < 2 ? "<br>تحتاج لاعب واحد على الأقل معك." : "") : `<br><span class="spin"></span>ننتظر صاحب الغرفة يبدأ جولة جديدة…`);
}

function start() {
  toTop(); screen = "home"; // wherever it was started from: leaving asks first, then goes to the game's page
  const vs = setup.mode === "vs";
  const names = vs
    ? [setup.names[0].trim() || "اللاعب ١", setup.names[1].trim() || "اللاعب ٢"]
    : [profile().name || "أنت"];
  S = {
    vs, timer: setup.timer,
    players: names.map((n, i) => ({ name: n, pic: i === 0 && !vs ? profile().pic : "", score: 0 })),
    order: pickOrder(),
    qi: 0, turn: 0, answers: [], history: [], rates: [],
  };
  countPlay(G.id);
  try { localStorage.setItem(LAST, G.id); } catch {}
  renderHud();
  beginQuestion();
}

function currentQ() { return QUESTIONS[S.order[S.qi]]; }
function turnOrder() { return S.vs ? (S.qi % 2 === 0 ? [0, 1] : [1, 0]) : [0]; }

function beginQuestion() { S.turn = 0; S.answers = []; prefetchRates(currentQ()); nextTurn(); }

function nextTurn() {
  const p = turnOrder()[S.turn];
  if (S.vs) passScreen(p); else askScreen(p);
}

function passScreen(p) {
  stopTimer();
  const first = S.turn === 0;
  app.innerHTML = `
  <section class="sheet narrow pass pop">
    <div class="pass-icon">${ICONS.user}</div>
    <p class="count">السؤال ${S.qi + 1} من ${TOTAL_Q}</p>
    <h2>دور ${esc(S.players[p].name)}</h2>
    <p class="lead">${first ? "خلّ صاحبك يبعد عينه عن الشاشة." : `سلّم الجهاز لـ ${esc(S.players[p].name)}، وإجابة ${esc(S.players[turnOrder()[0]].name)} مخفية.`}</p>
    <button class="btn lg" id="ready">جاهز، اعرض السؤال</button>
  </section>`;
  app.querySelector("#ready").onclick = () => askScreen(p);
  app.querySelector("#ready").focus();
}

function dots() {
  return `<div class="dots" aria-hidden="true">${Array.from({ length: TOTAL_Q }, (_, i) => `<i class="${i < S.qi ? "done" : i === S.qi ? "on" : ""}"></i>`).join("")}</div>`;
}

function askScreen(p) {
  toTop();
  const Q = currentQ();
  app.innerHTML = `
  <section class="sheet narrow pop">${paper(`
    <div class="qnum"><span class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</span>${dots()}</div>
    ${S.vs && !S.online ? `<span class="who">${ICONS.user}يجاوب الآن: ${esc(S.players[p].name)}</span>` : ""}
    ${S.online ? `<span class="who">${ICONS.users}غرفة <span dir="ltr">${S.online.code}</span> · ${S.players.length} لاعبين</span>` : ""}
    ${isSync() ? `<p class="sync-word">${esc(Q.word)}</p>
    <p class="hint">اكتب <b>كلمة وحدة</b> مرتبطة فيها. النقاط تنحسب بس إذا كتبتوا <b>كلكم نفس الكلمة</b>، ففكّر وش بيكتبون أصحابك.</p>` : `<p class="qtext">${Q.q}</p>
    <p class="hint">فيه <b>${Q.a.length}</b> إجابة صحيحة. فكّر في الأندر.</p>`}
    ${S.timer ? `<div class="timer" id="tbar"><div class="track"><div class="fill"></div></div><span class="sec">${ICONS.clock}<b id="tsec"></b></span></div>` : ""}
    <form id="f" class="answer-form" autocomplete="off">
      <input type="text" id="ans" aria-label="إجابتك" placeholder="اكتب إجابتك هنا" enterkeyhint="send">
      <button class="btn" type="submit" aria-label="أرسل"><span>أرسل</span>${ICONS.send}</button>
    </form>
    <div class="ask-foot">${strikesHTML(0)}<button class="link-btn" id="skip" type="button">ما أعرف، تخطَّ</button></div>
    <div class="msg" id="msg" aria-live="polite"></div>
    <button class="link-btn claim" id="claim" type="button" hidden>متأكد إنها صح؟ بلّغنا وخذ محاولتك</button>`)}
  </section>`;
  const input = app.querySelector("#ans"), claim = app.querySelector("#claim");
  input.focus();
  const msg = app.querySelector("#msg");
  // Three tries: a wrong answer marks an X and you go again; the third X ends the question with 0.
  let strikes = 0;
  const tried = new Set();
  // Sure of it? The answer goes to us for review and the try comes back, once in a question.
  let claimed = false, wrong = "";
  claim.onclick = () => { claimed = true; claim.hidden = true; strikes--; markStrikes(strikes); S.misses[S.qi] = S.misses[S.qi].filter(x => x !== wrong); report(G.id, Q.q, [wrong]).catch(() => {}); msg.textContent = `وصلتنا «${wrong}» ونراجعها. رجعت لك المحاولة.`; input.focus(); };
  app.querySelector("#f").onsubmit = e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { msg.textContent = "اكتب إجابة أولًا."; return; }
    if (isSync()) {
      if (v.split(/\s+/).length > 2) { msg.textContent = "كلمة وحدة بس."; return; }
      return record(p, toArabic(v), -1);
    }
    const idx = findAnswer(Q, v);
    if (idx >= 0 && inAsk(Q.q, Q.a[idx][0])) { msg.textContent = "هذي مكتوبة في السؤال، جيب غيرها."; input.select(); return; } // costs nothing
    if (idx >= 0) return record(p, v, idx);
    if (severalNames(Q, v)) { msg.textContent = "اكتب اسم واحد بس. الإجابة اللي فيها أكثر من اسم ما تنحسب."; return; }
    const key = v.replace(/\s+/g, " ");
    if (tried.has(key)) { msg.textContent = "جرّبت هذي قبل. اكتب غيرها."; return; }
    tried.add(key); strikes++;
    ((S.misses ||= [])[S.qi] ||= []).push(key); // for "my answer is right" on the result
    claim.hidden = true;
    if (strikes >= MAX_STRIKES) return record(p, v, -1);
    sfx("wrong"); markStrikes(strikes);
    msg.textContent = `«${v}» مو من الإجابات. باقي لك ${MAX_STRIKES - strikes === 1 ? "محاولة وحدة" : "محاولتين"}.`;
    wrong = key; claim.hidden = claimed;
    input.select();
  };
  input.oninput = () => { msg.textContent = ""; };
  app.querySelector("#skip").onclick = () => record(p, "", -1);
  if (S.timer) startTimer(S.online ? (S.online.askEnds - Date.now()) / 1000 : TIME_LIMIT, () => record(p, input.value.trim(), input.value.trim() ? findAnswer(Q, input.value) : -1, true));
}

const MAX_STRIKES = 3;
const strikesHTML = n => `<span class="strikes" role="img" aria-label="المحاولات: ${MAX_STRIKES - n} من ${MAX_STRIKES} باقية">${Array.from({ length: MAX_STRIKES }, (_, i) => `<i class="${i < n ? "x" : ""}">${i < n ? ICONS.x : ""}</i>`).join("")}</span>`;
function markStrikes(n) { const el = app.querySelector(".strikes"); if (el) el.outerHTML = strikesHTML(n); }

function startTimer(seconds, onEnd) {
  stopTimer();
  let left = Math.max(1, Math.round(seconds));
  const bar = document.getElementById("tbar");
  const fill = bar.querySelector(".fill"), sec = document.getElementById("tsec");
  const show = () => { fill.style.width = (left / TIME_LIMIT * 100) + "%"; sec.textContent = left; bar.classList.toggle("low", left <= 8); };
  show();
  tick = setInterval(() => {
    left--;
    show();
    if (left <= 0) { stopTimer(); onEnd(); }
  }, 1000);
}
function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }

function record(p, text, idx, timedOut = false) {
  stopTimer();
  const Q = currentQ();
  const rates = (S.rates ||= [])[S.qi] ||= ratesNow(Q); // first answer of the question fixes them for everyone in it
  const pts = idx >= 0 ? pointsFor(rates[idx], rates) : 0;
  if (!isSync()) countAnswer(G.id, Q.q, idx >= 0 ? Q.a[idx][1] : "");
  logAnswer({ who: S.online ? profile().name : S.players.length > 1 ? S.players[p].name : profile().name, game: "rare", theme: G.id, q: Q.q, a: text, ok: idx >= 0 || isSync(), pts });
  if (S.online) { onlineRecord(text, timedOut); return; }
  S.players[p].score += pts;
  S.answers.push({ p, text, idx, pts, timedOut });
  renderHud();
  S.turn++;
  if (S.turn < turnOrder().length) nextTurn(); else reveal();
}

// One player's result: the answer, its rarity and points (or why it scored nothing).
function bannerHTML(a, Q, rates, name) {
  if (isSync()) return `<div class="result-banner ok"><span class="rb-icon">${ICONS.edit}</span><div class="rb-main">${name}<span class="ans">${a.text ? esc(a.text) : "ما كتب شي"}</span><span class="sub">الكلمة اللي كتبتها</span></div></div>`;
  return answerDoc(a, Q, rates, name);
}
// Something would not load: say so, and offer the way on.
function oops() {
  if (document.getElementById("oops")) return; const d = document.createElement("div"); d.id = "oops"; d.setAttribute("role", "alert");
  d.innerHTML = `<p>${navigator.onLine === false ? "انقطع النت عندك. أول ما يرجع كمّل لعبك." : "شي ما تحمّل زين. جرّب مرة ثانية."}</p><button class="btn" type="button">حدّث الصفحة</button><button class="link-btn" type="button">خلاص</button>`;
  const [a, b] = d.querySelectorAll("button"); a.onclick = () => location.reload(); b.onclick = () => d.remove(); document.body.append(d);
}
addEventListener("unhandledrejection", e => { if (/import|module|fetch|load/i.test(String(e.reason?.message || e.reason))) oops(); });
const missText = a => a.timedOut && !a.text ? "انتهى الوقت" : a.text ? `«${esc(a.text)}» مو من الإجابات` : "تخطّى السؤال";
// The answer as a document of the game's world: a WANTED poster, a license, an element, a newspaper…
function answerDoc(a, Q, rates, name) {
  const W = world(), hit = a.idx >= 0, pct = hit ? rates[a.idx] : 0, t = hit && tierOf(pct, rates), A = hit && Q.a[a.idx], ans = hit ? A[0] : missText(a);
  const head = hit ? (typeof W.hit === "function" ? W.hit(t.id) : W.hit) : W.miss, mark = hit && W.mark ? W.mark(t.id, A) : null;
  return `<article class="result-banner bounty ${hit ? "ok" : "no"}" ${worldAttr()} data-doc="${W.doc}" style="--move:m-${W.move}" ${hit ? `data-tier="${t.id}"` : ""}>
    ${mark === null ? "" : `<span class="by-mark" aria-hidden="true">${esc(mark)}</span>`}
    <span class="by-head" lang="${/[\u0600-\u06ff]/.test(head) ? "ar" : "en"}">${esc(head)}</span>
    ${name}
    <span class="ans${ans.length > 14 ? " long" : ""}">${hit ? esc(ans) : ans}</span>
    ${hit ? `${G.poster.mult > 1 ? `<span class="by-sum" dir="auto">${money(a.pts)}</span>` : ""}<span class="sub">اختارها ${pctText(pct)}</span>` : ""}
    <span class="by-stamp">${hit ? `<small>${t.name}</small>` : ""}<b class="pts" ${hit ? `data-count="${a.pts}"` : ""}>+${a.pts}</b></span>
  </article>`;
}

function reveal() {
  if (isSync()) return syncReveal();
  toTop();
  const Q = currentQ();
  const rates = (S.rates ||= [])[S.qi] ||= ratesNow(Q);
  S.history.push({ q: Q.q, answers: S.answers.slice(), rates });
  markSeen(G.id, Q.q);
  const pickedBy = {};
  S.answers.forEach(a => { if (a.idx >= 0) (pickedBy[a.idx] ||= []).push(S.players[a.p].name); });
  const sorted = Q.a.map((a, i) => ({ a, i, pct: rates[i] })).sort((x, y) => y.pct - x.pct);
  const maxPct = sorted[0].pct;

  const banners = S.answers.map(a => bannerHTML(a, Q, rates, S.vs ? `<span class="who-name">${esc(S.players[a.p].name)}</span>` : "")).join("");

  const last = S.qi === TOTAL_Q - 1;

  // The answers turn over one by one, the commonest first, and yours lands last.
  const step = Math.min(110, 900 / sorted.length), land = !still() ? Math.round(sorted.length * step + 150) : 0;
  const head = `<div class="qnum"><span class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</span>${dots()}</div>
    <p class="q-mini">${Q.q}</p>`;
  app.innerHTML = `
  <section class="sheet narrow pop in-world" style="--step:${step}ms;--land:${land}ms">
    <div class="answers-now">${banners}</div>
    ${missHTML()}
    ${paper(`${head}
    <div>
      <p class="real-total" id="real-total" aria-live="polite" hidden></p>
      <div class="board-head"><h3>كل الإجابات الصحيحة</h3><span>النسبة · النقاط</span></div>
      <ul class="board">
        ${sorted.map(({ a, i, pct }, n) => `
          <li class="${pickedBy[i] ? "picked" : ""}" data-tier="${tierOf(pct, rates).id}" style="--i:${Math.min(n, 20)}">
            <span class="dot" title="${tierOf(pct, rates).name}"></span>
            <span class="name">${esc(a[0])}${a[1] === a[0] ? "" : `<small>${esc(a[1])}</small>`}<span class="real" data-a="${esc(a[1])}"></span>${pickedBy[i] ? pickedBy[i].map(n => `<span class="tag">${S.vs ? esc(n) : "اخترتها"}</span>`).join("") : ""}</span>
            <span class="pct" dir="ltr">${pctText(pct).replace("أقل من ", "&lt;")}</span>
            <span class="p">${pointsFor(pct, rates)}</span>
            <span class="bar" style="width:calc((100% - 28px) * ${(pct / maxPct).toFixed(3)})"></span>
          </li>`).join("")}
      </ul>
    </div>`)}
    <div class="actions next-bar"${worldAttr()}><span></span><button class="btn lg" id="next">${last ? "شوف النتيجة النهائية" : "السؤال التالي"}${ICONS.forward}</button></div>
  </section>`;
  countUp(app.querySelectorAll(".pts[data-count]"), land);
  wireMiss(Q);
  showRealPicks(Q);
  if (land && !S.online) { // the total waits for the poster too
    const mineNow = S.answers.find(a => a.p === 0), total = hud.querySelector(".pill b");
    if (mineNow && total) { total.textContent = S.players[0].score - mineNow.pts; setTimeout(renderHud, land + 420); }
  }
  const mine = S.answers.find(a => a.p === 0);
  const shown = app.querySelector(".answers-now");
  if (mine) setTimeout(() => { if (shown.isConnected) sfx(mine.idx >= 0 ? (pointsFor(rates[mine.idx], rates) >= 82 ? "rare" : "correct") : "wrong"); }, land);
  const btn = app.querySelector("#next");
  btn.focus({ preventScroll: true }); // stay at the top: the leaderboard and the results come first
  btn.onclick = () => {
    if (S.online) onlineNext();
    else if (last) finish();
    else { S.qi++; beginQuestion(); }
  };
}

// Typed something we didn't accept? One tap keeps the question and the answer for review (report.js).
const missed = () => [...new Set(S.misses?.[S.qi] || [])];
const missHTML = () => missed().length ? `<p class="report"><button class="link-btn" id="report" type="button">إجابتك صحيحة ومو موجودة؟ أرسلها لنا</button><span id="report-msg" role="status" aria-live="polite"></span></p>` : "";
function wireMiss(Q) {
  const btn = app.querySelector("#report"), msg = app.querySelector("#report-msg");
  if (!btn) return;
  const texts = missed();
  btn.onclick = async () => {
    btn.hidden = true; msg.textContent = "نرسلها…";
    msg.textContent = await report(G.id, Q.q, texts) ? "وصلت، شكرًا! نراجعها ونضيفها لو صحيحة." : "حفظناها بجهازك، ونرسلها لما تفتح الموقع مرة ثانية.";
  };
}

// The same-word game's results: every word, grouped; a full match lights up.
function syncReveal() {
  toTop();
  const Q = currentQ();
  S.history.push({ q: Q.q, answers: S.answers.slice(), rates: [] });
  markSeen(G.id, Q.q);
  const here = S.answers.filter(a => !S.players[a.p]?.left);
  const { all, keys } = syncScore(Q, here.map(a => a.text));
  // groups of players who wrote the same word, biggest first
  const groups = new Map();
  here.forEach((a, i) => { const k = keys[i] || "∅" + i; if (!groups.has(k)) groups.set(k, { text: a.text, who: [] }); groups.get(k).who.push(S.players[a.p].name); });
  const list = [...groups.values()].sort((x, y) => y.who.length - x.who.length);
  const best = list[0]?.who.length || 0;
  const line = all ? pickOne(["شفرة وحدة! نفس الكلمة بالضبط.", "عقل واحد في كم جسم! كلكم نفس الكلمة.", "تخاطر رسمي! نفس الكلمة."])
    : best > 1 ? `قربتوا! ${best} من ${here.length} كتبوا نفس الكلمة، بس لازم الكل.` : pickOne(["ولا واحد فيكم يفكّر مثل الثاني!", "كل واحد في وادي.", "تفرّقت الأفكار هالمرة."]);
  const last = S.qi === TOTAL_Q - 1;
  app.innerHTML = `
  <section class="sheet narrow pop in-world">
    ${paper(`    <div class="qnum"><span class="eyebrow">الكلمة ${S.qi + 1} من ${TOTAL_Q}</span>${dots()}</div>
    <p class="sync-word sm">${esc(Q.word)}</p>
    <div class="sync-verdict ${all ? "hit" : "miss"}"><b>${all ? `+${SYNC_PTS}` : "+0"}</b><span>${line}</span></div>
    <ul class="sync-groups">${list.map(g => `
      <li class="${g.who.length === best && best > 1 ? "lead" : ""}"><span class="w">${g.text ? esc(g.text) : `<span class="muted">ما كتب شي</span>`}</span><span class="who">${g.who.map(n => `<span class="tag">${esc(n)}</span>`).join("")}</span></li>`).join("")}
    </ul>`)}
    <div class="actions"><span></span><button class="btn lg" id="next">${last ? "شوف النتيجة النهائية" : "الكلمة الجاية"}${ICONS.forward}</button></div>
  </section>`;
  sfx(all ? "rare" : "wrong");
  const btn = app.querySelector("#next");
  btn.focus({ preventScroll: true }); // stay at the top: the leaderboard and the results come first
  btn.onclick = () => onlineNext();
}
const pickOne = a => a[Math.floor(Math.random() * a.length)];

// What players on the site really answered to this question (anonymous counts, filled in when they arrive).
async function showRealPicks(Q) {
  const board = app.querySelector(".board");
  const res = await readAnswers(G.id, Q.q, Q.a.map(a => a[1]));
  if (!res || !board?.isConnected) return;
  const head = app.querySelector("#real-total");
  head.innerHTML = res.total ? `جاوب على هالسؤال <b>${numAr(res.total)}</b> لاعب في الموقع${res.per ? ". كم واحد اختار كل إجابة:" : "."}` : "أنت أول من يجاوب على هالسؤال في الموقع.";
  head.hidden = false;
  if (!res.total || !res.per) return;
  board.querySelectorAll(".real[data-a]").forEach(el => {
    const n = res.per.get(el.dataset.a) || 0;
    el.textContent = n ? `اختارها ${numAr(n)}` : "ما أحد اختارها";
    el.classList.toggle("none", !n);
  });
}

// Points roll up from zero, unless the player asked for less motion.
function countUp(els, delay = 0) {
  if (still()) return;
  els.forEach(el => {
    const to = +el.dataset.count, t0 = performance.now() + delay, dur = 700;
    const step = now => {
      const k = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = "+" + Math.round(to * e);
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    el.textContent = "+0";
    requestAnimationFrame(step);
  });
}

function rankFor(s) { return G.ranks.find(([min]) => s >= min)[1]; }

// The winner's document, in the show's own world: WANTED poster, hunter license, royal decree, case file…
function money(n) {
  if (!n) return "0"; const P = G.poster, num = (n * P.mult).toLocaleString("en-US");
  return P.pre === "฿" ? `<span class="berry">B</span>${num}${P.post}` : `${esc(P.pre)}${num}${esc(P.post)}`;
}
const photoHTML = p => p.pic ? `<img src="${p.pic}" alt="">` : `<span>${esc(initial(p.name))}</span>`;
function docHTML(p, pi, win = false) {
  const P = G.poster, rank = rankFor(p.score);
  const stars = p.score >= 700 ? 3 : p.score >= 550 ? 2 : p.score >= 400 ? 1 : 0;
  const rating = Math.min(99, Math.round(p.score / 9));
  const extra = {
    license: `<p class="d-stars" aria-label="${stars} نجوم">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</p>`,
    decree: `<span class="d-seal" aria-hidden="true">${esc(initial(G.name))}</span>`,
    case: `<span class="d-stamp" aria-hidden="true">CLOSED</span>`,
    file: `<span class="d-stamp" aria-hidden="true">APPROVED</span>`,
    card: `<div class="d-rating"><b>${rating}</b><small>OVR</small></div>`,
  }[P.kind] || "";
  return `<article class="doc result-card${win ? " win" : ""}" data-kind="${P.kind}" ${worldAttr()} data-pid="${pi}">
      ${win ? `<span class="crown">${ICONS.crown}${esc(G.crown)}</span>` : ""}
      <div class="d-paper">
        <p class="d-t" style="--tl:${Math.max(...P.t.split(" ").map(w => w.length))}">${esc(P.t)}</p>
        <div class="d-photo">${photoHTML(p)}</div>
        <p class="d-d">${esc(P.d)}</p>
        <p class="d-name">${esc(p.name)}</p>
        <p class="d-val"><small>${esc(P.label)}</small><b dir="ltr">${P.mult > 1 ? money(p.score) : p.score}</b></p>
        <p class="d-rank">${esc(rank)}</p>
        <p class="d-pts">${p.score} نقطة</p>
        ${extra}
        ${P.foot ? `<p class="d-foot" dir="ltr">${esc(P.foot)}${P.kind === "license" ? " " + String(100000 + p.score * 37).slice(-6) : ""}</p>` : ""}
      </div>
    </article>`;
}
// Pictures that arrive after the results are drawn.
function finishPics() {
  app.querySelectorAll(".doc[data-pid]").forEach(el => { const p = S?.players[+el.dataset.pid]; if (p) el.querySelector(".d-photo").innerHTML = photoHTML(p); });
}

let rolledKey = "";
function finish() {
  toTop();
  stopTimer();
  screen = "finish";
  if (S.online) { syncPlayers(); S.history = onlineHistory(); }
  S.history.forEach(h => markSeen(G.id, h.q));
  if (isSync()) return syncFinish();
  const ps = S.players;
  const max = Math.max(...ps.map(p => p.score));
  const tie = S.vs && ps.filter(p => p.score === max).length > 1;
  let headline, newBest = false;
  if (!S.vs) {
    const prev = bestSolo();
    const s = ps[0].score;
    newBest = s > prev && prev > 0;
    headline = newBest ? "رقم قياسي جديد!" : "مستواك: " + rankFor(s);
    sfx(newBest ? "win" : "end");
    saveBest(s);
  } else {
    headline = tie ? "تعادل على المركز الأول! محتاجين جولة ثانية" : `${esc(ps.find(p => p.score === max).name)} ${G.winner}`;
    sfx(tie ? "end" : ps[0].score === max ? "win" : "lose");
  }
  const pick = (h, pi) => {
    const Q = QUESTIONS.find(q => q.q === h.q);
    const a = h.answers.find(x => x.p === pi) || { idx: -1, pts: 0 };
    const rates = h.rates || priorOf(Q);
    return { a, ans: a.idx >= 0 ? Q.a[a.idx] : null, pct: a.idx >= 0 ? rates[a.idx] : 0, rates };
  };

  let body;
  if (!S.vs) {
    const rows = S.history.map((h, i) => {
      const { a, ans, pct, rates } = pick(h, 0), t = ans && tierOf(pct, rates);
      const why = a.timedOut && !a.text ? "انتهى الوقت" : a.text ? "إجابة غلط" : "تخطّى";
      return `<li ${t ? `data-tier="${t.id}"` : ""}><span class="n">${i + 1}</span><span class="a">${ans ? `<span class="dot"></span>${esc(ans[0])}` : `<span class="muted">${why}</span>`}<small>${h.q}</small></span><span class="p">${a.pts}</span></li>`;
    }).join("");
    body = `
    <div class="finish-solo">
      ${docHTML(ps[0], 0)}
      <aside class="ledger">
        <h3>سجل الجولة</h3>
        <ol>${rows}</ol>
        <p class="ledger-total"><span>المجموع</span><b>${ps[0].score}</b></p>
        <p class="ledger-best"><span>${G.poster.best}</span><b dir="ltr">${G.poster.mult > 1 ? money(bestSolo()) : bestSolo()}</b><small>محفوظة على هذا الجهاز</small></p>
      </aside>
    </div>`;
  } else {
    const sorted = ps.map((p, pi) => ({ p, pi })).sort((x, y) => y.p.score - x.p.score);
    const wall = [];
    sorted.forEach((x, i) => i % 2 ? wall.push(x) : wall.unshift(x)); // winner in the middle
    const rows = S.history.map((h, i) => `<tr><td>${i + 1}</td><td class="q">${h.q}</td>${ps.map((_, pi) => {
      const { a, ans, pct, rates } = pick(h, pi), t = ans && tierOf(pct, rates);
      return `<td class="a">${ans ? `<span class="dot" data-tier="${t.id}"></span>${esc(ans[0])}` : `<span class="muted">—</span>`}</td><td class="num" ${t ? `data-tier="${t.id}"` : ""}>${a.pts}</td>`;
    }).join("")}</tr>`).join("");
    body = `
    <div class="wall" style="--n:${ps.length}">${wall.map(({ p, pi }) => docHTML(p, pi, !tie && p.score === max)).join("")}</div>
    <details class="ledger-all">
      <summary>جدول الجولة كامل</summary>
      <div class="tbl-wrap"><table>
        <thead><tr><th>#</th><th>السؤال</th>${ps.map(p => `<th colspan="2">${esc(p.name)}</th>`).join("")}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </details>`;
  }

  app.innerHTML = `
  <section class="finish pop">
    <h1 class="finish-title">${headline}</h1>
    ${S.vs && !tie && ps.length > 1 ? roastHTML(ps) : ""}
    ${body}
    ${S.online ? `<div class="msg" id="room-info" aria-live="polite"></div>` : ""}
    <div class="actions">
      <button class="link-btn" id="menu">${S.online ? "اطلع من الغرفة" : "القائمة"}</button>
      <span class="act-group">
        ${!S.vs || S.online ? `<span class="share-wrap"><button class="btn ghost lg" id="share" type="button">${ICONS.share}شارك نتيجتي</button><span class="share-msg" id="share-msg" role="status" aria-live="polite"></span></span>` : ""}
        ${!S.online ? `<button class="btn lg" id="again">${ICONS.replay}العب مرة ثانية</button>` : S.online.isHost ? `<button class="btn lg" id="again">${ICONS.replay}جولة جديدة بنفس الغرفة</button>` : ""}
      </span>
    </div>
  </section>`;
  renderHud();
  // the numbers roll up once per result; a re-drawn finish screen (pictures, room updates) shows them still
  const key = `${S.round ?? ""}|${S.history.length}|${ps.map(p => p.name + ":" + p.score).join(",")}`;
  if (key !== rolledKey) { rolledKey = key; rollNumbers([...app.querySelectorAll(S.vs ? ".doc.win .d-val b, .doc.win .d-rating b" : ".d-val b, .d-rating b")]); } // one key moment per screen
  app.querySelectorAll(".doc").forEach(d => tilt(d, d.querySelector(".d-paper")));
  const again = app.querySelector("#again");
  if (again) again.onclick = () => { if (S.online) hostStartRound(); else start(); };
  if (S.online) finishRoomInfo();
  app.querySelector("#menu").onclick = home;
  const share = app.querySelector("#share");
  if (share) share.onclick = shareMine;
}

// The last player gets roasted (the same line on every device: it comes from the scores).
const ROASTS = [
  "{L}: «What a save!»… قالها لنفسه بعد كل إجابة غلط.",
  "{L} جاوب اللي يجاوبه الكل. نسخ ولصق من أول سؤال لآخر سؤال.",
  "نصيحة لـ{L}: المرة الجاية خلّ الجوال يجاوب عنك.",
  "{L} طلب إعادة. الطلب مرفوض.",
  "{L} طلع بـ{s} نقطة. حتى الحكم زعلان عليه.",
  "رسالة من {W} إلى {L}: «Calculated.»",
  "{L} لعبها على الآمن… والآمن ما يكسب هنا.",
  "{W} يقول لـ{L}: تعال بعد ما تذاكر.",
];
function roastHTML(ps) {
  const sorted = [...ps].sort((a, b) => b.score - a.score), w = sorted[0], l = sorted[sorted.length - 1];
  if (w.score === l.score) return "";
  const line = ROASTS[(w.score * 7 + l.score * 13) % ROASTS.length].replaceAll("{L}", l.name).replaceAll("{W}", w.name).replaceAll("{s}", l.score);
  return `<p class="roast" style="--team:var(--bad)"><span class="roast-mark" aria-hidden="true">${ICONS.mic}</span><span>${esc(line)}</span></p>`;
}

// The same-word game's end: one team score for the room, and every word each player wrote.
function syncFinish() {
  const ps = S.players, hits = S.history.filter(h => h.answers.some(a => a.pts > 0)).length;
  const total = hits * SYNC_PTS;
  const rank = G.ranks.find(([min]) => total >= min)[1];
  sfx(hits >= TOTAL_Q / 2 ? "win" : "end");
  const rows = S.history.map((h, i) => {
    const Q = QUESTIONS.find(q => q.q === h.q), hit = h.answers.some(a => a.pts > 0);
    return `<tr class="${hit ? "hit" : ""}"><td>${i + 1}</td><td class="q">${esc(Q?.word || "")}</td>${ps.map((_, pi) => {
      const a = h.answers.find(x => x.p === pi);
      return `<td class="a">${a?.text ? esc(a.text) : `<span class="muted">—</span>`}</td>`;
    }).join("")}<td class="num">${hit ? "+" + SYNC_PTS : "0"}</td></tr>`;
  }).join("");
  app.innerHTML = `
  <section class="finish pop">
    <h1 class="finish-title">${hits ? `توافقتوا في ${hits} من ${TOTAL_Q}` : "ولا كلمة وحدة اتفقتوا عليها!"}</h1>
    <div class="sync-total"><b>${total}</b><span>نقطة للفريق كله · ${esc(rank)}</span></div>
    <div class="tbl-wrap"><table class="sync-table">
      <thead><tr><th>#</th><th>الكلمة</th>${ps.map(p => `<th>${esc(p.name)}</th>`).join("")}<th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <div class="msg" id="room-info" aria-live="polite"></div>
    <div class="actions">
      <button class="link-btn" id="menu">اطلع من الغرفة</button>
      ${S.online.isHost ? `<button class="btn lg" id="again">${ICONS.replay}جولة جديدة بنفس الغرفة</button>` : ""}
    </div>
  </section>`;
  renderHud();
  const again = app.querySelector("#again");
  if (again) again.onclick = hostStartRound;
  finishRoomInfo();
  app.querySelector("#menu").onclick = home;
}

// Share my own result: in a game with friends, my row; alone, the only one.
async function shareMine() {
  const btn = app.querySelector("#share"), msg = app.querySelector("#share-msg");
  const me = S.online ? Math.max(0, S.players.findIndex(p => p.id === S.online.me)) : 0;
  const p = S.players[me];
  let rare = null;
  S.history.forEach(h => {
    const a = h.answers.find(x => x.p === me);
    const Q = QUESTIONS.find(q => q.q === h.q);
    if (a && a.idx >= 0 && (!rare || a.pts > rare.pts)) rare = { name: Q.a[a.idx][0], pts: a.pts };
  });
  btn.disabled = true; msg.textContent = "نجهّز الصورة…";
  const r = await shareResult({
    id: G.id, name: G.name, bg: `img/bg/${G.id}-sm.jpg`,
    color: getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#f2b84b",
    label: S.online ? `نتيجتي ضد ${S.players.length - 1} من ربعي` : "نتيجتي",
    score: G.poster.mult > 1 ? `${G.poster.pre}${(p.score * G.poster.mult).toLocaleString("en-US")}${G.poster.post}`.trim() : String(p.score),
    unit: G.poster.mult > 1 ? "" : "نقطة",
    rank: rankFor(p.score),
    rare: rare && `أندر إجابة جبتها: ${rare.name}، وعطتني ${rare.pts} نقطة`,
    host: location.host + location.pathname.replace(/\/$/, ""),
    url: location.origin + location.pathname,
  });
  btn.disabled = false;
  msg.textContent = { shared: "", cancel: "", copied: "نزّلنا الصورة ونسخنا الرابط، الصقه لربعك.", downloaded: "نزّلنا الصورة، أرسلها لربعك." }[r] || "";
}

// ---------- The language ----------
// One press changes this device only: nobody else in the room is touched, and the game goes on.
const langBtn = document.getElementById("nav-lang");
const showLang = () => { const en = isEn(); langBtn.textContent = en ? "عربي" : "English"; langBtn.lang = en ? "ar" : "en"; langBtn.setAttribute("aria-label", en ? "غيّر اللغة إلى العربية" : "Switch to English"); };
langBtn.onclick = async () => { sfx("click"); langBtn.disabled = true; try { await setLang(isEn() ? "ar" : "en"); } catch { langBtn.textContent = "No connection"; setTimeout(showLang, 2500); return; } finally { langBtn.disabled = false; } showLang(); };
addEventListener("oddo-lang", () => { sectionFaces = false; if (document.body.dataset.game === "hub") loadSectionFaces(); });
showLang();
const partyBack = () => { const jam = isJam() || document.body.dataset.mode === "jam" || app.querySelector(".jam, .lounge"); leaveTable(); return jam ? launchScreen() : lastCat ? catScreen(lastCat) : hubScreen(); };
setupParty({ app, hud, applyTheme, toTop, setScreen: s => { screen = s; }, back: () => { stopParty(); partyBack(); } });
setupTable({ pic: insidePic, app, hud, applyTheme, toTop, setScreen: s => { screen = s; }, back: () => { stopParty(); partyBack(); } });
// Back: in a round (solo or online) ask first, then go to this game's menu; from a game's menu go to the game list.
document.getElementById("nav-back").onclick = () => {
  if (screen === "launch") return;
  if (screen === "hub") return launchScreen();
  if (screen === "daily") return launchScreen();
  if (screen === "party" && dailyLive()) return launchScreen(); // every answer is kept: it goes on from there
  if (screen === "party") { if ((partyLive() || tableLive()) && !confirm("تبون توقفون اللعبة؟ بتضيع الجلسة.")) return; stopParty(); return partyBack(); }
  if (screen.startsWith("teams")) return teamsBack();
  if (screen === "page") return launchScreen();
  if (screen === "cat") return hubScreen();
  if (screen === "profile") return profileBack();
  if (S && screen !== "finish") {
    const msg = S.online ? "تبي تطلع من الغرفة؟" : "تبي توقف الجولة؟ نتيجتها بتضيع.";
    if (!confirm(msg)) return;
  }
  if (S) home(); else if (screen === "home") backToList(); else home();
};
document.getElementById("nav-me").onclick = () => {
  if (S && screen !== "finish") return; // not in the middle of a round
  if (screen.startsWith("teams") && screen !== "teams-setup") return;
  if (screen === "party") return;
  profileScreen(screen === "launch" || screen === "page" ? launchScreen : screen === "hub" || screen === "page" ? hubScreen : screen === "teams-setup" ? openTeams : screen === "cat" ? () => (lastCat ? catScreen(lastCat) : hubScreen()) : home);
};
const soundBtn = document.getElementById("nav-sound");
document.getElementById("nav-back").innerHTML = ICONS.back;
const showSound = () => { const soundOn = isSoundOn(); soundBtn.innerHTML = soundOn ? ICONS.soundOn : ICONS.soundOff; soundBtn.title = soundOn ? "إيقاف الأصوات" : "تشغيل الأصوات"; soundBtn.setAttribute("aria-pressed", String(soundOn)); };
soundBtn.onclick = () => { setSoundOn(!isSoundOn()); showSound(); sfx("click"); };
showSound();
smoothScroll();
nameWith((k, th) => [{ today: "تحدي اليوم", teams: "لوحة الفرق" }[k] || SHOW[k]?.name || k, (SHOW[k] && k !== "rare" ? themeName(k, th) : GAMES[th]?.name) || ""]);
countVisit();
sendReports(); // any report that could not be sent last time
if (location.hash === "#stats") statsScreen(); else if (location.hash === "#today") todayScreen(); else if (location.hash === "#teams") openTeams(); else if (location.hash.startsWith("#j=")) jamScreen(cleanCode(location.hash.slice(3)).slice(0, CODE_LEN)); else if (location.hash.startsWith("#tj=")) openTeams({ join: location.hash.slice(4) }); else if (PAGES[location.hash.slice(1)]) pageScreen(location.hash.slice(1)); else launchScreen();
// A link to #about, #privacy or #teams from inside the site (no reload).
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (PAGES[h]) pageScreen(h); else if (h === "teams") openTeams(); else if (h === "today") todayScreen(); else if (h.startsWith("j=")) jamScreen(cleanCode(h.slice(2)).slice(0, CODE_LEN)); else if (h.startsWith("tj=")) openTeams({ join: h.slice(3) }); });

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  const reg = () => navigator.serviceWorker.register("sw.js").catch(() => {});
  if (document.readyState === "complete") reg(); else addEventListener("load", reg);
}
// Coming back to the tab (a phone unlocked, back from another app): tell the room at once instead of waiting
// for the next heartbeat, so nobody is dropped and the screen catches up.
document.addEventListener("visibilitychange", () => {
  const O = S?.online;
  if (document.visibilityState !== "visible" || !O || O.closing) return;
  if (O.isHost) { if (O.room) hostBroadcast(); } else O.hello?.();
});

// ---------- The phone's own back button ----------
// Any screen past the front keeps one step in the browser's history, so "back" is the arrow at the top and never leaves
// the site in the middle of a game. (One step is enough: the arrow knows where each screen came from.)
let going = false;
const inside = () => screen !== "launch";
const keepStep = () => { if (inside() && !history.state?.oddo) history.pushState({ oddo: 1 }, ""); else if (!inside() && history.state?.oddo && !going) { going = true; history.back(); } };
addEventListener("popstate", () => { if (going) { going = false; return; } if (!inside()) return; document.getElementById("nav-back").click(); keepStep(); });
new MutationObserver(keepStep).observe(app, { childList: true }); keepStep();
// Refreshing or closing the page in the middle of a game loses it (a room closes on everyone): the browser asks first.
addEventListener("beforeunload", e => { if (tableLive() || partyLive() || (S && screen !== "finish" && screen !== "launch" && !dailyLive())) e.preventDefault(); });
