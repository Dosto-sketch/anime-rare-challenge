// ---------- Team mode ("جَمعة"): the game is the host ----------
// Two ways to play: every team around one screen, or every team on its own device (a room with a code).
// Either way one device runs the game (the "authority": the only device on one screen, the room's host
// in a room). Every move is an action; the authority checks it, changes the game, and in a room sends the
// new state to every device. Only the team whose turn it is can act; the others watch it live.
// The rules live in teamlogic.js; this file runs the turns and draws the screens.
import { GAMES, CATS, loadGame } from "./games.js";
import { findAnswer, prepGame, severalNames, syncScore, SYNC_PTS } from "./match.js";
import { sfx } from "./sound.js";
import { countAnswer } from "./stats.js";
import { logAnswer, noteHTML } from "./log.js";
import { loadSeen, clearSeen, markSeen, orderUnseen } from "./seen.js";
import { pickRound } from "./pick.js";
import { profile, cleanName } from "./profile.js";
import { CODE_LEN, secureOK, newCode, cleanCode, validCode, roomSecrets, newIdentity, connect, bankId } from "./net.js";
import { splitFlap } from "./fx.js";
import { tr, isEn, keepName, toArabic } from "./lang.js";
import { drawLeaderboard } from "./board.js";
import { pointsOf, pctText } from "./rarity.js";
import {
  newTeams, newBoard, cellsLeft, scoreAnswer, hintPicks, maskAnswer, standings, cleanGame, commonIdx,
  MIN_TEAMS, MAX_TEAMS, MIN_CATS, MAX_CATS, PER_CATS, LOCKED_TOP, TEAM_NAMES, TEAM_COLORS,
} from "./teamlogic.js";

const TIME = 45, STEAL_TIME = 20, MIN_ANSWERS = 5, KEY = "oddo-teams-2", TV = 1;
const ANY = -2;          // on one screen, anyone can act for any team
let C = null;            // ctx from app.js: { app, hud, esc, applyTheme, toTop, hubScreen, tierOf, tierChip, ICONS, setScreen }
let T = null;            // the game: { v, mode, code, teams, board, turn, timer, voice }
let P = null;            // what is on screen now: { seq, part, line, say, snd, cur, res }
let R = null;            // the room, when every team has its own device
let draft = null;        // the setup form while it is being filled
let shown = "", lastSnd = -1, localEnds = 0, sentTimeout = false, dTick = null, aTick = null;

// The same-word game ("كود نيمز"): two members of the team each write one word, hidden from the other, and
// score only if the words match. No answer list, so no steal (the words are out), no hint and no lock on it.
const isPair = id => GAMES[id]?.mode === "sync";
const pairAsk = () => !!P?.cur && isPair(T.board[P.cur.c].id);
// How many devices play for a team; with two or more, each member writes on their own.
const teamDevices = i => R ? R.devices().filter(d => d.team === i).length : 0;
const myId = () => R ? R.ident.id : "";

// A random board leaves the same-word game out: it needs two people in every team.
const teamIds = () => Object.keys(GAMES).filter(id => !GAMES[id].mode);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const authority = () => !R || R.host;
const save = () => { if (authority() && T?.board.length && !T.quick) try { localStorage.setItem(KEY, JSON.stringify(T)); } catch {} };
const drop = () => { try { localStorage.removeItem(KEY); } catch {} };
const qCount = id => GAMES[id]?.questions?.length ?? Infinity;
function saved() { try { return cleanGame(JSON.parse(localStorage.getItem(KEY) || "null"), Object.keys(GAMES)); } catch { return null; } }
const stopTicks = () => { clearInterval(dTick); clearInterval(aTick); dTick = aTick = null; };
const curQ = () => { const cat = T.board[P.cur.c]; return GAMES[cat.id].questions[cat.cells[P.cur.k].qi]; };
const $ = s => C.app.querySelector(s);
const pick = list => list[Math.floor(Math.random() * list.length)];

// ----- the host's voice: only the device running the game speaks (no echo across phones) -----
let voice = null;
function findVoice() {
  if (!("speechSynthesis" in window)) return null;
  const vs = speechSynthesis.getVoices();
  const l = isEn() ? "en" : "ar"; return vs.find(v => (l === "en" ? /^en[-_]US/i : /^ar[-_]SA/i).test(v.lang)) || vs.find(v => v.lang.slice(0, 2).toLowerCase() === l) || null;
}
if ("speechSynthesis" in window) { voice = findVoice(); speechSynthesis.addEventListener?.("voiceschanged", () => { voice = findVoice(); }); globalThis.addEventListener("oddo-lang", () => { voice = findVoice(); }); }
function speak(text) {
  if (!T?.voice || !voice || !authority() || !text) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(tr(text).replace(/[«»]/g, "")); u.voice = voice; u.lang = voice.lang; speechSynthesis.speak(u); } catch {}
}

// ----- small pieces of the screens -----
const teamTag = i => `<span class="team-tag" style="--team:${TEAM_COLORS[i]}">${C.esc(T.teams[i].name)}</span>`;
// A host line is [before, team index or -1, after]: plain text, never HTML from another device.
const L = (pre, team = -1, post = "") => [pre, team, post];
const lineHTML = l => `<p class="host" aria-live="polite"><span class="host-mark" aria-hidden="true">${C.ICONS.mic}</span><span>${C.esc(l[0])}${l[1] >= 0 ? teamTag(l[1]) : ""}${C.esc(l[2])}</span></p>`;
const myTeam = () => R ? R.team : ANY;
const actor = () => P.part === "board" ? T.turn : P.part === "steal" ? P.res.next : P.cur ? P.cur.team : -1;
const canAct = () => myTeam() === ANY || myTeam() === actor();

function hudTeams() {
  if (!T || !P || P.part === "lobby" || P.part === "final") { C.hud.innerHTML = ""; return; }
  const a = actor(), open = P.part === "result";
  drawLeaderboard(C.hud, T.teams.map((t, i) => ({ id: "t" + i, name: t.name, score: t.score, color: TEAM_COLORS[i], on: i === a, mine: !!R && R.team === i, tag: R && R.team === i ? "أنتم" : "", gain: open && P.cur.team === i ? P.res.pts : 0 })), open);
}

// ======================= setup =======================
export function teamsScreen(ctx, opts = {}) {
  C = ctx; stopTicks(); closeRoom(); T = null; P = null;
  pairsOpen = !!opts.pairs;
  if (pairsOpen) return pairsScreen(opts);
  C.applyTheme("teams");
  draft ||= { mode: "one", n: 2, names: [], ids: shuffle(teamIds()).slice(0, 4), per: PER_CATS[0], timer: true, voice: true };
  if (opts.join) draft.mode = "room";
  const resume = saved();
  C.setScreen("teams-setup"); C.toTop(); C.hud.innerHTML = "";
  const online = secureOK;
  const room = draft.mode === "room";
  C.app.innerHTML = `
  <section class="sheet tm-setup pop">
    <div class="home-head"><h1>لوحة الفرق</h1><p class="lead">فرق تتنافس، واللعبة هي المقدّم. كل فريق يختار سؤاله من اللوحة بدوره ويجاوب بإجابة وحدة. الأندر يكسب.</p>${C.jamScreen ? `<button class="link-btn" id="tm-jam" type="button">تبون ألعاب غير الندرة؟ افتحوا جَمعة</button>` : ""}</div>
    ${resume ? `<div class="tm-resume"><span>عندكم لعبة ما خلصت: ${resume.teams.map(t => `<b>${C.esc(t.name)} ${t.score}</b>`).join(" · ")}</span>
      <span class="tm-resume-acts"><button class="link-btn" id="tm-forget" type="button">احذفها</button><button class="btn" id="tm-resume" type="button">كمّلوها${C.ICONS.forward}</button></span></div>` : ""}
    <div class="tm-block">
      <h2 class="cat-title">وين تلعبون؟</h2>
      <div class="tm-count tm-mode" role="group" aria-label="طريقة اللعب">
        <button type="button" class="seg" data-mode="one" aria-pressed="${!room}"><b>شاشة وحدة</b><small>الكل حول جهاز واحد</small></button>
        <button type="button" class="seg" data-mode="room" aria-pressed="${room}" ${online ? "" : "disabled"}><b>كل فريق بجهازه</b><small>${online ? "برمز غرفة، والدور لفريق واحد كل مرة" : "يحتاج اتصال آمن (https)"}</small></button>
      </div>
      ${room ? `<form class="tm-join" id="tm-join" autocomplete="off">
        <label for="tm-code">ادخل غرفة صاحبك</label>
        <div class="row"><input type="text" id="tm-code" class="code-input" maxlength="${CODE_LEN + 2}" placeholder="${"ABC234".slice(0, CODE_LEN)}" value="${C.esc(opts.join || "")}" autocapitalize="characters" spellcheck="false" aria-label="رمز الغرفة">
        <button class="btn" type="submit">ادخل${C.ICONS.forward}</button></div>
        <span class="msg" id="tm-jmsg" aria-live="polite"></span>
        <p class="muted-line">أو جهّزوا غرفة جديدة تحت، ويطلع لكم رمزها على طول. الأعمال تختارونها داخل الغرفة والباقي يشوفون.</p>
      </form>` : ""}
    </div>
    <div class="tm-block">
      <h2 class="cat-title">الفرق</h2>
      <div class="tm-count" role="group" aria-label="عدد الفرق">${[2, 3, 4].map(n => `<button type="button" class="seg" data-n="${n}" aria-pressed="${draft.n === n}">${n} فرق</button>`).join("")}</div>
      <div class="tm-names">${Array.from({ length: draft.n }, (_, i) => `
        <label class="tm-name" style="--team:${TEAM_COLORS[i]}"><span class="sr">اسم الفريق ${i + 1}</span>
          <input type="text" maxlength="18" data-i="${i}" value="${C.esc(draft.names[i] || "")}" placeholder="${TEAM_NAMES[i]}"></label>`).join("")}</div>
    </div>
    <div class="tm-block">
      <h2 class="cat-title">كم سؤال لكل عمل؟</h2>
      <div class="tm-count tm-per" role="group" aria-label="أسئلة كل عمل">${PER_CATS.map(n => `<button type="button" class="seg" data-per="${n}" aria-pressed="${draft.per === n}">${n} أسئلة</button>`).join("")}</div>
    </div>
    ${room ? "" : worksHTML()}
    <div class="tm-block tm-opts">
      <label class="switch">${C.ICONS.clock}<span class="grow">مؤقت ${TIME} ثانية لكل سؤال</span><input type="checkbox" id="tm-timer" ${draft.timer ? "checked" : ""}><span class="track"></span></label>
      ${"speechSynthesis" in window ? `<label class="switch">${C.ICONS.mic}<span class="grow">المقدّم يقرأ الأسئلة بصوت${voice ? "" : " (إذا جهازك فيه صوت عربي)"}</span><input type="checkbox" id="tm-voice" ${draft.voice ? "checked" : ""}><span class="track"></span></label>` : ""}
    </div>
    ${noteHTML()}
    <div class="actions"><span class="msg" id="tm-msg" aria-live="polite"></span><button class="btn lg" id="tm-go" type="button">${room ? "افتحوا الغرفة" : "ابدأوا"}${C.ICONS.forward}</button></div>
  </section>`;
  const readNames = () => C.app.querySelectorAll(".tm-name input").forEach(inp => { draft.names[+inp.dataset.i] = inp.value; });
  const redraw = () => { readNames(); teamsScreen(C); };
  if (!room) wireWorks(() => {}, redraw);
  C.app.querySelectorAll(".tm-mode .seg").forEach(b => b.onclick = () => { draft.mode = b.dataset.mode; sfx("click"); redraw(); });
  C.app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { draft.n = +b.dataset.n; sfx("click"); redraw(); });
  const pers = C.app.querySelectorAll("[data-per]");
  pers.forEach(b => b.onclick = () => { // no redraw: the page stays where it is
    draft.per = +b.dataset.per; sfx("click");
    pers.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    if ($("#tm-per")) $("#tm-per").textContent = draft.per;
  });
  C.app.querySelectorAll(".tm-name input").forEach(inp => inp.oninput = readNames);
  $("#tm-timer").onchange = e => { draft.timer = e.target.checked; };
  if ($("#tm-voice")) $("#tm-voice").onchange = e => { draft.voice = e.target.checked; };
  if ($("#tm-join")) $("#tm-join").onsubmit = e => {
    e.preventDefault();
    const code = cleanCode($("#tm-code").value);
    if (!validCode(code)) { $("#tm-jmsg").textContent = `الرمز ${CODE_LEN} حروف وأرقام.`; return; }
    joinRoom(code);
  };
  if ($("#tm-jam")) $("#tm-jam").onclick = C.jamScreen;
  if (resume) {
    $("#tm-resume").onclick = async () => {
      T = resume;
      try { await loadBoard(); } catch { $("#tm-msg").textContent = "ما قدرنا نحمّل الأسئلة. تأكد من النت."; return; }
      if (T.mode === "room") return openRoom(T.code || newCode(), L("رجعنا! ادخلوا بنفس الرمز وكمّلوا.", -1), true);
      set({ part: "board", line: L("رجعنا! دور ", T.turn, "."), say: `رجعنا! دور ${T.teams[T.turn].name}` });
    };
    $("#tm-forget").onclick = () => { drop(); redraw(); };
  }
  $("#tm-go").onclick = async () => {
    readNames();
    if (!room && draft.ids.length < MIN_CATS) { $("#tm-msg").textContent = `اختاروا ${MIN_CATS} أعمال على الأقل.`; return; }
    $("#tm-go").disabled = true; $("#tm-msg").textContent = room ? "نفتح الغرفة…" : "نجهّز اللوحة…";
    try { await start(); } catch { $("#tm-go").disabled = false; $("#tm-msg").textContent = "ما قدرنا نحمّل الأسئلة. تأكد من النت وجرّب مرة ثانية."; }
  };
  if (opts.join && validCode(cleanCode(opts.join))) joinRoom(cleanCode(opts.join));
}

// Choosing the works: on the setup page (one screen), or in the room's lobby where everyone watches the host pick.
function worksHTML() {
  return `<div class="tm-block">
      <h2 class="cat-title">الأعمال <span class="tm-sel" id="tm-sel">${draft.ids.length} من ${MAX_CATS}</span></h2>
      <p class="muted-line">اختاروا من ${MIN_CATS} إلى ${MAX_CATS}. كل عمل فيه <span id="tm-per">${draft.per}</span> أسئلة على اللوحة.</p>
      <div class="tm-quick"><button class="link-btn sm" id="tm-rand" type="button">اختيار عشوائي</button></div>
      ${CATS.map(([cat, label]) => `<div class="tm-cat"><h3>${label}</h3><div class="tm-works">${Object.values(GAMES).filter(g => g.cat === cat).map(g => `
      <button type="button" class="tm-work" data-id="${g.id}" aria-pressed="${draft.ids.includes(g.id)}" style="--accent:${g.accent}">
        <img src="img/bg/${g.id}-th.jpg" alt="" decoding="async"><span>${C.esc(g.name)}</span></button>`).join("")}</div></div>`).join("")}
    </div>`;
}
function wireWorks(changed, redraw) {
  C.app.querySelectorAll(".tm-work").forEach(b => b.onclick = () => {
    const id = b.dataset.id, on = draft.ids.includes(id);
    if (!on && draft.ids.length >= MAX_CATS) { $("#tm-msg").textContent = `الحد ${MAX_CATS} أعمال. شيلوا واحد أول.`; return; }
    draft.ids = on ? draft.ids.filter(x => x !== id) : [...draft.ids, id];
    b.setAttribute("aria-pressed", String(!on)); $("#tm-sel").textContent = `${draft.ids.length} من ${MAX_CATS}`; sfx("click");
    changed();
    $("#tm-msg").textContent = !on && isPair(id) ? "كود نيمز: عضوين من كل فريق، كل واحد يكتب كلمته بالسر." : "";
  });
  $("#tm-rand").onclick = () => { draft.ids = shuffle(teamIds()).slice(0, 4); redraw(); };
}

// A work's questions, loaded and ready to match answers; asked for twice at once, it still loads once.
const banks = new Map();
function ready(id) {
  if (!banks.has(id)) banks.set(id, loadGame(id).then(() => prepGame(GAMES[id])).catch(e => { banks.delete(id); throw e; }));
  return banks.get(id);
}
const loadBoard = (board = T.board) => Promise.all(board.map(c => ready(c.id)));

async function makeBoard(ids, per) {
  await Promise.all(ids.map(ready));
  return newBoard(ids, id => {
    const Qs = GAMES[id].questions;
    const { order, reset } = isPair(id) ? orderUnseen(shuffle(Qs.map((_, i) => i)), i => Qs[i].q, loadSeen(id), per) : pickRound(Qs, per, { seen: loadSeen(id), min: MIN_ANSWERS });
    if (reset) clearSeen(id);
    return order.map(i => [i, Qs[i].a.length]);
  }, per);
}
// ======================= the same-word game in teams, from its own page (no board, one device) =======================
// The words come one after the other, each team in turn; the rest is the board game's same-word question.
let pdraft = null, pBack = null, pairsOpen = false;
function pairsScreen(opts) {
  pdraft ||= { n: 2, names: [], rounds: 3 };
  if (opts.back) pBack = opts.back;
  if ("timer" in opts) pdraft.timer = opts.timer;
  C.applyTheme("sync"); C.setScreen("teams-pairs"); C.toTop(); C.hud.innerHTML = "";
  C.app.innerHTML = `
  <section class="sheet narrow pop tm-setup">
    <div class="home-head"><h1>كود نيمز بالفرق</h1><p class="lead">كل فريق يختار عضوين. تطلع كلمة، وكل واحد منهم يكتب كلمة مرتبطة فيها بالسر، والثاني ما يشوف. نفس الكلمة = ${SYNC_PTS} نقطة.</p></div>
    <div class="tm-block">
      <h2 class="cat-title">الفرق</h2>
      <div class="tm-count" role="group" aria-label="عدد الفرق">${[2, 3, 4].map(n => `<button type="button" class="seg" data-n="${n}" aria-pressed="${pdraft.n === n}">${n} فرق</button>`).join("")}</div>
      <div class="tm-names">${Array.from({ length: pdraft.n }, (_, i) => `
        <label class="tm-name" style="--team:${TEAM_COLORS[i]}"><span class="sr">اسم الفريق ${i + 1}</span>
          <input type="text" maxlength="18" data-i="${i}" value="${C.esc(pdraft.names[i] || "")}" placeholder="${TEAM_NAMES[i]}"></label>`).join("")}</div>
    </div>
    <div class="tm-block">
      <h2 class="cat-title">كم كلمة لكل فريق؟</h2>
      <div class="tm-count tm-rounds" role="group" aria-label="كلمات كل فريق">${[3, 5, 7].map(n => `<button type="button" class="seg" data-r="${n}" aria-pressed="${pdraft.rounds === n}">${n} كلمات</button>`).join("")}</div>
    </div>
    <div class="tm-block tm-opts">
      <label class="switch">${C.ICONS.clock}<span class="grow">مؤقت ${TIME} ثانية لكل عضو</span><input type="checkbox" id="tm-timer" ${pdraft.timer !== false ? "checked" : ""}><span class="track"></span></label>
    </div>
    ${noteHTML()}
    <div class="actions"><span class="msg" id="tm-msg" aria-live="polite"></span><button class="btn lg" id="tm-go" type="button">ابدأوا${C.ICONS.forward}</button></div>
  </section>`;
  const readNames = () => C.app.querySelectorAll(".tm-name input").forEach(inp => { pdraft.names[+inp.dataset.i] = inp.value; });
  C.app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { readNames(); pdraft.n = +b.dataset.n; sfx("click"); pairsScreen({}); });
  C.app.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { readNames(); pdraft.rounds = +b.dataset.r; sfx("click"); pairsScreen({}); });
  C.app.querySelectorAll(".tm-name input").forEach(inp => inp.oninput = readNames);
  $("#tm-timer").onchange = e => { pdraft.timer = e.target.checked; };
  $("#tm-go").onclick = async () => {
    readNames();
    $("#tm-go").disabled = true;
    try { await ready("sync"); } catch { $("#tm-go").disabled = false; $("#tm-msg").textContent = "ما قدرنا نحمّل الكلمات. تأكد من النت وجرّب مرة ثانية."; return; }
    const Qs = GAMES.sync.questions, n = pdraft.n * pdraft.rounds;
    const { order, reset } = orderUnseen(shuffle(Qs.map((_, i) => i)), i => Qs[i].q, loadSeen("sync"), n);
    if (reset) clearSeen("sync");
    const teams = newTeams(pdraft.n, pdraft.names);
    T = { v: 1, mode: "one", quick: true, code: "", teams, turn: Math.floor(Math.random() * teams.length), timer: pdraft.timer !== false, voice: false,
      board: [{ id: "sync", cells: order.map(qi => ({ qi, n: 0, done: false, by: -1, pts: 0, text: "" })) }] };
    nextWord();
  };
}
const nextWord = () => newAsk(0, T.board[0].cells.findIndex(x => !x.done), false, -1, []);
const goBack = () => { leaveTeams(); (pBack || C.hubScreen)(); };

async function start() {
  const teams = newTeams(draft.n, draft.names), room = draft.mode === "room";
  const board = room ? [] : await makeBoard(draft.ids, draft.per); // a room opens first; its works are chosen in the lobby
  T = { v: 1, mode: draft.mode, code: "", teams, board, per: draft.per, turn: Math.floor(Math.random() * teams.length), timer: draft.timer, voice: draft.voice };
  if (room) return openRoom(newCode(), null, false);
  const t = T.teams[T.turn];
  set({ part: "board", line: L("يا هلا! القرعة اختارت ", T.turn, " يبدأون. اختاروا سؤال من اللوحة."), say: `أهلًا بالجمعة! القرعة اختارت ${t.name} يبدأون` });
}

// ======================= the game: actions, checked and played by the authority =======================
function set(next) {
  P = { seq: (P?.seq || 0) + 1, cur: null, res: null, snd: null, say: "", ...next };
  if (P.part === "ask" && P.cur.endsAt) localEnds = P.cur.endsAt;
  save(); speak(P.say); publish(); render();
}
// Every button calls act(). On one screen and on the host it plays at once; a guest sends it to the host.
function act(a) {
  if (authority()) apply(a, { host: true, team: myTeam(), id: myId(), name: R ? profile().name : "" });
  else R.conn.send("up", { t: "act", a });
}
function apply(a, who) {
  if (!a || typeof a !== "object" || !T || !P) return;
  const may = team => who.team === ANY || who.team === team;
  const n = T.teams.length;
  switch (a.type) {
    case "start": {
      if (!who.host || P.part !== "lobby") return;
      if (draft.ids.length < MIN_CATS || R.starting) return;
      const t = T.teams[T.turn], mine = R, ids = draft.ids.slice();
      R.starting = true;
      makeBoard(ids, T.per).then(board => {
        if (R !== mine || P.part !== "lobby") return;
        T.board = board; R.banks = bankIds();
        set({ part: "board", line: L("يلّا نبدأ! القرعة اختارت ", T.turn, " يبدأون. اختاروا سؤال."), say: `يلا نبدأ! القرعة اختارت ${t.name} يبدأون` });
      }, () => { if (R === mine && $("#tm-msg")) $("#tm-msg").textContent = "ما قدرنا نحمّل الأسئلة. تأكد من النت وجرّب مرة ثانية."; }).finally(() => { mine.starting = false; });
      return;
    }
    case "pick": {
      if (P.part !== "board" || !may(T.turn)) return;
      const cell = T.board[a.c]?.cells?.[a.k];
      if (!cell || cell.done) return;
      return newAsk(a.c, a.k, false, -1, []);
    }
    case "double": case "hint": case "lock": {
      if (P.part !== "ask" || P.cur.steal || !may(P.cur.team)) return;
      const t = T.teams[P.cur.team];
      if (!t.helpers[a.type] || (pairAsk() && (a.type === "hint" || P.cur.words.length))) return;
      const cur = { ...P.cur };
      if (a.type === "double") { cur.double = true; t.helpers.double = false; return set({ ...P, cur, line: L("", P.cur.team, " دبّلوا! يا كلها يا بلاش."), say: `${t.name} دبّلوا! يا كلها يا بلاش`, snd: "rare" }); }
      if (a.type === "hint") { const Q = curQ(); cur.hint = hintPicks(Q.a, Q.a.map(x => x[2]), { taken: cur.taken }); t.helpers.hint = false; return set({ ...P, cur, snd: "click" }); }
      const target = a.i;
      if (!Number.isInteger(target) || target < 0 || target >= n || target === P.cur.team) return;
      T.teams[target].locked = true; t.helpers.lock = false; cur.lockOn = target;
      return set({ ...P, cur, line: L(`${t.name} قفّلوا الإجابات الشائعة على `, target, " في سؤالهم الجاي."), say: `${t.name} قفّلوا الإجابات الشائعة على ${T.teams[target].name}`, snd: "wrong" });
    }
    case "answer": {
      if (P.part !== "ask" || !(may(P.cur.team) || (who.host && a.forced))) return;
      if (pairAsk()) return resolvePair(a.timeout === true); // skipped, or time is up: judged on what was written
      return resolve(typeof a.text === "string" ? a.text.trim().slice(0, 60) : "", a.timeout === true);
    }
    case "word": {
      if (P.part !== "ask" || !pairAsk() || !may(P.cur.team)) return;
      const multi = teamDevices(P.cur.team) > 1, text = typeof a.text === "string" ? a.text.trim().slice(0, 40) : "";
      if (multi && P.cur.by.includes(who.id)) return; // one word per member
      if (!text && !a.timeout) return;
      const cur = { ...P.cur, words: [...P.cur.words, { text, who: multi ? String(who.name || "") : "" }], by: [...P.cur.by, who.id] };
      P = { ...P, cur };
      if (cur.words.length >= 2 || (a.timeout && !multi)) return resolvePair(a.timeout === true);
      if (T.timer && !multi) cur.endsAt = Date.now() + TIME * 1000; // the device changes hands: the second member gets full time
      return set({ ...P, cur, line: L(multi ? "وصلت كلمة! ننتظر العضو الثاني من " : "وصلت الكلمة الأولى! دور العضو الثاني من ", cur.team, "."), say: multi ? "وصلت كلمة" : "وصلت الكلمة الأولى. دور العضو الثاني", snd: "click" });
    }
    case "steal": {
      if (P.part !== "steal" || !(may(P.res.next) || who.host)) return;
      return newAsk(P.cur.c, P.cur.k, true, P.cur.team, P.cur.taken);
    }
    case "next": {
      if (P.part !== "result" || !(may(P.cur.team) || who.host)) return;
      if (!cellsLeft(T.board)) return finish();
      if (T.quick) return nextWord();
      return set({ part: "board", line: L("دور ", T.turn, ". اختاروا سؤال."), say: `دور ${T.teams[T.turn].name}` });
    }
    case "end": if (who.host && P.part !== "lobby" && P.part !== "final") finish(); return;
  }
}

function newAsk(c, k, steal, first, taken) {
  const team = steal ? (first + 1) % T.teams.length : T.turn, t = T.teams[team];
  const Q = GAMES[T.board[c].id].questions[T.board[c].cells[k].qi];
  const cur = { c, k, team, steal, first, double: false, hint: null, lockOn: -1, taken: taken.slice(), locked: !steal && t.locked && !isPair(T.board[c].id), words: [], by: [],
    x: 0, wrong: [], endsAt: T.timer ? Date.now() + (steal ? STEAL_TIME : TIME) * 1000 : 0 };
  set({ part: "ask", cur,
    line: T.quick ? L("دور ", team, ". اختاروا عضوين.") : steal ? L("فرصة سرقة لـ ", team, "! نص النقاط.") : L("", team, `، سؤالكم من ${GAMES[T.board[c].id].name}:`),
    say: isPair(T.board[c].id) ? `${t.name}، الكلمة: ${Q.word}. عضوين منكم، كل واحد يكتب كلمة بالسر` : (steal ? `فرصة سرقة لـ ${t.name}! ` : `${t.name}، `) + Q.q });
}

// Both words are in (or time is up): the same word scores, anything else is 0, and the turn moves on.
function resolvePair(timedOut) {
  const cur = { ...P.cur }, Q = curQ(), cat = T.board[cur.c], cell = cat.cells[cur.k], t = T.teams[cur.team];
  const words = [0, 1].map(i => cur.words[i] || { text: "", who: "" });
  const { all } = syncScore(Q, words.map(w => w.text)), pts = all ? SYNC_PTS * (cur.double ? 2 : 1) : 0;
  const missing = words.some(w => !w.text);
  cell.done = true; cell.by = all ? cur.team : -1; cell.pts = pts; cell.text = all ? words[0].text : "";
  t.score += pts;
  T.turn = (T.turn + 1) % T.teams.length;
  markSeen(cat.id, Q.q);
  const say = all ? pick(["نفس الكلمة! عقل واحد.", "تخاطر رسمي! نفس الكلمة."]) : missing ? (timedOut ? "خلص الوقت!" : "تخطّيتوا.") : pick(["لا! كل واحد في وادي.", "مو نفس الكلمة."]);
  const res = { text: cell.text, idx: -1, why: all ? "ok" : "miss", pts, timedOut, next: -1, words };
  set({ part: "result", cur, res, line: L(say), say: all ? `${say} ${pts} نقطة لـ ${t.name}` : say, snd: all ? "rare" : "wrong" });
}

function resolve(text, timedOut) {
  const cur = { ...P.cur, taken: P.cur.taken.slice() }, Q = curQ(), cat = T.board[cur.c], cell = cat.cells[cur.k];
  const t = T.teams[cur.team], rates = Q.a.map(a => a[2]);
  const idx = text ? findAnswer(Q, text) : -1, ent = idx >= 0 ? Q.a[idx].ent : -1;
  const taken = idx >= 0 && cur.taken.includes(ent);
  let r = scoreAnswer(idx, rates, { double: cur.double, locked: cur.locked, steal: cur.steal, taken });
  // A wrong, taken or locked answer is an X: the team goes again until its tries run out (one on a steal).
  if (r.why !== "ok" && text && !timedOut) {
    cur.x++; cur.wrong = [...cur.wrong, { text, why: r.why }];
    if (r.why === "locked") cur.taken = [...cur.taken, ent]; // they said it: it is theirs, even at 0
    if (cur.x < maxTries(cur)) {
      const why = r.why === "taken" ? "قالها الفريق اللي قبلكم" : r.why === "locked" ? "مقفولة عليكم" : "مو من الإجابات";
      const left = maxTries(cur) - cur.x;
      return set({ ...P, cur, line: L(`«${text}» ${why}! باقي لـ `, cur.team, ` ${left === 1 ? "محاولة وحدة" : "محاولتين"}.`), say: `${why}. باقي ${left === 1 ? "محاولة وحدة" : "محاولتين"}`, snd: "wrong" });
    }
  }
  if (!cur.steal) t.locked = false; // a lock lasts one question
  countAnswer(cat.id, Q.q, idx >= 0 ? Q.a[idx][1] : "");
  logAnswer({ who: t.name, game: "teams", theme: cat.id, q: Q.q, a: text, ok: r.why === "ok", pts: r.pts });
  markSeen(cat.id, Q.q);
  if (idx >= 0 && !taken) cur.taken.push(ent); // nobody after them can use it on this question
  const canSteal = r.why !== "ok" && !cur.steal && T.teams.length > 1;
  const next = canSteal ? (cur.team + 1) % T.teams.length : -1;
  if (!canSteal) {
    cell.done = true; cell.by = r.pts > 0 ? cur.team : -1; cell.pts = r.pts; cell.text = text;
    t.score += r.pts;
    T.turn = ((cur.steal ? cur.first : T.turn) + 1) % T.teams.length;
  }
  const pts0 = idx >= 0 ? pointsOf(rates[idx], rates) : 0;
  let say, snd;
  if (r.why === "ok") {
    const rare = pts0 >= 82;
    say = rare ? pick(["يا سلام! إجابة نادرة.", "ما توقعناها! نادرة فعلًا.", "هذي ما يقولها إلا العارفين."]) : pts0 < 40 ? pick(["صحيحة… بس نص الناس كانت بتقولها.", "صح، بس شائعة."]) : pick(["صحيحة!", "إجابة حلوة."]);
    snd = rare ? "rare" : "correct";
  } else if (r.why === "locked") { say = "صحيحة، بس مقفولة! من أشهر الإجابات، فتعطي صفر."; snd = "wrong"; }
  else if (r.why === "taken") { say = "هذي قالها الفريق اللي قبلكم! ما تنحسب."; snd = "wrong"; }
  else { say = timedOut && !text ? "خلص الوقت!" : text ? "لا، هذي مو من الإجابات." : "تخطّيتوا."; snd = "wrong"; }
  const res = { text, idx, why: r.why, pts: r.pts, timedOut, next };
  if (canSteal) return set({ part: "steal", cur, res, line: L(`${say} فرصة سرقة لـ `, next, "!"), say: `${say} فرصة سرقة لـ ${T.teams[next].name}`, snd });
  set({ part: "result", cur, res, line: L(say), say: r.why === "ok" ? `${say} ${r.pts} نقطة لـ ${t.name}` : say, snd });
}

const MAX_TRIES = 3;
const maxTries = cur => cur.steal ? 1 : MAX_TRIES;
const strikesHTML = cur => `<span class="strikes" role="img" aria-label="المحاولات: ${maxTries(cur) - cur.x} من ${maxTries(cur)} باقية">${Array.from({ length: maxTries(cur) }, (_, i) => `<i class="${i < cur.x ? "x" : ""}">${i < cur.x ? C.ICONS.x : ""}</i>`).join("")}</span>`;

function finish() {
  const st = standings(T.teams), top = st.filter(s => s.place === 1);
  const b = brag(st);
  const say = top.length > 1 ? `تعادل على المركز الأول بين ${top.map(s => T.teams[s.i].name).join(" و")}!` : `الفايز: ${T.teams[top[0].i].name}! ${b.verdict}. ${b.taunt}`;
  set({ part: "final", line: L(top.length > 1 ? say : `الفايز: `, top.length > 1 ? -1 : top[0].i, top.length > 1 ? "" : `! ${b.verdict}.`), say, snd: "win" });
  if (authority()) drop();
}

// ----- the end: the winner gets to gloat, the last team gets roasted -----
// Every device picks the same lines: they come from the scores, not from chance.
const TAUNTS = [
  "{L}: «What a save!»… قالوها لأنفسهم بعد كل إجابة غلط.",
  "{L} جاوبوا اللي يجاوبه الكل. نسخ ولصق من أول سؤال لآخر سؤال.",
  "نصيحة لـ{L}: المرة الجاية خلّوا الجوال يجاوب عنكم.",
  "{L} طلبوا إعادة. الطلب مرفوض.",
  "{L}، كان ودنا نقول «حظ أوفر»… بس ما كان حظ.",
  "{L} طلعوا بـ{s} نقطة. حتى الحكم زعلان عليهم.",
  "{W} يقولون لـ{L}: تعالوا بعد ما تذاكرون.",
  "{L}: الإجابات النادرة كانت قدامكم، وما شفتوها.",
  "رسالة من {W} إلى {L}: «Calculated.»",
  "{L} لعبوا على الآمن طول اللعبة… والآمن ما يكسب هنا.",
];
const CHATS = ["What a save!", "Calculated.", "Nice shot!", "Wow!", "Close one!", "Thanks!", "OMG!", "No problem.", "Great pass!", "$#@%!"];
function brag(st) {
  const top = st.filter(s => s.place === 1);
  if (top.length > 1) return { tie: true, verdict: "تعادل", taunt: "حتى الفوز ما قدرتوا تحسمونه. جولة ثانية؟", chats: [] };
  const w = T.teams[st[0].i], l = T.teams[st[st.length - 1].i], gap = w.score - l.score;
  const verdict = gap >= 300 ? "مسح فيهم الأرض" : gap >= 120 ? "فوز مستحق" : gap >= 40 ? "فوز نظيف" : "فوز على الحافة";
  const h = w.score * 7 + l.score * 13;
  const taunt = TAUNTS[h % TAUNTS.length].replaceAll("{L}", l.name).replaceAll("{W}", w.name).replaceAll("{s}", l.score);
  const chats = [0, 1, 2, 3].map(k => CHATS[(h + k * 3) % CHATS.length]);
  return { tie: false, verdict, taunt, chats, gap, w: st[0].i, l: st[st.length - 1].i };
}

// ======================= drawing: every device draws the same state =======================
function render() {
  if (!P || !T) return;
  keepName(...T.teams.map(t => t.name)); C.setScreen("teams-" + P.part);
  if (P.snd && P.seq !== lastSnd) { lastSnd = P.seq; sfx(P.snd); }
  const key = `${P.part}:${P.cur ? `${P.cur.c}.${P.cur.k}.${P.cur.steal}` : ""}`;
  const same = key === shown; shown = key;
  clearInterval(dTick); dTick = null;
  if (!same) C.toTop();
  const pair = pairAsk();
  ({ lobby: drawLobby, board: drawBoard, ask: pair ? drawPairAsk : drawAsk, steal: drawResult, result: pair ? drawPairResult : drawResult, final: drawFinal })[P.part]?.(same);
  hudTeams();
}

const waitLine = team => `<p class="tm-wait">${C.ICONS.clock}<span>ننتظر ${teamTag(team)}…</span></p>`;

let lobbyHTML = "";
function drawLobby(same) {
  C.applyTheme("teams");
  const devs = R.devices(), host = R.host;
  const has = i => devs.some(d => d.team === i);
  const missing = T.teams.map((_, i) => i).filter(i => !has(i));
  const link = `${location.origin}${location.pathname}#tj=${R.code}`;
  const ids = host ? draft.ids : P.ids, few = ids.length < MIN_CATS;
  const wait = () => few ? `اختاروا ${MIN_CATS} أعمال على الأقل.` : missing.length ? `ننتظر: ${missing.map(i => C.esc(T.teams[i].name)).join("، ")}` : "";
  const html = `
  <section class="sheet narrow tm-lobby">
    ${lineHTML(P.line || L(host ? "الغرفة جاهزة! أرسلوا الرمز للكل، واختاروا الأعمال وهم يشوفون." : "دخلتوا! اختاروا فريقكم."))}
    <div class="code-wrap"><div class="code" aria-label="رمز الغرفة" dir="ltr">${C.esc(R.code)}</div><button class="icon-btn copy" id="tm-copy" type="button" aria-label="انسخ رابط الدخول" title="انسخ رابط الدخول">${C.ICONS.copy}</button></div>
    <p class="muted-line tm-center">من «الندرة» ← «لوحة الفرق» ← «كل فريق بجهازه» ← اكتبوا الرمز. أو افتحوا الرابط المنسوخ.</p>
    <h2 class="cat-title">الفرق</h2>
    <ul class="tm-teams">${T.teams.map((t, i) => `
      <li style="--team:${TEAM_COLORS[i]}"><span class="nm">${C.esc(t.name)}</span>
        <span class="devs">${devs.filter(d => d.team === i).map(d => `<span class="dev">${C.esc(d.name)}</span>`).join("") || `<span class="none">ما دخل أحد</span>`}</span>
        ${R.team === i ? `<span class="tag-me">جهازكم</span>` : `<button type="button" class="btn ghost sm" data-team="${i}">نحن ${C.esc(t.name)}</button>`}</li>`).join("")}</ul>
    <p class="muted-line tm-me">${R.team >= 0 ? `هالجهاز يلعب لـ ${teamTag(R.team)}. <button class="link-btn sm" id="tm-screen" type="button">${host ? "خلّه شاشة عرض بس" : "أتفرّج بس"}</button>` : host ? "هالجهاز شاشة عرض الحين (تلفزيون مثلًا). لو بتلعبون منه، اختاروا فريقه." : "اختاروا فريقكم من فوق، أو تفرّجوا بس."}</p>
    ${host ? worksHTML() : `<h2 class="cat-title">الأعمال</h2>
    ${ids.length ? `<div class="tm-works tm-picked">${ids.map(id => `<div class="tm-work" style="--accent:${GAMES[id].accent}"><img src="img/bg/${id}-th.jpg" alt="" decoding="async"><span>${C.esc(GAMES[id].name)}</span></div>`).join("")}</div>` : ""}
    <p class="muted-line">صاحب الغرفة يختار الحين، وأي تغيير يطلع لكم هنا. كل عمل فيه ${T.per} أسئلة.</p>`}
    ${host ? `<p class="msg" id="tm-msg" aria-live="polite"></p>` : ""}
    <div class="actions"><span class="muted-line" aria-live="polite">${host ? wait() : (R.team >= 0 ? "ننتظر صاحب الغرفة يبدأ…" : "")}</span>
      ${host ? `<button class="btn lg" id="tm-start" type="button" ${missing.length || few ? "disabled" : ""}>ابدأوا${C.ICONS.forward}</button>` : ""}</div>
  </section>`;
  if (same && html === lobbyHTML) return; // the host repeats its state every few seconds: nothing new, nothing redrawn
  const focus = document.activeElement?.dataset?.id;
  lobbyHTML = C.app.innerHTML = html;
  if (!same) $(".tm-lobby").classList.add("pop");
  splitFlap($(".code"), R.code, { animate: !R.flapped }); R.flapped = true;
  $("#tm-copy").onclick = async () => { try { await navigator.clipboard.writeText(link); $("#tm-copy").classList.add("done"); } catch {} };
  C.app.querySelectorAll("[data-team]").forEach(b => b.onclick = () => chooseTeam(+b.dataset.team));
  if ($("#tm-screen")) $("#tm-screen").onclick = () => chooseTeam(-1);
  if ($("#tm-start")) $("#tm-start").onclick = () => act({ type: "start" });
  if (!host) return;
  const changed = () => { P = { ...P, ids: draft.ids, seq: P.seq + 1 }; publish(); render(); };
  wireWorks(changed, changed);
  if (focus) C.app.querySelector(`.tm-work[data-id="${focus}"]`)?.focus({ preventScroll: true });
}

function drawBoard() {
  C.applyTheme("teams");
  const mine = canAct(), t = T.teams[T.turn];
  C.app.innerHTML = `
  <section class="sheet tm-board-wrap pop">
    ${lineHTML(P.line || L("دور ", T.turn, ". اختاروا سؤال."))}
    ${t.locked ? `<p class="tm-warn">${C.ICONS.lock}<span>${C.esc(t.name)}: الإجابات الشائعة مقفولة عليكم في سؤالكم هذا.</span></p>` : ""}
    ${!mine ? waitLine(T.turn) : ""}
    <div class="tm-board" style="--cols:${T.board.length}" data-per="${T.per}">
      ${T.board.map((c, ci) => `
      <div class="tm-col" style="--accent:${GAMES[c.id].accent}">
        <div class="tm-head"><img src="img/bg/${c.id}-th.jpg" alt="" decoding="async"><span>${C.esc(GAMES[c.id].name)}</span></div>
        ${c.cells.map((x, k) => x.done
          ? `<div class="tm-cell done" style="--team:${x.by >= 0 ? TEAM_COLORS[x.by] : "transparent"}"><span>${x.by >= 0 ? `${C.esc(T.teams[x.by].name)}<b>+${x.pts}</b>` : "ما أحد جابها"}</span></div>`
          : `<button type="button" class="tm-cell" data-c="${ci}" data-k="${k}" ${mine ? "" : "disabled"} aria-label="${C.esc(GAMES[c.id].name)}: ${isPair(c.id) ? `كلمة بـ${SYNC_PTS} نقطة` : `سؤال فيه ${x.n} إجابة`}">${isPair(c.id) ? `<b>${SYNC_PTS}</b><span>نقطة</span>` : `<b>${x.n}</b><span>إجابة</span>`}</button>`).join("")}
      </div>`).join("")}
    </div>
    <div class="actions">${authority() ? `<button class="link-btn" id="tm-end" type="button">إنهاء اللعبة</button>` : "<span></span>"}<span class="muted-line">الرقم = كم إجابة صحيحة في السؤال. أكثر = فرصة أكبر للنادرة.</span></div>
  </section>`;
  C.app.querySelectorAll("button.tm-cell").forEach(b => b.onclick = () => { sfx("click"); act({ type: "pick", c: +b.dataset.c, k: +b.dataset.k }); });
  if ($("#tm-end")) $("#tm-end").onclick = () => { if (confirm("تنهون اللعبة الحين؟ النتيجة تُحسب على اللي لعبتوه.")) act({ type: "end" }); };
}

// The hint: two answers with half their letters, and what each is worth.
function hintHTML(Q, cur) {
  const rates = Q.a.map(a => a[2]);
  return `<div class="tm-clue">${C.ICONS.bulb}<ul>${cur.hint.map(i => {
    const words = maskAnswer(Q.a[i][0]), n = words.flat().length;
    return `<li><span class="clue-word" role="img" aria-label="${n} حروف: ${C.esc(words.map(w => w.map(x => x || "فراغ").join(" ")).join("، "))}">${words.map(w => `<span class="cw">${w.map(x => `<i${x ? "" : ' class="gap"'}>${x ? C.esc(x) : ""}</i>`).join("")}</span>`).join("")}</span><b>+${pointsOf(rates[i], rates) * (cur.double ? 2 : 1)}</b></li>`;
  }).join("")}</ul></div>`;
}
const timerHTML = () => T.timer ? `<div class="timer" id="tbar"><div class="track"><div class="fill"></div></div><span class="sec">${C.ICONS.clock}<b id="tsec"></b></span></div>` : "";
function runTimer(total, onEnd) {
  if (!T.timer) return;
  const bar = $("#tbar"), fill = bar.querySelector(".fill"), sec = $("#tsec");
  const show = () => {
    const left = Math.max(0, localEnds - Date.now());
    fill.style.width = (left / total * 100) + "%"; sec.textContent = Math.ceil(left / 1000); bar.classList.toggle("low", left <= 8000);
    if (left <= 0) onEnd();
  };
  show(); dTick = setInterval(show, 250);
}

// The same-word question. On a shared device the word is typed as dots, so the second member can't read it.
function drawPairAsk(same) {
  const cur = P.cur, cat = T.board[cur.c], Q = curQ(), t = T.teams[cur.team], multi = teamDevices(cur.team) > 1, got = cur.by.length;
  const wrote = multi && cur.by.includes(myId()), mine = canAct() && !wrote;
  C.applyTheme(cat.id);
  const fresh = !same || drawPairAsk.got !== got && !multi; drawPairAsk.got = got;
  if (fresh) sentTimeout = false;
  const typed = fresh ? "" : $("#ans")?.value ?? "", hadFocus = document.activeElement?.id === "ans";
  const who = multi ? "كلمتك" : got ? "كلمة العضو الثاني" : "كلمة العضو الأول";
  const how = multi ? "عضوين من الفريق، كل واحد يكتب كلمة من جهازه. لا تتفقون!" : got ? "العضو الأول خلّص. عطوا الجهاز للثاني بدون ما يعرف الكلمة." : "اختاروا عضوين. الأول يكتب كلمته بالسر، وبعدها يعطي الجهاز للثاني.";
  const help = (id, label, icon) => mine && !got && t.helpers[id] ? `<button type="button" class="tm-help" id="h-${id}">${icon}<span>${label}</span></button>` : "";
  const double = help("double", "دبّل نقاطك", `<b class="x2" dir="ltr">×2</b>`);
  C.app.innerHTML = `
  <section class="sheet narrow ${same ? "" : "pop"}">
    ${lineHTML(P.line)}
    <div class="pair-card"><p class="sync-word">${C.esc(Q.word)}</p>
    <p class="hint">${how} نفس الكلمة = <b>${SYNC_PTS * (cur.double ? 2 : 1)}</b> نقطة، غيرها صفر.</p></div>
    ${cur.double ? `<p class="tm-hint"><b class="x2" dir="ltr">×2</b><span>${C.esc(t.name)} دبّلوا نقاط هالكلمة.</span></p>` : ""}
    ${double ? `<div class="tm-helpers" role="group" aria-label="وسائل المساعدة">${double}</div>` : ""}
    <p class="pair-steps" role="img" aria-label="وصلت ${got} من كلمتين">${[0, 1].map(i => `<i class="${i < got ? "in" : ""}">${i < got ? C.ICONS.check : i + 1}</i>`).join("")}</p>
    ${timerHTML()}
    ${mine ? `<form id="f" class="answer-form" autocomplete="off">
      <input type="text" id="ans" class="${multi ? "" : "veil"}" aria-label="${who}" placeholder="${who}" maxlength="40" autocorrect="off" spellcheck="false" enterkeyhint="send">
      <button class="btn" type="submit" aria-label="أرسل"><span>أرسل</span>${C.ICONS.send}</button>
    </form>
    <div class="ask-foot">${multi ? "<span></span>" : `<button class="link-btn" id="pair-show" type="button" aria-pressed="false">أظهر اللي أكتبه</button>`}<button class="link-btn" id="skip" type="button">تخطي الكلمة</button></div>
    <div class="msg" id="msg" aria-live="polite"></div>`
    : wrote && canAct() ? `<p class="tm-wait">${C.ICONS.check}<span>وصلت كلمتك. ننتظر زميلك…</span></p>` : waitLine(cur.team)}
  </section>`;
  runTimer(TIME * 1000, () => { if (mine && !sentTimeout) { sentTimeout = true; act({ type: "word", text: toArabic($("#ans")?.value || ""), timeout: true }); } });
  if (!mine) return;
  const input = $("#ans"), msg = $("#msg");
  input.value = typed;
  if (fresh || hadFocus) input.focus();
  $("#f").onsubmit = e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { msg.textContent = "اكتب كلمة أولًا."; return; }
    if (v.split(/\s+/).length > 2) { msg.textContent = "كلمة وحدة بس."; return; }
    input.value = ""; act({ type: "word", text: toArabic(v) });
  };
  input.oninput = () => { msg.textContent = ""; };
  if ($("#pair-show")) $("#pair-show").onclick = e => { const veiled = input.classList.toggle("veil"); e.target.setAttribute("aria-pressed", String(!veiled)); e.target.textContent = veiled ? "أظهر اللي أكتبه" : "أخفِ اللي أكتبه"; input.focus(); };
  $("#skip").onclick = () => act({ type: "answer", text: "" });
  if ($("#h-double")) $("#h-double").onclick = () => act({ type: "double" });
}

function drawPairResult() {
  const cur = P.cur, res = P.res, Q = curQ(), t = T.teams[cur.team], hit = res.why === "ok";
  C.applyTheme(T.board[cur.c].id);
  C.app.innerHTML = `
  <section class="sheet narrow pop">
    ${lineHTML(P.line)}
    <p class="sync-word sm">${C.esc(Q.word)}</p>
    <div class="sync-verdict ${hit ? "hit" : "miss"}"><b>+${res.pts}</b><span>${C.esc(t.name)}${cur.double ? " · مدبّلة" : ""}: ${hit ? "نفس الكلمة!" : "ما تطابقت الكلمتين."}</span></div>
    <ul class="sync-groups">${res.words.map((w, i) => `<li class="${hit ? "lead" : ""}"><span class="w">${w.text ? C.esc(w.text) : `<span class="muted">ما كتب شي</span>`}</span><span class="who"><span class="tag">${C.esc(w.who || (i ? "العضو الثاني" : "العضو الأول"))}</span></span></li>`).join("")}</ul>
    <div class="actions"><span></span>${canAct() || authority() ? `<button class="btn lg" id="tm-next" type="button">${!cellsLeft(T.board) ? "النتيجة النهائية" : T.quick ? `الكلمة الجاية: ${C.esc(T.teams[T.turn].name)}` : "رجوع للوحة"}${C.ICONS.forward}</button>` : waitLine(cur.team)}</div>
  </section>`;
  if ($("#tm-next")) { $("#tm-next").focus({ preventScroll: true }); $("#tm-next").onclick = () => act({ type: "next" }); }
}

function drawAsk(same) {
  const cur = P.cur, cat = T.board[cur.c], Q = curQ(), t = T.teams[cur.team], own = !cur.steal, mine = canAct();
  C.applyTheme(cat.id);
  const typed = same ? $("#ans")?.value ?? "" : "", hadFocus = same && document.activeElement?.id === "ans";
  if (!same) sentTimeout = false;
  const helper = (id, label, icon) => own && t.helpers[id] ? `<button type="button" class="tm-help" id="h-${id}">${icon}<span>${label}</span></button>` : "";
  const hasHelpers = own && mine && (t.helpers.double || t.helpers.lock || t.helpers.hint);
  C.app.innerHTML = `
  <section class="sheet narrow ${same ? "" : "pop"}">
    ${lineHTML(P.line)}
    <p class="qtext">${Q.q}</p>
    <p class="hint">فيه <b>${Q.a.length}</b> إجابة صحيحة. ${cur.taken.length ? `<b>${cur.taken.length}</b> منها مأخوذة وما تنحسب. ` : ""}اتفقوا على وحدة، والأندر أحسن.</p>
    ${cur.locked ? `<p class="tm-warn">${C.ICONS.lock}<span>أشهر ${LOCKED_TOP} إجابات مقفولة على ${C.esc(t.name)} في هالسؤال: تعطي صفر.</span></p>` : ""}
    ${cur.double ? `<p class="tm-hint"><b class="x2" dir="ltr">×2</b><span>${C.esc(t.name)} دبّلوا نقاط هالسؤال.</span></p>` : ""}
    ${cur.hint?.length ? hintHTML(Q, cur) : ""}
    ${cur.lockOn >= 0 ? `<p class="tm-hint">${C.ICONS.lock}<span>قفّلتوا الشائعة على ${teamTag(cur.lockOn)} في سؤالهم الجاي.</span></p>` : ""}
    ${hasHelpers ? `<div class="tm-helpers" role="group" aria-label="وسائل المساعدة">
      ${helper("double", "دبّل نقاطك", `<b class="x2" dir="ltr">×2</b>`)}
      ${helper("hint", "تلميح", C.ICONS.bulb)}
      ${helper("lock", "قفّل الشائعة على فريق", C.ICONS.lock)}
    </div><div class="tm-targets" id="tm-targets" hidden></div>` : ""}
    ${timerHTML()}
    ${mine ? `<form id="f" class="answer-form" autocomplete="off">
      <input type="text" id="ans" aria-label="إجابة الفريق" placeholder="إجابة ${C.esc(t.name)}" enterkeyhint="send">
      <button class="btn" type="submit" aria-label="أرسل"><span>أرسل</span>${C.ICONS.send}</button>
    </form>
    <div class="ask-foot">${strikesHTML(cur)}<button class="link-btn" id="skip" type="button">${cur.steal ? "ما نعرف" : "ما نعرف، تخطَّ"}</button></div>
    <div class="msg" id="msg" aria-live="polite"></div>`
    : `<div class="ask-foot">${strikesHTML(cur)}<span></span></div>${waitLine(cur.team)}`}
    ${cur.wrong.length ? `<p class="tm-tried">جرّبوا: ${cur.wrong.map(w => `<s>${C.esc(w.text)}</s>`).join(" · ")}</p>` : ""}
  </section>`;
  runTimer((cur.steal ? STEAL_TIME : TIME) * 1000, () => { if (mine && !sentTimeout) { sentTimeout = true; act({ type: "answer", text: $("#ans")?.value || "", timeout: true }); } });
  if (!mine) return;
  const input = $("#ans"), msg = $("#msg");
  input.value = same && cur.x === (drawAsk.lastX ?? cur.x) ? typed : ""; drawAsk.lastX = cur.x;
  if (!same || hadFocus) input.focus();
  $("#f").onsubmit = e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { msg.textContent = "اكتبوا إجابة أولًا."; return; }
    if (findAnswer(Q, v) === -1 && severalNames(Q, v)) { msg.textContent = "إجابة وحدة بس. اللي فيها أكثر من اسم ما تنحسب."; return; }
    if (cur.wrong.some(w => w.text.replace(/\s+/g, " ") === v.replace(/\s+/g, " "))) { msg.textContent = "جرّبتوها قبل. اكتبوا غيرها."; return; }
    act({ type: "answer", text: v });
  };
  input.oninput = () => { msg.textContent = ""; };
  $("#skip").onclick = () => act({ type: "answer", text: "" });
  if ($("#h-double")) $("#h-double").onclick = () => act({ type: "double" });
  if ($("#h-hint")) $("#h-hint").onclick = () => act({ type: "hint" });
  if ($("#h-lock")) $("#h-lock").onclick = () => {
    const box = $("#tm-targets"); box.hidden = !box.hidden;
    box.innerHTML = `<span>قفّل على:</span>${T.teams.map((x, i) => i === cur.team ? "" : `<button type="button" class="team-tag as-btn" data-i="${i}" style="--team:${TEAM_COLORS[i]}">${C.esc(x.name)}</button>`).join("")}`;
    box.querySelectorAll("button").forEach(b => b.onclick = () => act({ type: "lock", i: +b.dataset.i }));
  };
}

function drawResult() {
  const cur = P.cur, res = P.res, cat = T.board[cur.c], Q = curQ(), t = T.teams[cur.team];
  C.applyTheme(cat.id);
  const rates = Q.a.map(a => a[2]), idx = res.idx, ans = idx >= 0 ? Q.a[idx] : null, pct = idx >= 0 ? rates[idx] : 0, tier = ans && C.tierOf(pct, rates);
  const flat = res.why === "locked" || res.why === "taken";
  const banner = ans
    ? `<div class="result-banner ok" data-tier="${flat ? "common" : tier.id}"><span class="rb-icon">${flat ? C.ICONS.lock : C.ICONS.check}</span>
        <div class="rb-main"><span class="who-name">${C.esc(t.name)}${cur.steal ? " (سرقة)" : ""}${cur.double ? " · مدبّلة" : ""}</span><span class="ans">${C.esc(ans[0])}</span>
        <span class="sub">${res.why === "taken" ? `<span>مأخوذة: قالها فريق قبلكم</span>` : res.why === "locked" ? `<span>مقفولة: من أشهر ${LOCKED_TOP} إجابات</span>` : `${C.tierChip(tier, "إجابة " + tier.name)}<span>اختارها ${pct}٪</span>`}</span></div><div class="pts">+${res.pts}</div></div>`
    : `<div class="result-banner no"><span class="rb-icon">${C.ICONS.x}</span><div class="rb-main"><span class="who-name">${C.esc(t.name)}</span><span class="ans">${res.text ? `«${C.esc(res.text)}» مو من الإجابات` : res.timedOut ? "انتهى الوقت" : "تخطّوا السؤال"}</span></div><div class="pts">+0</div></div>`;
  if (P.part === "steal") {
    const mine = canAct() || authority() && R?.team === -1;
    C.app.innerHTML = `
    <section class="sheet narrow pop">
      ${lineHTML(P.line)}
      <p class="q-mini">${Q.q}</p>
      <div class="answers-now">${banner}</div>
      ${ans ? `<p class="muted-line">«${C.esc(ans[0])}» صارت مأخوذة: لو قالها ${C.esc(T.teams[res.next].name)} ما تنحسب.</p>` : ""}
      <div class="actions"><span></span>${mine ? `<button class="btn lg" id="tm-steal" type="button">${C.esc(T.teams[res.next].name)}: حاولوا تسرقونها${C.ICONS.forward}</button>` : waitLine(res.next)}</div>
    </section>`;
    if ($("#tm-steal")) { $("#tm-steal").onclick = () => act({ type: "steal" }); $("#tm-steal").focus({ preventScroll: true }); }
    return;
  }
  const sorted = Q.a.map((a, i) => ({ a, i, pct: rates[i] })).sort((x, y) => y.pct - x.pct), maxPct = sorted[0].pct;
  const lockedSet = cur.locked ? new Set(commonIdx(rates)) : new Set();
  const takenEnts = new Set(cur.taken), myEnt = ans && res.why === "ok" ? ans.ent : -1;
  const mine = canAct() || authority();
  C.app.innerHTML = `
  <section class="sheet narrow pop">
    ${lineHTML(P.line)}
    <p class="q-mini">${Q.q}</p>
    <div class="answers-now">${banner}</div>
    <div>
      <div class="board-head"><h3>كل الإجابات الصحيحة</h3><span>النسبة · النقاط</span></div>
      <ul class="board">
        ${sorted.map(({ a, i, pct }, n) => `
          <li class="${i === idx ? "picked" : ""}${lockedSet.has(i) ? " locked" : ""}" data-tier="${C.tierOf(pct, rates).id}" style="--i:${Math.min(n, 20)}">
            <span class="dot"></span>
            <span class="name">${C.esc(a[0])}<small>${C.esc(a[1])}</small>${i === idx ? `<span class="tag">${C.esc(t.name)}</span>` : ""}${lockedSet.has(i) ? `<span class="tag">مقفولة</span>` : ""}${takenEnts.has(a.ent) && a.ent !== myEnt && i !== idx ? `<span class="tag">مأخوذة</span>` : ""}</span>
            <span class="pct" dir="ltr">${pctText(pct).replace("أقل من ", "&lt;")}</span><span class="p">${pointsOf(pct, rates)}</span>
            <span class="bar" style="width:calc((100% - 28px) * ${(pct / maxPct).toFixed(3)})"></span>
          </li>`).join("")}
      </ul>
    </div>
    <div class="actions"><span></span>${mine ? `<button class="btn lg" id="tm-next" type="button">${cellsLeft(T.board) ? "رجوع للوحة" : "النتيجة النهائية"}${C.ICONS.forward}</button>` : waitLine(cur.team)}</div>
  </section>`;
  if ($("#tm-next")) { $("#tm-next").focus({ preventScroll: true }); $("#tm-next").onclick = () => act({ type: "next" }); }
}

function drawFinal(same) {
  C.applyTheme(T.quick ? "sync" : "teams");
  const st = standings(T.teams), b = brag(st), last = st[st.length - 1];
  const w = b.tie ? null : T.teams[b.w];
  const confetti = b.tie ? "" : `<div class="confetti" aria-hidden="true">${Array.from({ length: 36 }, (_, k) =>
    `<i style="--x:${(k * 37) % 100}%;--d:${(k % 9) * .12}s;--r:${(k * 53) % 360}deg;--c:${k % 3 ? TEAM_COLORS[b.w] : "#ffd54a"}"></i>`).join("")}</div>`;
  C.app.innerHTML = `
  <section class="sheet narrow pop tm-final">
    ${confetti}
    ${b.tie ? lineHTML(P.line) : `
    <div class="champ" style="--team:${TEAM_COLORS[b.w]}">
      <span class="champ-crown">${C.ICONS.crown}</span>
      <span class="champ-eyebrow">${C.esc(b.verdict)} · بفارق ${b.gap} نقطة</span>
      <h2 class="champ-name">${C.esc(w.name)}</h2>
      <p class="champ-pts"><b>${w.score}</b> نقطة</p>
      <div class="chats" aria-label="رسائل الفايز">${b.chats.map((c, k) => `<span class="chat" style="--k:${k}"><b>${C.esc(w.name)}:</b> ${C.esc(c)}</span>`).join("")}</div>
    </div>
    <p class="roast" style="--team:${TEAM_COLORS[b.l]}"><span class="roast-mark" aria-hidden="true">${C.ICONS.mic}</span><span>${C.esc(b.taunt)}</span></p>`}
    <ol class="tm-rank">${st.map(({ i, place }) => `
      <li class="${place === 1 ? "first" : ""} ${!b.tie && i === last.i && st.length > 1 ? "last" : ""}" style="--team:${TEAM_COLORS[i]}"><span class="place">${place}</span><span class="nm">${C.esc(T.teams[i].name)}${!b.tie && i === last.i ? `<small>${C.esc(lastStat(i))}</small>` : ""}</span><b>${T.teams[i].score}</b></li>`).join("")}</ol>
    <div class="actions"><button class="link-btn" id="tm-home" type="button">الرئيسية</button><button class="btn lg" id="tm-again" type="button">${T.quick ? "جولة جديدة" : "لعبة جديدة"}${C.ICONS.replay}</button></div>
  </section>`;
  $("#tm-again").onclick = () => T?.quick ? teamsScreen(C, { pairs: true }) : teamsScreen(C);
  $("#tm-home").onclick = () => { leaveTeams(); C.hubScreen(); };
  // the fanfare plays with the screen (P.snd); then a sad trombone for the last team
  if (!same && !b.tie) { clearTimeout(trombone); trombone = setTimeout(() => sfx("trombone"), 1500); }
}
let trombone = null;
// One true line about the last team's game, for under its name.
function lastStat(i) {
  const cells = T.board.flatMap(c => c.cells).filter(x => x.done && x.by === i);
  const best = cells.reduce((m, x) => Math.max(m, x.pts || 0), 0);
  return !cells.length ? "ولا سؤال جابوا فيه نقطة" : cells.length === 1 ? `سؤال واحد بس جابوا فيه نقاط (${best})` : `أحسن إجابة عندهم: ${best} نقطة بس`;
}

// ======================= the room: every team on its own device =======================
// Topics of a jam room are separate from online rooms: a jam code typed into «أونلاين» finds nothing.
const secretsFor = code => roomSecrets("jam/" + code);

const bankIds = () => Object.fromEntries(T.board.map(c => [c.id, bankId(GAMES[c.id].questions)]));

async function openRoom(code, line, resumed) {
  T.code = code; save();
  const [secrets, ident] = await Promise.all([secretsFor(code), newIdentity()]);
  const devs = new Map(); // device id → { name, team, seen }
  R = { host: true, code, team: -1, ident, flapped: false, banks: bankIds(),
    devices: () => [...(R.team >= 0 ? [{ name: profile().name || "المضيف", team: R.team }] : []), ...devs.values()] };
  R.conn = connect({ ...secrets, ident, listen: "up", onReady: () => {}, onMsg: (from, m) => {
    if (!R?.host || !m || typeof m !== "object") return;
    if (m.t === "hello") {
      const team = Number.isInteger(m.team) && m.team >= -1 && m.team < T.teams.length ? m.team : -1;
      const old = devs.get(from), d = { name: cleanName(m.name) || "جهاز", team, seen: Date.now() };
      devs.set(from, d);
      if (!old || old.team !== d.team || old.name !== d.name) { publish(); if (P.part === "lobby") render(); }
      else if (m.need) publish();
    } else if (m.t === "act") {
      const d = devs.get(from); if (!d) return;
      d.seen = Date.now();
      apply(m.a, { host: false, team: d.team, id: from, name: d.name });
    } else if (m.t === "bye") { devs.delete(from); publish(); if (P.part === "lobby") render(); }
  } });
  // heartbeat: late devices get the state, quiet devices drop off, and a stuck question times out
  aTick = setInterval(() => {
    const now = Date.now();
    for (const [id, d] of devs) if (now - d.seen > 15000) { devs.delete(id); if (P.part === "lobby") render(); }
    if (P.part === "ask" && T.timer && now > P.cur.endsAt + 2500) apply({ type: "answer", text: "", timeout: true, forced: true }, { host: true, team: ANY });
    publish();
  }, 3000);
  if (resumed) set({ part: "board", line: line || L("رجعنا! دور ", T.turn, "."), say: `رجعنا! دور ${T.teams[T.turn].name}` });
  else set({ part: "lobby", ids: draft.ids });
}

function publish() {
  if (!R?.host || !P) return;
  const left = P.part === "ask" && P.cur.endsAt ? Math.max(0, P.cur.endsAt - Date.now()) : 0;
  const cur = P.cur && { ...P.cur, words: undefined }; // the words stay here until the result shows them
  R.conn.send("down", { t: "state", tv: TV, T, P: { ...P, cur, left }, banks: R.banks, devs: R.devices().map(d => ({ name: d.name, team: d.team })) });
  if (P.part === "ask" && P.cur.endsAt) localEnds = P.cur.endsAt;
}

function chooseTeam(team) {
  R.team = team;
  if (R.host) { publish(); render(); return; }
  hello(); render();
}
const hello = (need = false) => R?.conn.send("up", { t: "hello", name: profile().name || "", team: R.team, need });

async function joinRoom(code) {
  closeRoom();
  const jmsg = $("#tm-jmsg"); if (jmsg) jmsg.textContent = "ندوّر على الغرفة…";
  const [secrets, ident] = await Promise.all([secretsFor(code), newIdentity()]);
  let devs = [];
  R = { host: false, code, team: -1, ident, hostId: "", seen: 0, flapped: false, devices: () => devs };
  const mine = R;
  R.conn = connect({ ...secrets, ident, listen: "down", onReady: () => hello(true), onMsg: async (from, m) => {
    if (R !== mine || !m || typeof m !== "object") return;
    if (R.hostId && from !== R.hostId && Date.now() - R.seen < 10000) return; // a new host only once the old one is gone
    if (m.t === "bye") { if (from === R.hostId) return ended("صاحب الغرفة طلع من اللعبة."); return; }
    if (m.t !== "state" || m.tv !== TV) return;
    const g = cleanGame(m.T, Object.keys(GAMES), undefined, m.P?.part === "lobby");
    if (!g) return;
    try { await loadBoard(g.board); } catch { return; }
    if (R !== mine) return;
    if (g.board.some(c => m.banks?.[c.id] !== bankId(GAMES[c.id].questions))) return ended("نسخة الأسئلة عندكم غير عن صاحب الغرفة. خلّوا الكل يحدّث الصفحة.");
    const p = cleanPlay(m.P, g);
    if (!p) return;
    if (from === R.hostId && P && p.seq < P.seq) return; // loading made an older state arrive last
    R.hostId = from; R.seen = Date.now();
    if (p.ids) p.ids.forEach(id => ready(id).catch(() => {})); // the chosen works load while waiting
    devs = Array.isArray(m.devs) ? m.devs.slice(0, 40).map(d => ({ name: cleanName(d?.name) || "جهاز", team: Number.isInteger(d?.team) ? d.team : -1 })) : [];
    T = g;
    if (p.part === "ask" && T.timer) localEnds = Date.now() + p.left;
    P = p;
    render(); // the same question re-drawn keeps what is typed (drawAsk)
  } });
  // say hello now and then, so the host keeps this device on its team; notice a host that went quiet
  aTick = setInterval(() => {
    if (R !== mine) return;
    hello(!R.hostId);
    if (R.hostId && Date.now() - R.seen > 12000 && !R.lost) { R.lost = true; const s = $(".sheet"); if (s && !$(".tm-lost")) s.insertAdjacentHTML("afterbegin", `<p class="tm-warn tm-lost">${C.ICONS.x}<span>انقطع الاتصال بصاحب الغرفة. ننتظره يرجع…</span></p>`); }
    if (R.seen && Date.now() - R.seen < 12000) R.lost = false;
  }, 3000);
  setTimeout(() => { if (R === mine && !R.hostId) { closeRoom(); const j = $("#tm-jmsg"); if (j) j.textContent = "ما لقينا غرفة بهالرمز. تأكدوا منه، أو إن صاحبها فاتح الغرفة."; } }, 15000);
}

// The state a host sent: checked field by field against the game it came with.
function cleanPlay(p, g) {
  try {
    const parts = ["lobby", "board", "ask", "steal", "result", "final"], n = g.teams.length;
    if (!p || !parts.includes(p.part) || !Number.isInteger(p.seq)) return null;
    const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
    const str = (x, m) => typeof x === "string" ? x.slice(0, m) : "";
    const line = Array.isArray(p.line) ? [str(p.line[0], 200), int(p.line[1], 0, n - 1) ? p.line[1] : -1, str(p.line[2], 200)] : null;
    const out = { seq: p.seq, part: p.part, line, say: "", snd: ["click", "rare", "correct", "wrong", "win"].includes(p.snd) ? p.snd : null, cur: null, res: null, left: 0 };
    if (p.part === "lobby") out.ids = (Array.isArray(p.ids) ? p.ids : []).filter((id, i, all) => Object.hasOwn(GAMES, id) && all.indexOf(id) === i).slice(0, MAX_CATS);
    if (["ask", "steal", "result"].includes(p.part)) {
      const c = p.cur || {};
      if (!int(c.c, 0, g.board.length - 1) || !int(c.k, 0, g.board[c.c].cells.length - 1) || !int(c.team, 0, n - 1)) return null;
      const Q = GAMES[g.board[c.c].id].questions[g.board[c.c].cells[c.k].qi];
      out.cur = { c: c.c, k: c.k, team: c.team, steal: c.steal === true, first: int(c.first, -1, n - 1) ? c.first : -1, double: c.double === true, locked: c.locked === true,
        hint: Array.isArray(c.hint) ? c.hint.filter(x => int(x, 0, Q.a.length - 1)).slice(0, 2) : null, lockOn: int(c.lockOn, -1, n - 1) ? c.lockOn : -1,
        taken: Array.isArray(c.taken) ? c.taken.filter(x => int(x, 0, Q.a.length - 1)).slice(0, 20) : [], endsAt: 0,
        words: [], by: Array.isArray(c.by) ? c.by.slice(0, 2).map(x => str(x, 80)) : [],
        x: int(c.x, 0, 3) ? c.x : 0, wrong: Array.isArray(c.wrong) ? c.wrong.slice(0, 3).map(w => ({ text: str(w?.text, 60), why: ["miss", "taken", "locked"].includes(w?.why) ? w.why : "miss" })) : [] };
      if (p.part !== "ask") {
        const r = p.res || {};
        if (!int(r.idx, -1, Q.a.length - 1) || !["ok", "miss", "locked", "taken"].includes(r.why)) return null;
        out.res = { text: str(r.text, 60), idx: r.idx, why: r.why, pts: int(r.pts, 0, 400) ? r.pts : 0, timedOut: r.timedOut === true, next: int(r.next, -1, n - 1) ? r.next : -1,
          words: [0, 1].map(i => ({ text: str(r.words?.[i]?.text, 40), who: cleanName(str(r.words?.[i]?.who, 40)) })) };
        if (p.part === "steal" && out.res.next < 0) return null;
      }
      out.left = int(p.left, 0, TIME * 1000) ? p.left : 0;
    }
    return out;
  } catch { return null; }
}

function ended(text) {
  closeRoom(); T = null; P = null; C.hud.innerHTML = "";
  C.setScreen("teams-final");
  C.app.innerHTML = `<section class="sheet narrow pop">${`<p class="host"><span class="host-mark" aria-hidden="true">${C.ICONS.mic}</span><span>${C.esc(text)}</span></p>`}
    <div class="actions"><button class="link-btn" id="tm-home" type="button">الرئيسية</button><button class="btn lg" id="tm-again" type="button">لوحة الفرق${C.ICONS.forward}</button></div></section>`;
  $("#tm-again").onclick = () => teamsScreen(C);
  $("#tm-home").onclick = () => C.hubScreen();
}

function closeRoom() {
  stopTicks();
  if (!R) return;
  try { R.conn.send(R.host ? "down" : "up", { t: "bye" }); } catch {}
  const conn = R.conn; R = null;
  setTimeout(() => { try { conn.close(); } catch {} }, 300);
}

// ----- leaving (the back button in the top bar) -----
export function leaveTeams() { closeRoom(); try { speechSynthesis?.cancel(); } catch {} shown = ""; T = null; P = null; }
export function teamsBack() {
  const part = P?.part || "setup";
  if (pairsOpen && !T) return goBack(); // the teams page of the same-word game
  if (T?.quick) { if (part === "final" || confirm("تطلعون من اللعبة؟ النتيجة ما تنحفظ.")) goBack(); return; }
  if (part === "setup" || part === "final" || !T) { leaveTeams(); C.hubScreen(); return; }
  if (R) {
    const msg = R.host ? "تطلعون من اللعبة؟ الغرفة تنقفل عند الكل، واللعبة تنحفظ عندكم وتقدرون تكملونها." : "تطلعون من اللعبة؟ تقدرون ترجعون بنفس الرمز.";
    if (confirm(msg)) { leaveTeams(); C.hubScreen(); }
    return;
  }
  if (part === "board") { if (confirm("تطلعون من اللعبة؟ تنحفظ، وتقدرون تكملونها من «لوحة الفرق».")) { leaveTeams(); C.hubScreen(); } return; }
  // one screen, in a question: back to the board; the question stays on it
  if (part === "ask" && confirm("ترجعون للوحة؟ السؤال يبقى عليها.")) set({ part: "board", line: L("دور ", T.turn, ". اختاروا سؤال.") });
  if (part === "result") apply({ type: "next" }, { host: true, team: ANY });
}
