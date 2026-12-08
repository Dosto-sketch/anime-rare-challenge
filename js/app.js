import { GAMES, EMBLEMS, CATS, LOGOS } from "./games.js";
import { findAnswer, pointsFor, prepGame, severalNames } from "./match.js";
import { sfx, isSoundOn, setSoundOn } from "./sound.js";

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
function applyTheme(id) {
  document.body.dataset.game = id;
  const g = GAMES[id];
  document.getElementById("emblem").innerHTML = id === "hub" ? EMBLEMS.hub : `<span class="emblem-plate"><img src="${LOGOS[id]}" alt=""></span>`;
  document.getElementById("brand").innerHTML = g ? `${esc(g.title)}<small>${esc(g.tagline)}</small>` : `تحدي الإجابة<small>اختر لعبتك، والإجابة الأندر تكسب</small>`;
  document.title = g ? g.title : "تحدي الإجابة";
}

function hubScreen() {
  stopTimer(); leaveOnline(); S = null; screen = "hub";
  scrollTo(0, 0);
  applyTheme("hub"); hud.innerHTML = "";
  const best = g => { try { return +localStorage.getItem(g.store) || 0; } catch { return 0; } };
  const card = g => `
        <button class="game-card" data-id="${g.id}" style="--c1:${g.colors[0]};--c2:${g.colors[1]}">
          <span class="gc-logo"><img src="${LOGOS[g.id]}" alt="" loading="lazy"></span>
          <b>${esc(g.name)}</b>
          <span class="gc-meta">${g.questions.length} سؤال${best(g) ? ` · أفضل نتيجة ${best(g)}` : ""}</span>
        </button>`;
  app.innerHTML = `
  <section class="sheet pop">
    <p class="eyebrow">اختر لعبتك</p>
    <h1>تحدي الإجابة</h1>
    <p class="muted">كل لعبة ٩ أسئلة، وكل سؤال له إجابات صحيحة كثيرة. كل ما كانت إجابتك أندر، أخذت نقاط أكثر. العب لحالك، أو أونلاين مع أصحابك.</p>
    <div class="stats">
      <span><b>${Object.values(GAMES).length}</b> ألعاب</span>
      <span><b>${CATS.length}</b> فئات</span>
      <span><b>${Object.values(GAMES).reduce((n, g) => n + g.questions.length, 0)}</b> سؤال</span>
    </div>
    ${CATS.map(([cat, label]) => `
    <div class="cat">
      <h2 class="cat-title">${label}</h2>
      <div class="games">${Object.values(GAMES).filter(g => g.cat === cat).map(card).join("")}</div>
    </div>`).join("")}
  </section>`;
  app.querySelectorAll(".game-card[data-id]").forEach(b => b.onclick = () => { selectGame(b.dataset.id); home(); });
}

// ---------- State ----------
let S = null;
let setup = { mode: "solo", names: ["", ""], timer: true };
let tick = null;

function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
function bestSolo() { try { return +localStorage.getItem(G.store) || 0; } catch { return 0; } }
function saveBest(v) { try { if (v > bestSolo()) localStorage.setItem(G.store, String(v)); } catch {} }

const app = document.getElementById("app");
const hud = document.getElementById("hud");

function renderHud() {
  if (!S) { const b = bestSolo(); hud.innerHTML = b ? `<span class="pill">أفضل نتيجة فردية: <b>${b}</b></span>` : ""; return; }
  hud.innerHTML = S.players.map(p => `<span class="pill">${esc(p.name)}: <b>${p.score}</b></span>`).join("");
}

// ---------- Screens ----------
function home() {
  stopTimer(); leaveOnline(); S = null; applyTheme(G.id); renderHud(); screen = "home";
  scrollTo(0, 0);
  const vs = setup.mode === "vs";
  const online = setup.mode === "online";
  app.innerHTML = `
  <section class="sheet pop">
    <p class="eyebrow">٩ أسئلة عشوائية من ${QUESTIONS.length} · إجابات كثيرة صحيحة</p>
    <div class="hero"><span class="don" aria-hidden="true">${G.sfx}</span><h1>${G.hero}</h1></div>
    <p class="muted">كل سؤال له إجابات صحيحة كثيرة، لكن مو كلها بنفس القيمة. الإجابة اللي يقولها الكل تجيب نقاط قليلة، والإجابة النادرة اللي قليل يتذكرها تجيب نقاط كثيرة.</p>
    <ul class="rules">
      <li>نقاطك = ١٠٠ ناقص نسبة اختيار الإجابة. إجابة نسبتها ٣٠٪ تعطيك ٧٠، ونسبتها ١٪ تعطيك ٩٩.</li>
      <li>الإجابة الغلط أو انتهاء الوقت = صفر.</li>
      <li>تقدر تكتب بالعربي أو الإنجليزي، والأخطاء الإملائية البسيطة مقبولة.</li>
    </ul>
    <div class="modes" role="group" aria-label="طريقة اللعب">
      <button class="mode" id="m-solo" aria-pressed="${!vs && !online}"><b>لحالي</b><span>حاول تكسر أفضل نتيجة لك</span></button>
      <button class="mode" id="m-on" aria-pressed="${online}" ${db ? "" : "disabled"}><b>أونلاين ضد صديق</b><span>${db ? "كل واحد من جهازه ومتصفحه، برمز غرفة" : "ما قدرنا نحمّل أداة الاتصال. تأكد من الإنترنت وحدّث الصفحة."}</span></button>
    </div>
    <div class="names">
      <div class="field"><label for="n1">${vs ? "اسم اللاعب الأول" : "اسمك"}</label><input type="text" id="n1" maxlength="18" placeholder="مثلًا: ${G.ph[0]}" value="${esc(setup.names[0])}"></div>
      ${vs ? `<div class="field"><label for="n2">اسم اللاعب الثاني</label><input type="text" id="n2" maxlength="18" placeholder="مثلًا: زورو" value="${esc(setup.names[1])}"></div>` : ""}
    </div>
    <label class="check"><input type="checkbox" id="tmr" ${setup.timer ? "checked" : ""}> مؤقت ${TIME_LIMIT} ثانية لكل إجابة</label>
    <div class="row end"><button class="btn ghost" id="to-hub">كل الألعاب</button><button class="btn" id="go">${G.start}</button></div>
  </section>`;
  app.querySelector("#to-hub").onclick = hubScreen;
  const keep = () => { setup.names[0] = app.querySelector("#n1").value; const n2 = app.querySelector("#n2"); if (n2) setup.names[1] = n2.value; setup.timer = app.querySelector("#tmr").checked; };
  app.querySelector("#m-solo").onclick = () => { keep(); setup.mode = "solo"; home(); };
  app.querySelector("#m-on").onclick = () => { keep(); setup.mode = "online"; home(); };
  app.querySelector("#go").onclick = () => { keep(); if (setup.mode === "online") onlineScreen(); else start(); };
}

// ---------- Online (2–5 browsers via a public message relay, with a room code; the room creator's browser runs the room) ----------
let db = typeof globalThis.mqtt !== "undefined"; // online mode is available when the messaging library loaded
let screen = "home";
const MAX_PLAYERS = 5;
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function newCode() { let c = ""; for (let i = 0; i < 4; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]; return c; }
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// Transport: every message goes through public MQTT relays over secure websockets, so it works on any network
// (no direct device-to-device link). We use two relays at once and drop duplicates, so one being down is fine.
const BROKERS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
const TOPIC = code => "op-rare-quiz/v3/" + code;
function netOpen(code, onMsg, onReady) {
  const seen = new Set();
  let ready = false;
  const clients = BROKERS.map(url => {
    const c = mqtt.connect(url, { clientId: "oprq_" + rid(), clean: true, connectTimeout: 10000, reconnectPeriod: 3000, keepalive: 30 });
    c.on("connect", () => {
      c.subscribe(TOPIC(code) + "/+", { qos: 0 }, err => { if (!err && !ready) { ready = true; onReady(); } });
    });
    c.on("message", (topic, payload) => {
      let m; try { m = JSON.parse(payload.toString()); } catch { return; }
      if (!m || typeof m !== "object" || typeof m.mid !== "string" || seen.has(m.mid)) return;
      seen.add(m.mid); if (seen.size > 3000) seen.clear();
      onMsg(topic.endsWith("/up") ? "up" : "down", m);
    });
    c.on("error", () => {});
    return c;
  });
  return {
    send(dir, m) {
      const s = JSON.stringify({ ...m, mid: rid() });
      for (const c of clients) if (c.connected) c.publish(TOPIC(code) + "/" + dir, s, { qos: 0 });
    },
    close() { for (const c of clients) { try { c.end(true); } catch {} } },
  };
}

function leaveOnline() {
  const O = S?.online; if (!O) return;
  clearTimeout(O.slowTimer);
  O.timers.forEach(clearInterval); O.timers = [];
  if (O.net && !O.closing) {
    if (O.isHost) O.net.send("down", { t: "closed", host: O.hostKey });
    else O.net.send("up", { t: "bye", from: O.me });
  }
  O.closing = true;
  const net = O.net; O.net = null;
  if (net) setTimeout(() => net.close(), 400); // let the goodbye go out first
}
function fail(message) { leaveOnline(); S = null; renderHud(); onlineScreen(message); }
addEventListener("pagehide", () => leaveOnline());

function onlineScreen(err = "") {
  screen = "online-setup";
  const name = setup.names[0].trim();
  app.innerHTML = `
  <section class="sheet pop">
    <p class="eyebrow">${esc(G.name)} · أونلاين من ٢ إلى ${MAX_PLAYERS} لاعبين</p>
    <h2>أنشئ غرفة أو ادخل غرفة صديقك</h2>
    <div class="field"><label for="on-name">اسمك</label><input type="text" id="on-name" maxlength="18" placeholder="مثلًا: ${G.ph[0]}" value="${esc(name)}"></div>
    <div class="split">
      <div class="box">
        <h3>غرفة جديدة</h3>
        <p class="muted">تطلع لك رمز من ٤ حروف، ترسله لأصحابك (لين ${MAX_PLAYERS - 1} لاعبين معك). خلّ الصفحة مفتوحة لين تخلصون.</p>
        <label class="check"><input type="checkbox" id="on-tmr" ${setup.timer ? "checked" : ""}> مؤقت ${TIME_LIMIT} ثانية</label>
        <button class="btn" id="on-create">أنشئ غرفة</button>
      </div>
      <div class="box">
        <h3>عندي رمز</h3>
        <input type="text" id="on-code" class="code-input" maxlength="4" placeholder="ABCD" aria-label="رمز الغرفة" autocomplete="off">
        <button class="btn" id="on-join">ادخل الغرفة</button>
      </div>
    </div>
    <div class="msg" id="on-msg" aria-live="polite">${esc(err)}</div>
    <div class="row end"><button class="btn ghost" id="on-back">رجوع</button></div>
  </section>`;
  const msg = app.querySelector("#on-msg");
  const getName = () => { const n = app.querySelector("#on-name").value.trim(); setup.names[0] = n; return n; };
  const busy = on => app.querySelectorAll(".btn").forEach(b => b.disabled = on);
  app.querySelector("#on-back").onclick = home;
  app.querySelector("#on-create").onclick = () => {
    const n = getName(); if (!n) { msg.textContent = "اكتب اسمك أولًا."; return; }
    setup.timer = app.querySelector("#on-tmr").checked;
    busy(true); msg.innerHTML = `<span class="spin"></span>ننشئ الغرفة…`;
    hostRoom(newCode(), n);
  };
  app.querySelector("#on-join").onclick = () => {
    const n = getName(); if (!n) { msg.textContent = "اكتب اسمك أولًا."; return; }
    const code = app.querySelector("#on-code").value.trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(code)) { msg.textContent = "الرمز ٤ حروف أو أرقام."; return; }
    busy(true); msg.innerHTML = `<span class="spin"></span>ندوّر على الغرفة…`;
    joinRoom(code, n);
  };
}

// Room = the shared truth. The host owns it and sends a full copy to everyone on every change.
// { round, phase: "lobby"|"play"|"done", order, timer, players: [{id,name,left}], roster: [ids playing this round], answers: {id: {r0: answer…}} }
function makeState(code, isHost, myName) {
  S = {
    vs: true, timer: setup.timer, players: [], order: null, qi: 0, turn: 0, answers: [], history: [],
    online: { code, isHost, me: isHost ? "host" : null, room: null, round: -1, net: null, timers: [], lastSeen: new Map(), hostKey: null, joined: false, lastRoom: 0, slowTimer: null, closing: false, hostGone: false },
  };
}
const activePlayers = R => R.players.filter(p => !p.left);
function ansOf(answers, qi) { return answers?.["r" + qi]; }
function countAns(answers) { return Object.keys(answers || {}).length; }
function isLeft(R, id) { return !!R.players.find(p => p.id === id)?.left; }

// Answers from other browsers are untrusted: keep only a valid answer index and recompute points here.
function cleanAnswer(a, r, order) {
  const Q = QUESTIONS[order?.[r]];
  const idx = Q && Number.isInteger(a?.idx) && a.idx >= 0 && a.idx < Q.a.length ? a.idx : -1;
  return { idx, pts: idx >= 0 ? pointsFor(Q.a[idx][2]) : 0, text: String(a?.text ?? "").slice(0, 60), timedOut: !!a?.timedOut };
}

// ----- host side -----
const BEAT = 3000;          // host re-sends the room, guests ping, this often
const GONE_AFTER = 20000;   // silence longer than this = that player (or the host) left

function hostRoom(code, name) {
  makeState(code, true, name);
  const O = S.online;
  O.hostKey = rid();
  O.room = { game: G.id, round: 0, phase: "lobby", order: null, timer: setup.timer, players: [{ id: "host", name, left: false }], roster: [], answers: {} };
  O.slowTimer = setTimeout(() => { if (screen !== "lobby" && S?.online === O) fail("ما قدرنا ننشئ الغرفة. تأكد من الإنترنت وجرّب مرة ثانية."); }, 15000);
  O.net = netOpen(code, (dir, m) => { if (S?.online === O && dir === "up") hostOnMsg(m); }, () => {
    if (S?.online !== O) return;
    clearTimeout(O.slowTimer);
    applyRoom();
    O.timers.push(setInterval(() => {
      const now = Date.now();
      for (const p of O.room.players) if (p.id !== "host" && !p.left && now - (O.lastSeen.get(p.id) || 0) > GONE_AFTER) hostDrop(p.id);
      hostBroadcast();
    }, BEAT));
  });
}

function hostOnMsg(m) {
  const O = S.online, R = O.room;
  const id = typeof m.from === "string" ? m.from.slice(0, 40) : "";
  if (!id || id === "host") return;
  O.lastSeen.set(id, Date.now());
  const p = R.players.find(x => x.id === id);
  if (m.t === "hello") {
    if (p && !p.left) return;
    if (R.phase === "play") return O.net.send("down", { t: "reject", to: id, why: "started", host: O.hostKey });
    if (activePlayers(R).length >= MAX_PLAYERS) return O.net.send("down", { t: "reject", to: id, why: "full", host: O.hostKey });
    const name = String(m.name ?? "").trim().slice(0, 18) || "لاعب";
    if (p) { p.name = name; p.left = false; } else R.players.push({ id, name, left: false });
    hostChanged();
  } else if (m.t === "answer") {
    hostTakeAnswer(id, m.round, m.r, m.a);
  } else if (m.t === "bye") {
    hostDrop(id);
  }
}

function hostTakeAnswer(id, round, r, a) {
  const R = S.online.room;
  if (R.phase !== "play" || round !== R.round || !R.roster.includes(id) || isLeft(R, id) || !Number.isInteger(r) || r < 0 || r >= TOTAL_Q) return;
  const mine = (R.answers[id] ||= {});
  if (mine["r" + r]) return;
  mine["r" + r] = cleanAnswer(a, r, R.order);
  hostChanged();
}

function hostDrop(id) {
  const O = S?.online;
  if (!O || !O.isHost || O.closing) return;
  const p = O.room.players.find(p => p.id === id);
  if (!p || p.left) return;
  p.left = true;
  hostChanged();
}

function hostBroadcast() { const O = S.online; O.net?.send("down", { t: "room", host: O.hostKey, room: O.room }); }

function hostChanged() {
  const R = S.online.room;
  if (R.phase === "play" && R.roster.every(id => isLeft(R, id) || countAns(R.answers[id]) >= TOTAL_Q)) R.phase = "done";
  hostBroadcast();
  applyRoom();
}

function hostStartRound() {
  const O = S.online, R = O.room, now = Date.now();
  // anyone silent for a few seconds closed their page without saying bye
  R.players.forEach(p => { if (p.id !== "host" && now - (O.lastSeen.get(p.id) || 0) > 8000) p.left = true; });
  R.players = activePlayers(R);
  if (R.players.length < 2) return;
  R.round++; R.phase = "play"; R.order = pickOrder(); R.roster = R.players.map(p => p.id); R.answers = {};
  hostChanged();
}

// ----- guest side -----
function joinRoom(code, name) {
  makeState(code, false, name);
  const O = S.online;
  O.me = "g" + rid();
  O.slowTimer = setTimeout(() => { if (!O.joined && S?.online === O) fail("ما لقينا غرفة بهالرمز. تأكد منه، وتأكد إن صاحب الغرفة فاتح الصفحة."); }, 15000);
  O.net = netOpen(code, (dir, m) => { if (S?.online === O && dir === "down") guestOnMsg(m); }, () => {
    if (S?.online !== O) return;
    O.net.send("up", { t: "hello", from: O.me, name });
    O.timers.push(setInterval(() => {
      if (!O.joined) O.net?.send("up", { t: "hello", from: O.me, name });
      else {
        O.net?.send("up", { t: "ping", from: O.me });
        if (Date.now() - O.lastRoom > GONE_AFTER) hostLeft();
      }
    }, BEAT));
  });
}

function hostLeft() {
  const O = S?.online;
  if (!O || O.closing || O.hostGone) return;
  O.hostGone = true;
  if (screen === "finish") { finishRoomInfo(); leaveOnline(); return; }
  fail("صاحب الغرفة طلع أو انقطع اتصاله. ابدأوا غرفة جديدة.");
}

function guestOnMsg(m) {
  const O = S.online;
  if (O.hostKey && m.host !== O.hostKey) return; // only listen to the host we joined
  if (m.t === "reject" && m.to === O.me) return fail(m.why === "full" ? `الغرفة مليانة (${MAX_PLAYERS} لاعبين).` : "الجولة بادية. انتظر لين تخلص وادخل بالرمز مرة ثانية.");
  if (m.t === "closed" && O.hostKey) return hostLeft();
  if (m.t !== "room") return;
  if (m.room && m.room.game !== G.id && GAMES[m.room?.game]) selectGame(m.room.game);
  const R = cleanRoom(m.room);
  if (!R) return fail("نسخة اللعبة عند صاحب الغرفة مختلفة. خلّوا الكل يحدّث الصفحة.");
  const meIn = R.players.some(p => p.id === O.me && !p.left);
  if (!meIn) {
    if (O.joined) fail("انقطع اتصالك بالغرفة. ادخل بالرمز مرة ثانية.");
    return; // not let in yet; our hello is still on its way
  }
  if (!O.hostKey) O.hostKey = typeof m.host === "string" ? m.host : "";
  O.joined = true;
  O.lastRoom = Date.now();
  clearTimeout(O.slowTimer);
  // keep my own just-sent answer until the host's copy includes it
  const mine = O.room?.answers?.[O.me];
  if (mine && R.roster.includes(O.me) && R.round === O.room.round) R.answers[O.me] = { ...mine, ...(R.answers[O.me] || {}) };
  O.room = R;
  applyRoom();
}

function cleanRoom(R) {
  if (!R || typeof R !== "object" || !Array.isArray(R.players)) return null;
  const order = R.order == null ? null : R.order;
  if (order && !(Array.isArray(order) && order.length === TOTAL_Q && order.every(i => Number.isInteger(i) && i >= 0 && i < QUESTIONS.length))) return null;
  const players = R.players.slice(0, 20).map(p => ({ id: String(p?.id ?? ""), name: String(p?.name ?? "لاعب").slice(0, 18), left: !!p?.left }));
  const roster = Array.isArray(R.roster) ? R.roster.slice(0, MAX_PLAYERS).map(String) : [];
  const answers = {};
  if (order && R.answers && typeof R.answers === "object") for (const id of roster) {
    const src = R.answers[id];
    if (!src || typeof src !== "object") continue;
    const d = {};
    for (const k in src) { const m = /^r(\d)$/.exec(k); if (m && +m[1] < TOTAL_Q) d[k] = cleanAnswer(src[k], +m[1], order); }
    answers[id] = d;
  }
  return {
    round: Number.isInteger(R.round) ? R.round : 0,
    phase: ["lobby", "play", "done"].includes(R.phase) ? R.phase : "lobby",
    game: G.id, order, timer: !!R.timer, players, roster, answers,
  };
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
  const inRound = R.phase !== "lobby" && R.roster.includes(O.me);
  if (inRound && R.phase === "play" && R.round !== O.round) {
    O.round = R.round; S.order = R.order; S.timer = R.timer; S.qi = 0; S.history = [];
    syncPlayers(); onlineAsk(); return;
  }
  syncPlayers();
  if (!inRound || R.round !== O.round) { lobby(); return; }
  if (screen === "wait") { if (allAnswered(S.qi)) onlineReveal(); else waitScreen(); }
  else if (screen === "finish") finishRoomInfo();
}

function allAnswered(qi) {
  const R = S.online.room;
  return R.roster.every(id => isLeft(R, id) || ansOf(R.answers[id], qi));
}

function lobby() {
  screen = "lobby";
  const O = S.online, R = O.room;
  const ps = activePlayers(R);
  const between = R.phase !== "lobby";
  app.innerHTML = `
  <section class="sheet pop">
    <p class="eyebrow">${esc(G.name)} · غرفة أونلاين · ${ps.length} من ${MAX_PLAYERS} لاعبين</p>
    <h2>${O.isHost ? "أرسل هالرمز لأصحابك" : R.phase === "play" ? "دخلت الغرفة، والجولة الحالية شغالة" : "دخلت الغرفة"}</h2>
    <div class="code" aria-label="رمز الغرفة">${O.code}</div>
    <p class="muted">${O.isHost ? `كل واحد يفتح نفس رابط اللعبة، يختار «أونلاين» ثم «عندي رمز» ويكتب الرمز. يمديك تلعب مع ${MAX_PLAYERS - 1} لاعبين بالكثير.` : between ? "تدخل معهم من الجولة الجاية أول ما يبدأها صاحب الغرفة." : "ننتظر صاحب الغرفة يبدأ اللعبة."}</p>
    <ul class="plist">
      ${ps.map(p => `<li><span>${esc(p.name)}</span><span class="muted">${p.id === O.me ? "أنت" : p.id === "host" ? "صاحب الغرفة" : "جاهز"}</span></li>`).join("")}
      ${ps.length < MAX_PLAYERS ? `<li><span class="muted"><span class="spin"></span>ننتظر لاعبين ثانيين…</span></li>` : ""}
    </ul>
    <div class="msg" id="lobby-msg" aria-live="polite">${O.isHost && ps.length < 2 ? "تحتاج لاعب واحد على الأقل معك عشان تبدأ." : ""}</div>
    <div class="row end">
      <button class="btn ghost" id="lb-back">اطلع من الغرفة</button>
      ${O.isHost ? `<button class="btn" id="lb-start" ${ps.length < 2 ? "disabled" : ""}>ابدأ اللعبة (${ps.length} لاعبين)</button>` : ""}
    </div>
  </section>`;
  app.querySelector("#lb-back").onclick = home;
  const st = app.querySelector("#lb-start");
  if (st) st.onclick = hostStartRound;
}

function onlineAsk() {
  const O = S.online;
  if (ansOf(O.room.answers[O.me], S.qi)) { screen = "wait"; waitScreen(); applyRoom(); return; }
  screen = "ask";
  askScreen(0);
}

function waitScreen(note = "") {
  const R = S.online.room;
  const waiting = S.players.filter(p => !p.left && !ansOf(R.answers[p.id], S.qi)).map(p => esc(p.name));
  app.innerHTML = `
  <section class="sheet pass pop">
    <p class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</p>
    <h2><span class="spin"></span>ننتظر ${waiting.length ? waiting.join("، ") : "الباقين"}</h2>
    <p class="muted">إجابتك انرسلت. النتيجة تطلع أول ما يجاوب الكل.</p>
    <div class="msg" id="msg" aria-live="polite">${esc(note)}</div>
    <button class="btn ghost" id="w-back">اطلع من الغرفة</button>
  </section>`;
  app.querySelector("#w-back").onclick = home;
}

function onlineRecord(text, idx, pts, timedOut) {
  const O = S.online, R = O.room;
  const a = { idx, pts, text: text.slice(0, 60), timedOut };
  screen = "wait";
  if (O.isHost) { waitScreen(); hostTakeAnswer("host", R.round, S.qi, a); return; }
  (R.answers[O.me] ||= {})["r" + S.qi] = cleanAnswer(a, S.qi, R.order);
  O.net?.send("up", { t: "answer", from: O.me, round: R.round, r: S.qi, a });
  waitScreen();
  applyRoom();
}

function onlineReveal() {
  screen = "reveal";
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
  el.innerHTML = `في الغرفة الآن: <b>${here.map(p => esc(p.name)).join("، ")}</b> · الرمز <b dir="ltr">${O.code}</b> (يقدر أحد جديد يدخل قبل الجولة الجاية)` +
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
  <section class="sheet pass pop">
    <div class="hat" aria-hidden="true">👒</div>
    <p class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</p>
    <h2>دور ${esc(S.players[p].name)}</h2>
    <p class="muted">${first ? "خلّ صاحبك يبعد عينه عن الشاشة." : `سلّم الجهاز لـ ${esc(S.players[p].name)}، وإجابة ${esc(S.players[turnOrder()[0]].name)} مخفية.`}</p>
    <button class="btn" id="ready">جاهز، اعرض السؤال</button>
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
  <section class="sheet pop">
    <div class="qnum"><span class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</span>${dots()}</div>
    ${S.vs && !S.online ? `<span class="who">يجاوب الآن: ${esc(S.players[p].name)}</span>` : ""}
    ${S.online ? `<span class="who">غرفة ${S.online.code} · ${S.players.length} لاعبين</span>` : ""}
    <p class="qtext">${Q.q}</p>
    <p class="muted">فيه ${Q.a.length} إجابات صحيحة. فكّر في الأندر.</p>
    ${S.timer ? `<div class="timer" id="tbar"><div></div></div>` : ""}
    <form id="f" class="row" autocomplete="off">
      <div class="grow"><input type="text" id="ans" aria-label="إجابتك" placeholder="اكتب إجابتك هنا"></div>
      <button class="btn" type="submit">أرسل</button>
    </form>
    <div class="msg" id="msg" aria-live="polite"></div>
    <div class="row end"><button class="btn ghost" id="skip" type="button">ما أعرف، تخطَّ</button></div>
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
  if (S.timer) startTimer(() => record(p, input.value.trim(), input.value.trim() ? findAnswer(Q, input.value) : -1, true));
}

function startTimer(onEnd) {
  stopTimer();
  let left = TIME_LIMIT;
  const bar = document.getElementById("tbar");
  const fill = bar.firstElementChild;
  fill.style.width = "100%";
  tick = setInterval(() => {
    left--;
    fill.style.width = (left / TIME_LIMIT * 100) + "%";
    bar.classList.toggle("low", left <= 8);
    if (left <= 0) { stopTimer(); onEnd(); }
  }, 1000);
}
function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }

function record(p, text, idx, timedOut = false) {
  stopTimer();
  const Q = currentQ();
  const pts = idx >= 0 ? pointsFor(Q.a[idx][2]) : 0;
  if (S.online) { onlineRecord(text, idx, pts, timedOut); return; }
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
    const name = S.vs ? `${esc(S.players[a.p].name)}: ` : "";
    if (a.idx >= 0) {
      const ans = Q.a[a.idx];
      return `<div class="result-banner ok"><div>${name}<b>${esc(ans[0])}</b> صحيحة · اختارها ${ans[2]}٪${ans[2] <= 5 ? `<span class="rare">إجابة نادرة</span><span class="don sm" aria-hidden="true">ドン!</span>` : ""}</div><div class="pts">+${a.pts}</div></div>`;
    }
    const why = a.timedOut && !a.text ? "انتهى الوقت" : a.text ? `«${esc(a.text)}» مو من الإجابات` : "تخطّى السؤال";
    return `<div class="result-banner no"><div>${name}${why}</div><div class="pts">+0</div></div>`;
  }).join("");

  let lead = "";
  if (S.vs && S.players.length > 1) {
    const [a, b] = [...S.players].sort((x, y) => y.score - x.score);
    lead = a.score === b.score ? `<p class="muted">تعادل على الصدارة بـ ${a.score} نقطة.</p>` :
      `<p class="muted">المتصدّر الآن: <b>${esc(a.name)}</b> بفارق ${a.score - b.score} عن ${esc(b.name)}.</p>`;
  }
  const last = S.qi === TOTAL_Q - 1;

  app.innerHTML = `
  <section class="sheet pop">
    <div class="qnum"><span class="eyebrow">السؤال ${S.qi + 1} من ${TOTAL_Q}</span>${dots()}</div>
    <h3>${Q.q}</h3>
    <div class="answers-now">${banners}</div>
    ${lead}
    <div>
      <p class="eyebrow" style="margin-bottom:6px">كل الإجابات الصحيحة ونقاطها</p>
      <ul class="board">
        ${sorted.map(({ a, i }) => `
          <li class="${pickedBy[i] ? "picked" : ""}">
            <span class="bar" style="width:${(a[2] / maxPct * 100).toFixed(1)}%"></span>
            <span class="name">${esc(a[0])}<small>${esc(a[1])}</small>${pickedBy[i] ? pickedBy[i].map(n => `<span class="tag">${S.vs ? esc(n) : "اخترتها"}</span>`).join("") : ""}</span>
            <span class="pct">${a[2]}٪</span>
            <span class="p">${pointsFor(a[2])}</span>
          </li>`).join("")}
      </ul>
    </div>
    <div class="row end"><button class="btn" id="next">${last ? "شوف النتيجة النهائية" : "السؤال التالي"}</button></div>
  </section>`;
  const mine = S.answers.find(a => a.p === 0);
  if (mine) sfx(mine.idx >= 0 ? (Q.a[mine.idx][2] <= 5 ? "rare" : "correct") : "wrong");
  const btn = app.querySelector("#next");
  btn.focus();
  btn.onclick = () => {
    if (last) finish();
    else { S.qi++; if (S.online) onlineAsk(); else beginQuestion(); }
  };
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
  const rows = S.history.map((h, i) => {
    const Q = QUESTIONS.find(q => q.q === h.q);
    const cells = ps.map((_, pi) => {
      const a = h.answers.find(x => x.p === pi) || { idx: -1, pts: 0 };
      const label = a.idx >= 0 ? esc(Q.a[a.idx][0]) : `<span class="muted">—</span>`;
      return `<td>${label}</td><td class="num">${a.pts}</td>`;
    }).join("");
    return `<tr><td>${i + 1}</td><td>${h.q}</td>${cells}</tr>`;
  }).join("");

  app.innerHTML = `
  <section class="sheet pop">
    <p class="eyebrow">انتهت الرحلة · ${TOTAL_Q} أسئلة</p>
    <h1>${headline}</h1>
    <div class="final-scores ${ps.length > 2 ? "many" : ""}">
      ${[...ps].sort((x, y) => y.score - x.score).map(p => {
        const win = S.vs && !tie && p.score === max;
        return `<div class="wanted ${win ? "win" : ""}">
          <div class="w-t">${G.poster.t}</div>
          <div class="w-photo"><svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(20 2) scale(.6)">${G.photo.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g><text x="50" y="86" text-anchor="middle" font-family="Lalezar, Tahoma" font-size="40" fill="#6b4a24">${esc(p.name.trim().charAt(0) || "؟")}</text></svg></div>
          <div class="w-d">${G.poster.d}</div>
          <div class="w-n">${esc(p.name)}</div>
          <div class="w-r">${rankFor(p.score)}</div>
          <div class="w-b">${G.poster.pre}${(p.score * G.poster.mult).toLocaleString("en-US")}${G.poster.post}</div>
          <span class="muted" style="font-size:.8rem">${p.score} نقطة من ${TOTAL_Q * 99}</span>
          ${win ? `<span class="crown">${G.crown}</span>` : ""}
        </div>`;
      }).join("")}
      ${!S.vs ? `<div class="score-card"><span class="muted">${G.poster.best}</span><span class="big" style="direction:ltr">${G.poster.pre}${(bestSolo() * G.poster.mult).toLocaleString("en-US")}${G.poster.post}</span><span class="muted">${bestSolo()} نقطة · محفوظة على هذا الجهاز</span></div>` : ""}
    </div>
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>#</th><th>السؤال</th>${ps.map(p => `<th>${esc(p.name)}</th><th></th>`).join("")}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    ${S.online ? `<div class="msg" id="room-info" aria-live="polite"></div>` : ""}
    <div class="row end">
      <button class="btn ghost" id="menu">${S.online ? "اطلع من الغرفة" : "القائمة"}</button>
      ${!S.online ? `<button class="btn" id="again">العب مرة ثانية</button>` : S.online.isHost ? `<button class="btn" id="again">جولة جديدة بنفس الغرفة</button>` : ""}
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
const showSound = () => { const soundOn = isSoundOn(); soundBtn.textContent = soundOn ? "🔊" : "🔇"; soundBtn.title = soundOn ? "إيقاف الأصوات" : "تشغيل الأصوات"; soundBtn.setAttribute("aria-pressed", String(soundOn)); };
soundBtn.onclick = () => { setSoundOn(!isSoundOn()); showSound(); sfx("click"); };
showSound();
hubScreen();
