import { GAMES, CATS, LOGOS } from "./games.js";
import { TIERS, tierOf, tierPoints, ICONS, GEM } from "./ui.js";
import { findAnswer, pointsFor, prepGame, severalNames } from "./match.js";
import { sfx, isSoundOn, setSoundOn } from "./sound.js";
import { PROTOCOL, CODE_LEN, secureOK, newCode, cleanCode, validCode, roomSecrets, newIdentity, connect, bankId } from "./net.js";

let G = GAMES.op;
let QUESTIONS = G.questions;

const TOTAL_Q = 9; // questions per game, drawn at random from the bank
function pickOrder() { return shuffle(QUESTIONS.map((_, i) => i)).slice(0, TOTAL_Q); }
const TIME_LIMIT = 30;


// ---------- Switching games ----------
function selectGame(id) {
  const g = GAMES[id]; if (!g) return false;
  G = g; QUESTIONS = g.questions; prepGame(g);
  applyTheme(id);
  return true;
}
const HUB_ACCENT = "#ffcb57";
const art = id => `img/${id}-card.jpg`;
function applyTheme(id) {
  document.body.dataset.game = id;
  const g = GAMES[id];
  document.body.style.setProperty("--accent", g ? g.accent : HUB_ACCENT);
  const back = document.getElementById("backdrop");
  if (g) { back.style.backgroundImage = `url("${art(id)}")`; back.classList.add("on"); }
  else back.classList.remove("on");
  document.getElementById("emblem").innerHTML = g ? `<img src="${LOGOS[id]}" alt="">` : GEM;
  document.getElementById("brand").innerHTML = g ? `${esc(g.name)}<small>${esc(g.tagline)}</small>` : `تحدي الإجابة<small>اختر لعبتك، والإجابة الأندر تكسب</small>`;
  document.title = g ? g.title : "تحدي الإجابة";
}

// The five tiers as a row of chips (or a ladder of bars on the game list).
const tierChip = (t, label = t.name) => `<span class="chip" data-tier="${t.id}"><span class="dot"></span>${label}</span>`;
const tierLegend = () => `<div class="legend"><span class="muted">مستويات الندرة:</span>${[...TIERS].reverse().map(t => tierChip(t)).join("")}</div>`;
const numAr = n => n.toLocaleString("ar-SA-u-nu-latn");

function hubScreen() {
  stopTimer(); leaveOnline(); S = null; screen = "hub";
  scrollTo(0, 0);
  applyTheme("hub"); hud.innerHTML = "";
  const best = g => { try { return +localStorage.getItem(g.store) || 0; } catch { return 0; } };
  const all = Object.values(GAMES);
  const card = g => `
        <button class="game-card" data-id="${g.id}" style="--card-accent:${g.accent}">
          <span class="gc-art"><img src="${art(g.id)}" alt="" decoding="async"></span>
          <span class="gc-body">
            <span><span class="gc-name">${esc(g.name)}</span><span class="gc-meta">${g.questions.length} سؤال</span></span>
            ${best(g) ? `<span class="gc-best">أفضل نتيجة<b>${best(g)}</b></span>` : `<span class="gc-go">${ICONS.forward}</span>`}
          </span>
        </button>`;
  const heights = [26, 38, 54, 74, 100];
  app.innerHTML = `
  <div class="hub">
    <div class="hub-top">
    <section class="hub-hero pop">
      <p class="eyebrow">لعبة أسئلة للمعجبين</p>
      <h1>الكل يعرف الجواب.<br><em>الأندر</em> يكسب.</h1>
      <p class="lead">كل سؤال له إجابات صحيحة كثيرة. الإجابة اللي يقولها الكل تجيب نقاط قليلة، واللي قليل يتذكرها تجيب نقاط كثيرة. العب لحالك، أو أونلاين مع أصحابك.</p>
      <div class="stats">
        <span><b>${all.length}</b>ألعاب</span>
        <span><b>${all.reduce((n, g) => n + g.questions.length, 0)}</b>سؤال</span>
        <span><b>${numAr(all.reduce((n, g) => n + g.questions.reduce((m, q) => m + q.a.length, 0), 0))}</b>إجابة صحيحة</span>
      </div>
    </section>
    <section class="ladder pop" aria-label="مستويات الندرة">
      <div class="ladder-head"><p>كل إجابة صحيحة لها مستوى ندرة، حسب كم واحد اختارها</p><span>النقاط = 100 − النسبة</span></div>
      ${[...TIERS].reverse().map((t, i) => { const [lo, hi] = tierPoints(t); return `
      <div class="rung" data-tier="${t.id}" style="--h:${heights[i]}px;--i:${i}"><span class="bar"></span><div><b>${t.name}</b><small>${lo === 0 ? `حتى ${hi}` : `${lo}–${hi}`} نقطة</small></div></div>`; }).join("")}
    </section>
    </div>
    ${CATS.map(([cat, label]) => { const list = all.filter(g => g.cat === cat); return `
    <section class="cat">
      <h2 class="cat-title">${label} <span>${list.length}</span></h2>
      <div class="games">${list.map(card).join("")}</div>
    </section>`; }).join("")}
  </div>`;
  app.querySelectorAll(".game-card[data-id]").forEach(b => b.onclick = () => { selectGame(b.dataset.id); home(); });
}

// ---------- State ----------
let S = null;
let setup = { mode: "solo", names: ["", ""], timer: true };
let tick = null;

function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
const initial = name => [...String(name).trim()][0] || "؟";
function bestSolo() { try { return +localStorage.getItem(G.store) || 0; } catch { return 0; } }
function saveBest(v) { try { if (v > bestSolo()) localStorage.setItem(G.store, String(v)); } catch {} }

const app = document.getElementById("app");
const hud = document.getElementById("hud");

function renderHud() {
  const pill = (label, n, me) => `<span class="pill${me ? " me" : ""}">${label}<span class="sr">: </span><b>${n}</b></span>`;
  if (!S) { const b = bestSolo(); hud.innerHTML = b ? pill("أفضل نتيجة", b) : ""; return; }
  hud.innerHTML = S.players.map((p, i) => pill(esc(p.name), p.score, i === 0 && (!S.vs || S.online))).join("");
}

// ---------- Screens ----------
function home() {
  stopTimer(); leaveOnline(); S = null; applyTheme(G.id); renderHud(); screen = "home";
  scrollTo(0, 0);
  const vs = setup.mode === "vs";
  const online = setup.mode === "online";
  app.innerHTML = `
  <section class="sheet pop">
    <div class="banner"><img class="fill" src="${art(G.id)}" alt=""><img class="fit" src="${art(G.id)}" alt=""></div>
    <div class="home-head">
      <p class="eyebrow">9 أسئلة عشوائية من ${QUESTIONS.length}</p>
      <h1>${G.hero}</h1>
      <p class="lead">كل سؤال له إجابات صحيحة كثيرة، لكن مو كلها بنفس القيمة. اللي يقولها الكل تجيب نقاط قليلة، والنادرة تجيب نقاط كثيرة.</p>
    </div>
    <ol class="steps">
      <li><span>1</span><b>اكتب إجابة وحدة</b>بالعربي أو الإنجليزي، والأخطاء الإملائية البسيطة مقبولة.</li>
      <li><span>2</span><b>نقاطك = 100 − النسبة</b>إجابة اختارها 30٪ تعطيك 70، واللي اختارها 1٪ تعطيك 99.</li>
      <li><span>3</span><b>الغلط = صفر</b>والتخطي أو انتهاء الوقت كذلك.</li>
    </ol>
    ${tierLegend()}
    <div class="setup">
      <div class="modes" role="group" aria-label="طريقة اللعب">
        <button class="mode" id="m-solo" aria-pressed="${!vs && !online}">${ICONS.user}<span><b>لحالي</b><span>اكسر أفضل نتيجة لك</span></span></button>
        <button class="mode" id="m-on" aria-pressed="${online}" ${db ? "" : "disabled"}>${ICONS.users}<span><b>أونلاين</b><span>${db ? "مع أصحابك، برمز غرفة" : secureOK ? "ما قدرنا نحمّل أداة الاتصال. حدّث الصفحة." : "يشتغل من رابط https فقط."}</span></span></button>
      </div>
      <div class="setup-row">
        <div class="field"><label for="n1">${vs ? "اسم اللاعب الأول" : "اسمك"}</label><input type="text" id="n1" maxlength="18" placeholder="مثلًا: ${G.ph[0]}" value="${esc(setup.names[0])}"></div>
        ${vs ? `<div class="field"><label for="n2">اسم اللاعب الثاني</label><input type="text" id="n2" maxlength="18" placeholder="مثلًا: ${G.ph[1]}" value="${esc(setup.names[1])}"></div>` : ""}
        <label class="switch">${ICONS.clock}<span style="flex:1">مؤقت ${TIME_LIMIT} ثانية لكل سؤال</span><input type="checkbox" id="tmr" ${setup.timer ? "checked" : ""}><span class="track"></span></label>
      </div>
    </div>
    <div class="actions"><button class="link-btn" id="to-hub">كل الألعاب</button><button class="btn lg" id="go">${G.start}${ICONS.forward}</button></div>
  </section>`;
  app.querySelector("#to-hub").onclick = hubScreen;
  const keep = () => { setup.names[0] = app.querySelector("#n1").value; const n2 = app.querySelector("#n2"); if (n2) setup.names[1] = n2.value; setup.timer = app.querySelector("#tmr").checked; };
  app.querySelector("#m-solo").onclick = () => { keep(); setup.mode = "solo"; home(); };
  app.querySelector("#m-on").onclick = () => { keep(); setup.mode = "online"; home(); };
  app.querySelector("#go").onclick = () => { keep(); if (setup.mode === "online") onlineScreen(); else start(); };
}

// ---------- Online (2–5 browsers with a room code; the room creator's browser runs the room) ----------
// The host's browser is the referee: it alone knows the whole question order, opens one question at a time
// for everyone, keeps the clock, and checks every answer itself from the text the player typed.
// A player's browser never says "my answer is number N": it can't pick the rarest answer, or answer late.
// Messages are encrypted and signed (see net.js).
let db = typeof globalThis.mqtt !== "undefined" && secureOK; // online play needs the messaging library and https
let screen = "home";
const MAX_PLAYERS = 5;
const BEAT = 3000;          // host re-sends the room, players ping, this often
const GONE_AFTER = 20000;   // silence longer than this = that player (or the host) left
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
      <p class="eyebrow">${esc(G.name)} · أونلاين من 2 إلى ${MAX_PLAYERS} لاعبين</p>
      <h2>أنشئ غرفة، أو ادخل غرفة صديقك</h2>
    </div>
    <div class="field"><label for="on-name">اسمك</label><input type="text" id="on-name" maxlength="18" placeholder="مثلًا: ${G.ph[0]}" value="${esc(name)}"></div>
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
  const getName = () => { const n = app.querySelector("#on-name").value.trim(); setup.names[0] = n; return n; };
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
//   ready: [ids done reading the results], answers: {id: {r0: {idx, pts, text, timedOut}}} }
function makeState(code, isHost) {
  S = {
    vs: true, timer: setup.timer, players: [], order: [], qi: 0, turn: 0, answers: [], history: [],
    online: { code, isHost, me: null, hostId: null, room: null, round: -1, net: null, timers: [], lastSeen: new Map(), joined: false, lastRoom: 0,
      slowTimer: null, closing: false, hostGone: false, pending: null, ready: null, shown: "", askEnds: 0 },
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
    if (R.phase === "play") return O.net.send("down", { t: "reject", to: from, why: "started" });
    if (activePlayers(R).length >= MAX_PLAYERS) return O.net.send("down", { t: "reject", to: from, why: "full" });
    const name = String(m.name ?? "").trim().slice(0, 18) || "لاعب";
    if (p) { p.name = name; p.left = false; } else R.players.push({ id: from, name, left: false });
    hostChanged();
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
  const Q = QUESTIONS[O.fullOrder[R.r]], idx = text ? findAnswer(Q, text) : -1;
  mine["r" + R.r] = { idx, pts: idx >= 0 ? pointsFor(Q.a[idx][2]) : 0, text, timedOut: late || !!m.timedOut };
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
  R.stage = "reveal"; R.ready = []; O.revealAt = Date.now();
}

function hostNextQuestion() {
  const O = S.online, R = O.room;
  if (R.r >= TOTAL_Q - 1) { R.phase = "done"; return; }
  R.r++; R.stage = "ask"; R.ready = []; R.order = O.fullOrder.slice(0, R.r + 1);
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

function hostStartRound() {
  const O = S.online, R = O.room, now = Date.now();
  // anyone silent for a few seconds closed their page without saying bye
  R.players.forEach(p => { if (p.id !== O.me && now - (O.lastSeen.get(p.id) || 0) > 8000) p.left = true; });
  R.players = activePlayers(R);
  if (R.players.length < 2) return;
  O.fullOrder = pickOrder();
  R.round++; R.phase = "play"; R.r = 0; R.stage = "ask"; R.order = O.fullOrder.slice(0, 1);
  R.roster = R.players.map(p => p.id); R.answers = {}; R.ready = [];
  O.deadline = now + TIME_LIMIT * 1000 + GRACE;
  hostChanged();
}

// ----- guest side -----
async function joinRoom(code, name) {
  const O = makeState(code, false);
  O.slowTimer = setTimeout(() => { if (!O.joined && S?.online === O) fail("ما لقينا غرفة بهالرمز. تأكد منه، وتأكد إن صاحب الغرفة فاتح الصفحة وإن الكل محدّث الصفحة."); }, 15000);
  try { await prepareRoom(O); } catch { if (S?.online === O) fail("متصفحك ما يدعم اللعب أونلاين. جرّب متصفح ثاني."); return; }
  if (S?.online !== O) return;
  const hello = () => O.net?.send("up", { t: "hello", name });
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
  if (m.t !== "room" || !m.room || typeof m.room !== "object") return;
  if (!O.hostId && !(Array.isArray(m.room.players) && m.room.players.some(p => p?.id === O.me && !p.left))) return; // not let in yet
  if (m.room.v !== PROTOCOL) return fail("نسخة اللعبة عند صاحب الغرفة مختلفة. خلّوا الكل يحدّث الصفحة.");
  if (m.room.game !== G.id && GAMES[m.room.game]) selectGame(m.room.game);
  if (m.room.bank !== bankId(QUESTIONS)) return fail("نسخة اللعبة عند صاحب الغرفة مختلفة. خلّوا الكل يحدّث الصفحة.");
  const R = cleanRoom(m.room);
  if (!R) return;
  if (!R.players.some(p => p.id === O.me && !p.left)) return fail("انقطع اتصالك بالغرفة. ادخل بالرمز مرة ثانية.");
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
  const players = R.players.slice(0, 20).map(p => ({ id: String(p?.id ?? "").slice(0, 40), name: String(p?.name ?? "لاعب").slice(0, 18), left: !!p?.left }));
  const roster = R.roster.slice(0, MAX_PLAYERS).map(String);
  const answers = {};
  if (R.answers && typeof R.answers === "object") for (const id of roster) {
    const src = R.answers[id];
    if (!src || typeof src !== "object") continue;
    const d = {};
    order.forEach((qIdx, r) => {
      const a = src["r" + r]; if (!a || typeof a !== "object") return;
      const Q = QUESTIONS[qIdx], idx = int(a.idx, 0, Q.a.length - 1) ? a.idx : -1;
      d["r" + r] = { idx, pts: idx >= 0 ? pointsFor(Q.a[idx][2]) : 0, text: String(a.text ?? "").slice(0, 60), timedOut: !!a.timedOut };
    });
    answers[id] = d;
  }
  return { round: R.round, phase, stage, r: R.r, game: G.id, order, timer: !!R.timer, left: int(R.left, 0, 600000) ? R.left : 0,
    players, roster, ready: R.ready.slice(0, MAX_PLAYERS).map(String), answers };
}

// ----- both sides -----
function inMyRound() { const O = S.online, R = O.room; return R.phase !== "lobby" && R.roster.includes(O.me) && R.round === O.round; }

function syncPlayers() {
  const O = S.online, R = O.room;
  const ids = inMyRound() ? R.roster : activePlayers(R).map(p => p.id);
  const ordered = ids.includes(O.me) ? [O.me, ...ids.filter(id => id !== O.me)] : ids;
  S.players = ordered.map(id => {
    const p = R.players.find(x => x.id === id);
    const score = inMyRound() ? Object.values(R.answers[id] || {}).reduce((s, a) => s + (a.pts || 0), 0) : 0;
    return { id, name: p?.name || "لاعب", score, left: !!p?.left };
  });
  renderHud();
}

// Called after every room change: moves this screen along.
function applyRoom() {
  const O = S.online, R = O.room;
  if (!R) return;
  if (R.phase !== "lobby" && R.roster.includes(O.me) && R.round !== O.round) { O.round = R.round; O.shown = ""; S.history = []; }
  syncPlayers();
  if (!inMyRound()) { lobby(); return; }
  S.order = R.order; S.timer = R.timer; S.qi = R.r;
  if (R.phase === "done") { if (screen === "finish") finishRoomInfo(); else finish(); return; }
  const key = `${R.round}:${R.r}:${R.stage}`;
  if (R.stage === "ask") {
    const sent = ansOf(R.answers[O.me], R.r) || (O.pending && O.pending.round === R.round && O.pending.r === R.r);
    if (sent) { if (O.shown !== key + "w" || screen === "wait") { O.shown = key + "w"; waitScreen(); } }
    else if (O.shown !== key) { O.shown = key; O.askEnds = Date.now() + R.left; screen = "ask"; askScreen(0); }
  } else {
    const done = R.ready.includes(O.me) || (O.ready && O.ready.round === R.round && O.ready.r === R.r);
    if (done) { if (O.shown !== key + "+" || screen === "wait") { O.shown = key + "+"; waitScreen(); } }
    else if (O.shown !== key) { O.shown = key; onlineReveal(); }
  }
}

function lobby() {
  stopTimer(); screen = "lobby";
  const O = S.online, R = O.room;
  const ps = activePlayers(R);
  const between = R.phase !== "lobby";
  app.innerHTML = `
  <section class="sheet narrow pop">
    <div class="stack">
      <p class="eyebrow">${esc(G.name)} · غرفة أونلاين · ${ps.length} من ${MAX_PLAYERS} لاعبين</p>
      <h2>${O.isHost ? "أرسل هالرمز لأصحابك" : R.phase === "play" ? "دخلت الغرفة، والجولة الحالية شغالة" : "دخلت الغرفة"}</h2>
    </div>
    <div class="code-wrap"><div class="code" aria-label="رمز الغرفة" dir="ltr">${esc(O.code)}</div><button class="icon-btn copy" id="lb-copy" type="button" aria-label="انسخ الرمز" title="انسخ الرمز">${ICONS.copy}</button></div>
    <p class="muted">${O.isHost ? `كل واحد يفتح نفس رابط اللعبة، يختار «أونلاين» ثم «عندي رمز» ويكتب الرمز.` : between ? "تدخل معهم من الجولة الجاية أول ما يبدأها صاحب الغرفة." : "ننتظر صاحب الغرفة يبدأ اللعبة."}</p>
    <ul class="plist">
      ${ps.map(p => `<li><span class="avatar">${esc(initial(p.name))}</span><span class="grow">${esc(p.name)}</span><small>${p.id === O.me ? "أنت" : p.id === O.hostId ? "صاحب الغرفة" : "جاهز"}</small></li>`).join("")}
      ${ps.length < MAX_PLAYERS ? `<li class="wait"><span class="spin"></span>ننتظر لاعبين ثانيين…</li>` : ""}
    </ul>
    <div class="msg" id="lobby-msg" aria-live="polite">${O.isHost && ps.length < 2 ? "تحتاج لاعب واحد على الأقل معك عشان تبدأ." : ""}</div>
    <div class="actions">
      <button class="link-btn" id="lb-back">اطلع من الغرفة</button>
      ${O.isHost ? `<button class="btn lg" id="lb-start" ${ps.length < 2 ? "disabled" : ""}>ابدأ اللعبة (${ps.length} لاعبين)</button>` : ""}
    </div>
  </section>`;
  app.querySelector("#lb-back").onclick = home;
  const copy = app.querySelector("#lb-copy");
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(O.code); } catch { return; }
    copy.innerHTML = ICONS.check; setTimeout(() => { copy.innerHTML = ICONS.copy; }, 1500);
  };
  const st = app.querySelector("#lb-start");
  if (st) st.onclick = hostStartRound;
}

function waitScreen() {
  stopTimer(); screen = "wait";
  const R = S.online.room, asking = R.stage === "ask";
  const waiting = S.players.filter(p => !p.left && (asking ? !ansOf(R.answers[p.id], S.qi) : !R.ready.includes(p.id))).map(p => esc(p.name));
  app.innerHTML = `
  <section class="sheet narrow pass pop">
    <p class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</p>
    <h2><span class="spin"></span>ننتظر ${waiting.length ? waiting.join("، ") : "الباقين"}</h2>
    <p class="lead">${asking ? `إجابتك انرسلت. النتيجة تطلع أول ما يجاوب الكل${R.timer ? " أو يخلص الوقت" : ""}.` : `السؤال الجاي يطلع للكل مع بعض أول ما يخلصون قراءة النتائج${R.timer ? "، أو بعد شوي" : ""}.`}</p>
    <button class="link-btn" id="w-back">اطلع من الغرفة</button>
  </section>`;
  app.querySelector("#w-back").onclick = home;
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
  reveal();
}

function onlineHistory() {
  const R = S.online.room;
  return S.order.map((qIdx, i) => ({
    q: QUESTIONS[qIdx].q,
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
  scrollTo(0, 0);
  const vs = setup.mode === "vs";
  const names = vs
    ? [setup.names[0].trim() || "اللاعب ١", setup.names[1].trim() || "اللاعب ٢"]
    : [setup.names[0].trim() || "أنت"];
  S = {
    vs, timer: setup.timer,
    players: names.map(n => ({ name: n, score: 0 })),
    order: pickOrder(),
    qi: 0, turn: 0, answers: [], history: [],
  };
  renderHud();
  beginQuestion();
}

function currentQ() { return QUESTIONS[S.order[S.qi]]; }
function turnOrder() { return S.vs ? (S.qi % 2 === 0 ? [0, 1] : [1, 0]) : [0]; }

function beginQuestion() { S.turn = 0; S.answers = []; nextTurn(); }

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
    <p class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</p>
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
  scrollTo(0, 0);
  const Q = currentQ();
  app.innerHTML = `
  <section class="sheet narrow pop">
    <div class="qnum"><span class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</span>${dots()}</div>
    ${S.vs && !S.online ? `<span class="who">${ICONS.user}يجاوب الآن: ${esc(S.players[p].name)}</span>` : ""}
    ${S.online ? `<span class="who">${ICONS.users}غرفة <span dir="ltr">${S.online.code}</span> · ${S.players.length} لاعبين</span>` : ""}
    <p class="qtext">${Q.q}</p>
    <p class="hint">فيه <b>${Q.a.length}</b> إجابة صحيحة. فكّر في الأندر.</p>
    ${S.timer ? `<div class="timer" id="tbar"><div class="track"><div class="fill"></div></div><span class="sec">${ICONS.clock}<b id="tsec"></b></span></div>` : ""}
    <form id="f" class="answer-form" autocomplete="off">
      <input type="text" id="ans" aria-label="إجابتك" placeholder="اكتب إجابتك هنا" enterkeyhint="send">
      <button class="btn" type="submit" aria-label="أرسل"><span>أرسل</span>${ICONS.send}</button>
    </form>
    <div class="msg" id="msg" aria-live="polite"></div>
    <div class="ask-foot"><span></span><button class="link-btn" id="skip" type="button">ما أعرف، تخطَّ</button></div>
  </section>`;
  const input = app.querySelector("#ans");
  input.focus();
  const msg = app.querySelector("#msg");
  let tries = 0;
  app.querySelector("#f").onsubmit = e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { msg.textContent = "اكتب إجابة أولًا."; return; }
    const idx = findAnswer(Q, v);
    if (idx === -1 && tries === 0) {
      tries++;
      msg.textContent = severalNames(Q, v)
        ? "اكتب اسم واحد بس. الإجابة اللي فيها أكثر من اسم ما تنحسب."
        : "ما عرفنا هالإجابة. تأكد من الكتابة وجرّب مرة ثانية، أو أرسلها كما هي.";
      return;
    }
    record(p, v, idx);
  };
  input.oninput = () => { if (tries) { tries = 0; msg.textContent = ""; } };
  app.querySelector("#skip").onclick = () => record(p, "", -1);
  if (S.timer) startTimer(S.online ? (S.online.askEnds - Date.now()) / 1000 : TIME_LIMIT, () => record(p, input.value.trim(), input.value.trim() ? findAnswer(Q, input.value) : -1, true));
}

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
  const pts = idx >= 0 ? pointsFor(Q.a[idx][2]) : 0;
  if (S.online) { onlineRecord(text, timedOut); return; }
  S.players[p].score += pts;
  S.answers.push({ p, text, idx, pts, timedOut });
  renderHud();
  S.turn++;
  if (S.turn < turnOrder().length) nextTurn(); else reveal();
}

function reveal() {
  scrollTo(0, 0);
  const Q = currentQ();
  S.history.push({ q: Q.q, answers: S.answers.slice() });
  const pickedBy = {};
  S.answers.forEach(a => { if (a.idx >= 0) (pickedBy[a.idx] ||= []).push(S.players[a.p].name); });
  const sorted = Q.a.map((a, i) => ({ a, i })).sort((x, y) => y.a[2] - x.a[2]);
  const maxPct = sorted[0].a[2];

  const banners = S.answers.map(a => {
    const name = S.vs ? `<span class="who-name">${esc(S.players[a.p].name)}</span>` : "";
    if (a.idx >= 0) {
      const ans = Q.a[a.idx], t = tierOf(ans[2]);
      return `<div class="result-banner ok" data-tier="${t.id}">
        <span class="rb-icon">${ICONS.check}</span>
        <div class="rb-main">${name}<span class="ans">${esc(ans[0])}</span><span class="sub">${tierChip(t, "إجابة " + t.name)}<span>اختارها ${ans[2]}٪</span></span></div>
        <div class="pts" data-count="${a.pts}">+${a.pts}</div></div>`;
    }
    const why = a.timedOut && !a.text ? "انتهى الوقت" : a.text ? `«${esc(a.text)}» مو من الإجابات` : "تخطّى السؤال";
    return `<div class="result-banner no"><span class="rb-icon">${ICONS.x}</span><div class="rb-main">${name}<span class="ans">${why}</span></div><div class="pts">+0</div></div>`;
  }).join("");

  let lead = "";
  if (S.vs && S.players.length > 1) {
    const [a, b] = [...S.players].sort((x, y) => y.score - x.score);
    lead = a.score === b.score ? `<p class="lead-line">تعادل على الصدارة بـ ${a.score} نقطة.</p>` :
      `<p class="lead-line">المتصدّر الآن: <b>${esc(a.name)}</b> بفارق ${a.score - b.score} عن ${esc(b.name)}.</p>`;
  }
  const last = S.qi === TOTAL_Q - 1;

  app.innerHTML = `
  <section class="sheet narrow pop">
    <div class="qnum"><span class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</span>${dots()}</div>
    <p class="q-mini">${Q.q}</p>
    <div class="answers-now">${banners}</div>
    ${lead}
    <div>
      <div class="board-head"><h3>كل الإجابات الصحيحة</h3><span>النسبة · النقاط</span></div>
      <ul class="board">
        ${sorted.map(({ a, i }, n) => `
          <li class="${pickedBy[i] ? "picked" : ""}" data-tier="${tierOf(a[2]).id}" style="--i:${Math.min(n, 20)}">
            <span class="dot" title="${tierOf(a[2]).name}"></span>
            <span class="name">${esc(a[0])}<small>${esc(a[1])}</small>${pickedBy[i] ? pickedBy[i].map(n => `<span class="tag">${S.vs ? esc(n) : "اخترتها"}</span>`).join("") : ""}</span>
            <span class="pct">${a[2]}٪</span>
            <span class="p">${pointsFor(a[2])}</span>
            <span class="bar" style="width:calc((100% - 28px) * ${(a[2] / maxPct).toFixed(3)})"></span>
          </li>`).join("")}
      </ul>
    </div>
    <div class="actions"><span></span><button class="btn lg" id="next">${last ? "شوف النتيجة النهائية" : "السؤال التالي"}${ICONS.forward}</button></div>
  </section>`;
  countUp(app.querySelectorAll(".pts[data-count]"));
  const mine = S.answers.find(a => a.p === 0);
  if (mine) sfx(mine.idx >= 0 ? (Q.a[mine.idx][2] <= 5 ? "rare" : "correct") : "wrong");
  const btn = app.querySelector("#next");
  btn.focus();
  btn.onclick = () => {
    if (S.online) onlineNext();
    else if (last) finish();
    else { S.qi++; beginQuestion(); }
  };
}

// Points roll up from zero, unless the player asked for less motion.
function countUp(els) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  els.forEach(el => {
    const to = +el.dataset.count, t0 = performance.now(), dur = 700;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = "+" + Math.round(to * e);
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    el.textContent = "+0";
    requestAnimationFrame(step);
  });
}

function rankFor(s) { return G.ranks.find(([min]) => s >= min)[1]; }

function finish() {
  scrollTo(0, 0);
  stopTimer();
  screen = "finish";
  if (S.online) { syncPlayers(); S.history = onlineHistory(); }
  const ps = S.players;
  const max = Math.max(...ps.map(p => p.score));
  const tie = S.vs && ps.filter(p => p.score === max).length > 1;
  let headline;
  if (!S.vs) {
    const prev = bestSolo();
    const s = ps[0].score;
    headline = s > prev && prev > 0 ? "رقم قياسي جديد!" : "مستواك: " + rankFor(s);
    sfx(s > prev && prev > 0 ? "win" : "end");
    saveBest(s);
  } else {
    headline = tie ? "تعادل على المركز الأول! محتاجين جولة ثانية" : `${esc(ps.find(p => p.score === max).name)} ${G.winner}`;
    sfx(tie ? "end" : ps[0].score === max ? "win" : "lose");
  }
  const pick = (h, pi) => {
    const Q = QUESTIONS.find(q => q.q === h.q);
    const a = h.answers.find(x => x.p === pi) || { idx: -1, pts: 0 };
    return { a, ans: a.idx >= 0 ? Q.a[a.idx] : null };
  };
  const rows = S.history.map((h, i) => {
    const cells = ps.map((_, pi) => {
      const { a, ans } = pick(h, pi), t = ans && tierOf(ans[2]);
      const label = ans ? `<span class="dot" data-tier="${t.id}"></span>${esc(ans[0])}` : `<span class="muted">—</span>`;
      return `<td class="a">${label}</td><td class="num" ${t ? `data-tier="${t.id}"` : ""}>${a.pts}</td>`;
    }).join("");
    return `<tr><td>${i + 1}</td><td class="q">${h.q}</td>${cells}</tr>`;
  }).join("");
  // how many answers of each tier a player found
  const tierCounts = pi => {
    const n = {};
    S.history.forEach(h => { const { ans } = pick(h, pi); if (ans) { const t = tierOf(ans[2]); n[t.id] = (n[t.id] || 0) + 1; } });
    return TIERS.filter(t => n[t.id]).map(t => tierChip(t, `${n[t.id]} ${t.name}`)).join("") || `<span class="muted" style="font-size:.8rem">ولا إجابة صحيحة</span>`;
  };
  const money = n => `${G.poster.pre}${(n * G.poster.mult).toLocaleString("en-US")}${G.poster.post}`;

  app.innerHTML = `
  <section class="sheet pop">
    <div class="finish-head">
      <p class="eyebrow">انتهت الجولة · ${TOTAL_Q} أسئلة</p>
      <h1>${headline}</h1>
    </div>
    <div class="final-scores">
      ${ps.map((p, pi) => ({ p, pi })).sort((x, y) => y.p.score - x.p.score).map(({ p, pi }) => {
        const win = S.vs && !tie && p.score === max;
        return `<div class="result-card ${win ? "win" : ""}">
          ${win ? `<span class="crown">${ICONS.crown}${esc(G.crown)}</span>` : ""}
          <div class="rc-top"><b>${G.poster.t}</b><small>${G.poster.d}</small></div>
          <span class="avatar">${esc(initial(p.name))}</span>
          <div class="rc-name">${esc(p.name)}</div>
          <div class="rc-rank">${rankFor(p.score)}</div>
          <div class="rc-score"><b>${p.score}</b> نقطة</div>
          ${G.poster.mult > 1 ? `<div class="rc-bounty">${money(p.score)}</div>` : ""}
          <div class="rc-tiers">${tierCounts(pi)}</div>
        </div>`;
      }).join("")}
      ${!S.vs ? `<div class="score-card"><span class="muted">${G.poster.best}</span><span class="big">${bestSolo()}</span>${G.poster.mult > 1 ? `<span class="rc-bounty">${money(bestSolo())}</span>` : ""}<span class="muted">محفوظة على هذا الجهاز</span></div>` : ""}
    </div>
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>#</th><th>السؤال</th>${ps.map(p => `<th colspan="2">${esc(p.name)}</th>`).join("")}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    ${S.online ? `<div class="msg" id="room-info" aria-live="polite"></div>` : ""}
    <div class="actions">
      <button class="link-btn" id="menu">${S.online ? "اطلع من الغرفة" : "القائمة"}</button>
      ${!S.online ? `<button class="btn lg" id="again">${ICONS.replay}العب مرة ثانية</button>` : S.online.isHost ? `<button class="btn lg" id="again">${ICONS.replay}جولة جديدة بنفس الغرفة</button>` : ""}
    </div>
  </section>`;
  renderHud();
  const again = app.querySelector("#again");
  if (again) again.onclick = () => { if (S.online) hostStartRound(); else start(); };
  if (S.online) finishRoomInfo();
  app.querySelector("#menu").onclick = home;
}

// Back: in a round (solo or online) ask first, then go to this game's menu; from a game's menu go to the game list.
document.getElementById("nav-back").onclick = () => {
  if (screen === "hub") return;
  if (S && screen !== "finish") {
    const msg = S.online ? "تبي تطلع من الغرفة؟" : "تبي توقف الجولة؟ نتيجتها بتضيع.";
    if (!confirm(msg)) return;
  }
  if (S) home(); else if (screen === "home") hubScreen(); else home();
};
const soundBtn = document.getElementById("nav-sound");
document.getElementById("nav-back").innerHTML = ICONS.back;
const showSound = () => { const soundOn = isSoundOn(); soundBtn.innerHTML = soundOn ? ICONS.soundOn : ICONS.soundOff; soundBtn.title = soundOn ? "إيقاف الأصوات" : "تشغيل الأصوات"; soundBtn.setAttribute("aria-pressed", String(soundOn)); };
soundBtn.onclick = () => { setSoundOn(!isSoundOn()); showSound(); sfx("click"); };
showSound();
hubScreen();
