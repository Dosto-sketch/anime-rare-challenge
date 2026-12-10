// ---------- Team mode ("جَمعة"): teams around one screen, the game is the host ----------
// The rules live in teamlogic.js; this file draws the screens. app.js hands in what it shares (ctx).
import { GAMES, CATS, loadGame } from "./games.js";
import { findAnswer, prepGame, severalNames } from "./match.js";
import { sfx } from "./sound.js";
import { countAnswer } from "./stats.js";
import { loadSeen, clearSeen, markSeen, orderUnseen } from "./seen.js";
import {
  newTeams, newBoard, cellsLeft, scoreAnswer, hintLetters, standings, cleanSaved, commonIdx,
  MIN_TEAMS, MAX_TEAMS, MIN_CATS, MAX_CATS, PER_CAT, LOCKED_TOP, TEAM_NAMES,
} from "./teamlogic.js";

const TIME = 45, STEAL_TIME = 20, MIN_ANSWERS = 5, KEY = "oddo-teams";
let C = null;      // ctx from app.js: { app, hud, esc, applyTheme, toTop, hubScreen, tierOf, tierChip, ICONS, setScreen }
let T = null;      // the game: { v, teams, board, turn, timer, voice }
let tick = null, part = "setup";
let draft = null;  // the setup form while it is being filled

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch {} };
const drop = () => { try { localStorage.removeItem(KEY); } catch {} };
function saved() { try { return cleanSaved(JSON.parse(localStorage.getItem(KEY) || "null"), Object.keys(GAMES)); } catch { return null; } }
const stop = () => { if (tick) { clearInterval(tick); tick = null; } };
const qOf = (cat, cell) => GAMES[cat.id].questions[cell.qi];

// ----- the host: a line on screen, and read out loud when the voice is on and an Arabic voice exists -----
let voice = null;
function findVoice() {
  if (!("speechSynthesis" in window)) return null;
  const vs = speechSynthesis.getVoices();
  return vs.find(v => /^ar[-_]SA/i.test(v.lang)) || vs.find(v => /^ar/i.test(v.lang)) || null;
}
if ("speechSynthesis" in window) { voice = findVoice(); speechSynthesis.addEventListener?.("voiceschanged", () => { voice = findVoice(); }); }
function speak(text) {
  if (!T?.voice || !voice) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, "")); u.voice = voice; u.lang = voice.lang; u.rate = 1; speechSynthesis.speak(u); } catch {}
}
const pick = list => list[Math.floor(Math.random() * list.length)];
const host = (text, out = text) => { speak(out); return `<p class="host" aria-live="polite"><span class="host-mark" aria-hidden="true">${C.ICONS.mic}</span><span>${text}</span></p>`; };

// ----- the score strip in the top bar -----
function hudTeams() {
  if (!T || part === "setup") { C.hud.innerHTML = ""; return; }
  C.hud.innerHTML = T.teams.map((t, i) => `<span class="pill team${i === T.turn && part !== "final" ? " me" : ""}" style="--team:${t.color}">${C.esc(t.name)}<span class="sr">: </span><b>${t.score}</b></span>`).join("");
}
const teamTag = (i, label) => `<span class="team-tag" style="--team:${T.teams[i].color}">${label ?? C.esc(T.teams[i].name)}</span>`;
function go(p) { part = p; C.setScreen("teams-" + p); C.toTop(); hudTeams(); }

// ======================= setup =======================
export function teamsScreen(ctx) {
  C = ctx; stop();
  C.applyTheme("teams");
  const resume = saved();
  draft ||= { n: 2, names: [], ids: shuffle(Object.keys(GAMES)).slice(0, 4), timer: true, voice: true };
  go("setup");
  const works = CATS.map(([cat, label]) => {
    const list = Object.values(GAMES).filter(g => g.cat === cat);
    return `<div class="tm-cat"><h3>${label}</h3><div class="tm-works">${list.map(g => `
      <button type="button" class="tm-work" data-id="${g.id}" aria-pressed="${draft.ids.includes(g.id)}" style="--accent:${g.accent}">
        <img src="img/bg/${g.id}-th.jpg" alt="" decoding="async"><span>${C.esc(g.name)}</span></button>`).join("")}</div></div>`;
  }).join("");
  C.app.innerHTML = `
  <section class="sheet tm-setup pop">
    <div class="home-head"><h1>جَمعة</h1><p class="lead">فرق على شاشة وحدة. اختاروا الأعمال، وكل فريق يختار سؤاله من اللوحة ويجاوب بإجابة وحدة. الأندر يكسب.</p></div>
    ${resume ? `<div class="tm-resume"><span>عندكم جَمعة ما خلصت: ${resume.teams.map(t => `<b>${C.esc(t.name)} ${t.score}</b>`).join(" · ")}</span>
      <span class="tm-resume-acts"><button class="link-btn" id="tm-forget" type="button">احذفها</button><button class="btn" id="tm-resume" type="button">كمّلوها${C.ICONS.forward}</button></span></div>` : ""}
    <div class="tm-block">
      <h2 class="cat-title">الفرق</h2>
      <div class="tm-count" role="group" aria-label="عدد الفرق">${[2, 3, 4].map(n => `<button type="button" class="seg" data-n="${n}" aria-pressed="${draft.n === n}">${n} فرق</button>`).join("")}</div>
      <div class="tm-names">${Array.from({ length: draft.n }, (_, i) => `
        <label class="tm-name" style="--team:${["#ff8f45", "#4cc4ff", "#7be06b", "#d98bff"][i]}"><span class="sr">اسم الفريق ${i + 1}</span>
          <input type="text" maxlength="18" data-i="${i}" value="${C.esc(draft.names[i] || "")}" placeholder="${TEAM_NAMES[i]}"></label>`).join("")}</div>
    </div>
    <div class="tm-block">
      <h2 class="cat-title">الأعمال <span class="tm-sel" id="tm-sel"></span></h2>
      <p class="muted-line">اختاروا من ${MIN_CATS} إلى ${MAX_CATS}. كل عمل فيه ${PER_CAT} أسئلة على اللوحة.</p>
      <div class="tm-quick"><button class="link-btn sm" id="tm-rand" type="button">اختيار عشوائي</button></div>
      ${works}
    </div>
    <div class="tm-block tm-opts">
      <label class="switch">${C.ICONS.clock}<span class="grow">مؤقت ${TIME} ثانية لكل سؤال</span><input type="checkbox" id="tm-timer" ${draft.timer ? "checked" : ""}><span class="track"></span></label>
      ${"speechSynthesis" in window ? `<label class="switch">${C.ICONS.mic}<span class="grow">المقدّم يقرأ الأسئلة بصوت${voice ? "" : " (إذا جهازك فيه صوت عربي)"}</span><input type="checkbox" id="tm-voice" ${draft.voice ? "checked" : ""}><span class="track"></span></label>` : ""}
    </div>
    <div class="actions"><span class="msg" id="tm-msg" aria-live="polite"></span><button class="btn lg" id="tm-go" type="button">ابدأوا الجَمعة${C.ICONS.forward}</button></div>
  </section>`;
  const $ = s => C.app.querySelector(s);
  const showSel = () => { $("#tm-sel").textContent = `${draft.ids.length} من ${MAX_CATS}`; };
  showSel();
  C.app.querySelectorAll(".tm-count .seg").forEach(b => b.onclick = () => { readNames(); draft.n = +b.dataset.n; sfx("click"); teamsScreen(C); });
  const readNames = () => C.app.querySelectorAll(".tm-name input").forEach(inp => { draft.names[+inp.dataset.i] = inp.value; });
  C.app.querySelectorAll(".tm-name input").forEach(inp => inp.oninput = readNames);
  C.app.querySelectorAll(".tm-work").forEach(b => b.onclick = () => {
    const id = b.dataset.id, on = draft.ids.includes(id);
    if (!on && draft.ids.length >= MAX_CATS) { $("#tm-msg").textContent = `الحد ${MAX_CATS} أعمال. شيلوا واحد أول.`; return; }
    draft.ids = on ? draft.ids.filter(x => x !== id) : [...draft.ids, id];
    b.setAttribute("aria-pressed", String(!on)); $("#tm-msg").textContent = ""; showSel(); sfx("click");
  });
  $("#tm-rand").onclick = () => { readNames(); draft.ids = shuffle(Object.keys(GAMES)).slice(0, 4); teamsScreen(C); };
  $("#tm-timer").onchange = e => { draft.timer = e.target.checked; };
  if ($("#tm-voice")) $("#tm-voice").onchange = e => { draft.voice = e.target.checked; };
  if (resume) {
    $("#tm-resume").onclick = () => { T = resume; board(host(`رجعنا! دور ${C.esc(T.teams[T.turn].name)}.`, `رجعنا! دور ${T.teams[T.turn].name}`)); };
    $("#tm-forget").onclick = () => { drop(); teamsScreen(C); };
  }
  $("#tm-go").onclick = async () => {
    readNames();
    if (draft.ids.length < MIN_CATS) { $("#tm-msg").textContent = `اختاروا ${MIN_CATS} أعمال على الأقل.`; return; }
    $("#tm-go").disabled = true; $("#tm-msg").textContent = "نجهّز اللوحة…";
    try { await start(); } catch { $("#tm-go").disabled = false; $("#tm-msg").textContent = "ما قدرنا نحمّل الأسئلة. تأكد من النت وجرّب مرة ثانية."; }
  };
}

async function start() {
  for (const id of draft.ids) { await loadGame(id); prepGame(GAMES[id]); }
  const picks = id => {
    const Qs = GAMES[id].questions;
    const open = shuffle(Qs.map((_, i) => i)).filter(i => Qs[i].a.length >= MIN_ANSWERS);
    const { order, reset } = orderUnseen(open, i => Qs[i].q, loadSeen(id), PER_CAT);
    if (reset) clearSeen(id);
    return order.map(i => [i, Qs[i].a.length]);
  };
  const teams = newTeams(draft.n, draft.names);
  T = { v: 1, teams, board: newBoard(draft.ids, picks), turn: Math.floor(Math.random() * teams.length), timer: draft.timer, voice: draft.voice };
  save();
  const t = T.teams[T.turn];
  board(host(`أهلًا بالجَمعة! القرعة اختارت ${C.esc(t.name)} يبدأون. اختاروا سؤال من اللوحة.`, `أهلًا بالجمعة! القرعة اختارت ${t.name} يبدأون`));
}

// ======================= board =======================
async function board(line) {
  stop(); C.applyTheme("teams");
  for (const c of T.board) { if (!GAMES[c.id].questions) { await loadGame(c.id); prepGame(GAMES[c.id]); } }
  if (!cellsLeft(T.board)) return final();
  go("board");
  const t = T.teams[T.turn];
  C.app.innerHTML = `
  <section class="sheet tm-board-wrap pop">
    ${line || host(`دور ${teamTag(T.turn)}. اختاروا سؤال.`, `دور ${t.name}`)}
    ${t.locked ? `<p class="tm-warn">${C.ICONS.lock}<span>${C.esc(t.name)}: الإجابات الشائعة مقفولة عليكم في سؤالكم هذا.</span></p>` : ""}
    <div class="tm-board" style="--cols:${T.board.length}">
      ${T.board.map((c, ci) => `
      <div class="tm-col" style="--accent:${GAMES[c.id].accent}">
        <div class="tm-head"><img src="img/bg/${c.id}-th.jpg" alt="" decoding="async"><span>${C.esc(GAMES[c.id].name)}</span></div>
        ${c.cells.map((x, k) => x.done
          ? `<div class="tm-cell done" style="--team:${x.by >= 0 ? T.teams[x.by].color : "transparent"}"><span>${x.by >= 0 ? `${C.esc(T.teams[x.by].name)}<b>+${x.pts}</b>` : "ما أحد جابها"}</span></div>`
          : `<button type="button" class="tm-cell" data-c="${ci}" data-k="${k}" aria-label="${C.esc(GAMES[c.id].name)}: سؤال فيه ${x.n} إجابة"><b>${x.n}</b><span>إجابة</span></button>`).join("")}
      </div>`).join("")}
    </div>
    <div class="actions"><button class="link-btn" id="tm-end" type="button">إنهاء الجَمعة</button><span class="muted-line">الرقم = كم إجابة صحيحة في السؤال. أكثر = فرصة أكبر للنادرة.</span></div>
  </section>`;
  C.app.querySelectorAll("button.tm-cell").forEach(b => b.onclick = () => { sfx("click"); ask(+b.dataset.c, +b.dataset.k, false); });
  C.app.querySelector("#tm-end").onclick = () => { if (confirm("تنهون الجَمعة الحين؟ النتيجة تُحسب على اللي لعبتوه.")) final(); };
}

// ======================= question =======================
// cur: the question being played: { c, k, team, steal, double, first (the team that missed, when stealing) }
let cur = null;
function ask(c, k, steal, first = -1) {
  const cat = T.board[c], cell = cat.cells[k], Q = qOf(cat, cell), g = GAMES[cat.id];
  const team = steal ? (first + 1) % T.teams.length : T.turn;
  cur = { c, k, team, steal, first, double: false, tries: 0 };
  C.applyTheme(cat.id);
  go("ask");
  const t = T.teams[team], own = !steal;
  const helper = (id, label, icon, extra = "") => own && t.helpers[id] ? `<button type="button" class="tm-help" id="h-${id}" ${extra}>${icon}<span>${label}</span></button>` : "";
  const intro = steal ? `فرصة سرقة لـ ${teamTag(team)}! نص النقاط.` : `${teamTag(team)}، سؤالكم من ${C.esc(g.name)}:`;
  C.app.innerHTML = `
  <section class="sheet narrow pop">
    ${host(intro, (steal ? `فرصة سرقة لـ ${t.name}! ` : `${t.name}، `) + Q.q)}
    <p class="qtext">${Q.q}</p>
    <p class="hint">فيه <b>${Q.a.length}</b> إجابة صحيحة. اتفقوا على وحدة، والأندر أحسن.</p>
    ${own && t.locked ? `<p class="tm-warn">${C.ICONS.lock}<span>أشهر ${LOCKED_TOP} إجابات مقفولة عليكم في هالسؤال: تعطي صفر.</span></p>` : ""}
    <p class="tm-hint" id="tm-hint" hidden></p>
    ${own && (t.helpers.double || t.helpers.lock || t.helpers.hint) ? `<div class="tm-helpers" role="group" aria-label="وسائل المساعدة">
      ${helper("double", "دبّل نقاطك", `<b class="x2" dir="ltr">×2</b>`)}
      ${helper("hint", "تلميح", C.ICONS.bulb)}
      ${helper("lock", "قفّل الشائعة على فريق", C.ICONS.lock)}
    </div><div class="tm-targets" id="tm-targets" hidden></div>` : ""}
    ${T.timer ? `<div class="timer" id="tbar"><div class="track"><div class="fill"></div></div><span class="sec">${C.ICONS.clock}<b id="tsec"></b></span></div>` : ""}
    <form id="f" class="answer-form" autocomplete="off">
      <input type="text" id="ans" aria-label="إجابة الفريق" placeholder="إجابة ${C.esc(t.name)}" enterkeyhint="send">
      <button class="btn" type="submit" aria-label="أرسل"><span>أرسل</span>${C.ICONS.send}</button>
    </form>
    <div class="msg" id="msg" aria-live="polite"></div>
    <div class="ask-foot"><span></span><button class="link-btn" id="skip" type="button">${steal ? "ما نعرف" : "ما نعرف، تخطَّ"}</button></div>
  </section>`;
  const $ = s => C.app.querySelector(s), input = $("#ans"), msg = $("#msg");
  input.focus();
  $("#f").onsubmit = e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { msg.textContent = "اكتبوا إجابة أولًا."; return; }
    const idx = findAnswer(Q, v);
    if (idx === -1 && cur.tries === 0) {
      cur.tries++;
      msg.textContent = severalNames(Q, v) ? "إجابة وحدة بس. اللي فيها أكثر من اسم ما تنحسب." : "ما عرفنا هالإجابة. تأكدوا من الكتابة، أو أرسلوها كما هي.";
      return;
    }
    answer(v, idx);
  };
  input.oninput = () => { if (cur.tries) { cur.tries = 0; msg.textContent = ""; } };
  $("#skip").onclick = () => answer("", -1);
  if ($("#h-double")) $("#h-double").onclick = e => {
    t.helpers.double = false; cur.double = true; save(); sfx("rare");
    e.currentTarget.replaceWith(Object.assign(document.createElement("span"), { className: "tm-help used", innerHTML: `<b class="x2" dir="ltr">×2</b><span>مدبّلة!</span>` }));
    speak(`${t.name} دبّلوا! يا كلها يا بلاش`); input.focus();
  };
  if ($("#h-hint")) $("#h-hint").onclick = e => {
    t.helpers.hint = false; save(); sfx("click");
    const L = hintLetters(Q.a, Q.a.map(a => a[2]));
    const el = $("#tm-hint"); el.hidden = false; el.innerHTML = `${C.ICONS.bulb}<span>فيه إجابات نادرة تبدأ بـ: ${L.map(x => `<b>${C.esc(x)}</b>`).join(" · ")}</span>`;
    e.currentTarget.remove(); input.focus();
  };
  if ($("#h-lock")) $("#h-lock").onclick = () => {
    const box = $("#tm-targets"); box.hidden = !box.hidden;
    box.innerHTML = `<span>قفّل على:</span>${T.teams.map((x, i) => i === team ? "" : `<button type="button" class="team-tag as-btn" data-i="${i}" style="--team:${x.color}">${C.esc(x.name)}</button>`).join("")}`;
    box.querySelectorAll("button").forEach(b => b.onclick = () => {
      const target = T.teams[+b.dataset.i];
      target.locked = true; t.helpers.lock = false; save(); sfx("wrong");
      box.innerHTML = `${C.ICONS.lock}<span>قفّلتوا الإجابات الشائعة على <b>${C.esc(target.name)}</b> في سؤالهم الجاي.</span>`;
      $("#h-lock")?.remove(); speak(`${t.name} قفّلوا الإجابات الشائعة على ${target.name}`); input.focus();
    });
  };
  if (T.timer) {
    const total = steal ? STEAL_TIME : TIME;
    let left = total;
    const bar = $("#tbar"), fill = bar.querySelector(".fill"), sec = $("#tsec");
    const show = () => { fill.style.width = (left / total * 100) + "%"; sec.textContent = left; bar.classList.toggle("low", left <= 8); };
    show(); stop();
    tick = setInterval(() => { left--; show(); if (left <= 0) { stop(); const v = input.value.trim(); answer(v, v ? findAnswer(Q, v) : -1, true); } }, 1000);
  }
}

// ======================= result =======================
function answer(text, idx, timedOut = false) {
  stop();
  const { c, k, team, steal } = cur, cat = T.board[c], cell = cat.cells[k], Q = qOf(cat, cell), g = GAMES[cat.id];
  const t = T.teams[team], rates = Q.a.map(a => a[2]);
  const locked = !steal && t.locked;
  if (!steal) t.locked = false; // a lock lasts one question
  const r = scoreAnswer(idx, rates, { double: cur.double, locked, steal });
  countAnswer(cat.id, Q.q, idx >= 0 ? Q.a[idx][1] : "");
  markSeen(cat.id, Q.q);
  const canSteal = r.why === "miss" && !steal && T.teams.length > 1;
  if (r.why !== "miss" || !canSteal) {
    cell.done = true; cell.by = r.pts > 0 ? team : -1; cell.pts = r.pts; cell.text = text;
    t.score += r.pts;
    T.turn = ((steal ? cur.first : T.turn) + 1) % T.teams.length;
  }
  save(); hudTeams();
  go("result");
  const ans = idx >= 0 ? Q.a[idx] : null, pct = idx >= 0 ? rates[idx] : 0, tier = ans && C.tierOf(pct);
  let line, out;
  if (r.why === "ok") {
    const rare = pct <= 5;
    line = rare ? pick(["يا سلام! إجابة نادرة.", "ما توقعناها! نادرة فعلًا.", "هذي ما يقولها إلا العارفين."]) : pct >= 25 ? pick(["صحيحة… بس نص الجَمعة كانت بتقولها.", "صح، بس شائعة."]) : pick(["صحيحة!", "إجابة حلوة."]);
    out = `${line} ${r.pts} نقطة لـ ${t.name}`; sfx(rare ? "rare" : "correct");
  } else if (r.why === "locked") {
    line = "صحيحة، بس مقفولة! من أشهر الإجابات، فتعطي صفر."; out = line; sfx("wrong");
  } else {
    line = timedOut && !text ? "خلص الوقت!" : text ? "لا، هذي مو من الإجابات." : "تخطّيتوا."; out = line; sfx("wrong");
  }
  const next = canSteal ? (team + 1) % T.teams.length : -1;
  const banner = ans
    ? `<div class="result-banner ok" data-tier="${r.why === "locked" ? "common" : tier.id}"><span class="rb-icon">${r.why === "locked" ? C.ICONS.lock : C.ICONS.check}</span>
        <div class="rb-main"><span class="who-name">${C.esc(t.name)}${steal ? " (سرقة)" : ""}${cur.double ? " · مدبّلة" : ""}</span><span class="ans">${C.esc(ans[0])}</span>
        <span class="sub">${C.tierChip(tier, "إجابة " + tier.name)}<span>اختارها ${pct}٪</span></span></div><div class="pts">+${r.pts}</div></div>`
    : `<div class="result-banner no"><span class="rb-icon">${C.ICONS.x}</span><div class="rb-main"><span class="who-name">${C.esc(t.name)}</span><span class="ans">${text ? `«${C.esc(text)}» مو من الإجابات` : timedOut ? "انتهى الوقت" : "تخطّوا السؤال"}</span></div><div class="pts">+0</div></div>`;
  if (canSteal) {
    C.app.innerHTML = `
    <section class="sheet narrow pop">
      ${host(`${line} فرصة سرقة لـ ${teamTag(next)}!`, `${out}. فرصة سرقة لـ ${T.teams[next].name}`)}
      <p class="q-mini">${Q.q}</p>
      <div class="answers-now">${banner}</div>
      <div class="actions"><span></span><button class="btn lg" id="tm-steal" type="button">${C.esc(T.teams[next].name)}: حاولوا تسرقونها${C.ICONS.forward}</button></div>
    </section>`;
    C.app.querySelector("#tm-steal").onclick = () => ask(c, k, true, team);
    C.app.querySelector("#tm-steal").focus();
    return;
  }
  const sorted = Q.a.map((a, i) => ({ a, i, pct: rates[i] })).sort((x, y) => y.pct - x.pct), maxPct = sorted[0].pct;
  const lockedSet = locked ? new Set(commonIdx(rates)) : new Set();
  C.app.innerHTML = `
  <section class="sheet narrow pop">
    ${host(line, out)}
    <p class="q-mini">${Q.q}</p>
    <div class="answers-now">${banner}</div>
    <div>
      <div class="board-head"><h3>كل الإجابات الصحيحة</h3><span>النسبة · النقاط</span></div>
      <ul class="board">
        ${sorted.map(({ a, i, pct }, n) => `
          <li class="${i === idx ? "picked" : ""}${lockedSet.has(i) ? " locked" : ""}" data-tier="${C.tierOf(pct).id}" style="--i:${Math.min(n, 20)}">
            <span class="dot"></span>
            <span class="name">${C.esc(a[0])}<small>${C.esc(a[1])}</small>${i === idx ? `<span class="tag">${C.esc(t.name)}</span>` : ""}${lockedSet.has(i) ? `<span class="tag">مقفولة</span>` : ""}</span>
            <span class="pct">${pct}٪</span><span class="p">${100 - pct}</span>
            <span class="bar" style="width:calc((100% - 28px) * ${(pct / maxPct).toFixed(3)})"></span>
          </li>`).join("")}
      </ul>
    </div>
    <div class="actions"><span></span><button class="btn lg" id="tm-next" type="button">${cellsLeft(T.board) ? "رجوع للوحة" : "النتيجة النهائية"}${C.ICONS.forward}</button></div>
  </section>`;
  const nb = C.app.querySelector("#tm-next"); nb.focus();
  nb.onclick = () => board();
}

// ======================= final =======================
function final() {
  stop(); C.applyTheme("teams");
  go("final");
  const st = standings(T.teams), top = st.filter(s => s.place === 1);
  const tie = top.length > 1;
  const line = tie ? `تعادل على المركز الأول بين ${top.map(s => C.esc(T.teams[s.i].name)).join(" و")}!` : `الفايز: ${C.esc(T.teams[top[0].i].name)}! الأندر كسب.`;
  sfx("win");
  C.app.innerHTML = `
  <section class="sheet narrow pop tm-final">
    ${host(line, line.replace(/<[^>]+>/g, ""))}
    <ol class="tm-rank">${st.map(({ i, place }) => { const t = T.teams[i]; return `
      <li class="${place === 1 ? "first" : ""}" style="--team:${t.color}"><span class="place">${place}</span><span class="nm">${C.esc(t.name)}</span><b>${t.score}</b></li>`; }).join("")}</ol>
    <div class="actions"><button class="link-btn" id="tm-home" type="button">الرئيسية</button><button class="btn lg" id="tm-again" type="button">جَمعة جديدة${C.ICONS.replay}</button></div>
  </section>`;
  drop();
  C.app.querySelector("#tm-again").onclick = () => { T = null; teamsScreen(C); };
  C.app.querySelector("#tm-home").onclick = () => { T = null; leaveTeams(); C.hubScreen(); };
}

// ----- leaving (the back button in the top bar) -----
export function leaveTeams() { stop(); try { speechSynthesis?.cancel(); } catch {} part = "setup"; }
export function teamsBack() {
  if (part === "setup" || part === "final") { leaveTeams(); C.hubScreen(); return; }
  if (part === "board") { if (confirm("تطلعون من الجَمعة؟ تنحفظ، وتقدرون تكملونها من «جَمعة».")) { leaveTeams(); C.hubScreen(); } return; }
  // in a question: back to the board, the question stays on it
  if (part === "ask" && confirm("ترجعون للوحة؟ السؤال يبقى عليها.")) board();
  if (part === "result") board();
}
