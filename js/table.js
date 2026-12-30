// The table people sit at: one phone that goes round, or a room where everyone has their own. The rules live in play.js;
// this file draws what a player sees, passes the phone, and carries messages. A gathering (جَمعة) is a table that stays
// open: game after game, with one running score.
import { GAMES, CATS, loadGame } from "./games.js";
import { tr, isEn, keepName, toArabic, playing } from "./lang.js";
import { norm } from "./match.js";
import { WORLDS, loadFaces } from "./worlds.js";
import { ICONS, esc } from "./ui.js";
import { sfx } from "./sound.js";
import { profile, setName, cleanName } from "./profile.js";
import { THEMES } from "./mafia-themes.js";
import { FIB_NAMES, DRAW_NAMES } from "./content.js";
import { RULES, newTable, begin, act, tick, gone, view, need, secret, any, pts } from "./play.js";
import { noteHTML } from "./log.js";
import { DECKS, deckName, deckSec, deckCat } from "./play2.js";
import { FAME_IDS } from "./fame-ids.js";
import { PICS } from "./pics.js";
import { report } from "./report.js";
import { CODE_LEN, secureOK, newCode, cleanCode, validCode, roomSecrets, newIdentity, connect } from "./net.js";

let C = null;       // from app.js
let S = null;       // the open table: { T, local, ... }
let beat = 0, clock = 0;
export const setupTable = ctx => { C = ctx; };
export const tableLive = () => !!S && (!!S.T?.g || !S.local);
export const isJam = () => !!S?.jam;
const $ = s => C.app.querySelector(s), $$ = s => [...C.app.querySelectorAll(s)];
const attr = id => `data-world="${id}"${WORLDS[id]?.dark ? " data-dark" : ""}`;
const btn = (id, label, cls = "") => `<button class="btn lg ${cls}" id="${id}" type="button">${label}${cls.includes("ghost") ? "" : ICONS.forward}</button>`;
export const canOnline = () => secureOK;
// The sections with real answers to argue about (the "what if" ones are for the rarity game alone).
export const WORKS = ["anime", "series", "movies", "games", "sports", "places", "food", "nature", "tech", "history", "cars", "travel", "old", "ours", "mystery", "survive", "islam"];
const ALONE = ["whatif", "villain"]; // imagined answers: nothing to count, defend or point at, so only the rarity game asks them

// ---------- The games ----------
export const SHOW = {
  rare:  { name: "الندرة", line: "جاوب صح، بس بشي ما يخطر على بال الكل.", who: "لحالك أو مع ربعك", steps: ["يطلع لك سؤال له إجابات كثيرة", "تكتب إجابة صح", "كل ما قلّ اللي يقولونها، زادت نقاطك"] },
  mafia: { name: "المافيا", line: "واحد بينكم مو معكم. صيدوه قبل يخلص عليكم.", who: "5 إلى 12 لاعب", steps: ["كل واحد ياخذ دور سري: واحد خاين، والباقي معكم", "الليل: يلف الجوال، والخاين يختار مين يطلع بدون ما تدرون", "الصبح: تعرفون مين طلع وتتناقشون", "التصويت: كل واحد يصوّت مرة، واللي عليه أكثر أصوات يطلع", "تتكرر الليالي لين تطلّعون الخاين، أو يبقى مع واحد بس"] },
  out:   { name: "الدخيل", line: "الكل يعرف الكلمة إلا واحد يسوي نفسه يعرف.", who: "3 إلى 12 لاعب", steps: ["كلمة وحدة توصل للكل إلا الدخيل", "تلمّحون عنها بدون ما تفضحونها", "كل واحد يصوّت، وبعدها الدخيل يخمّن الكلمة"] },
  who:   { name: "مين أنا؟", line: "على جبهتك كلمة، والكل يشوفها إلا أنت.", who: "2 إلى 10 لاعبين", steps: ["عشر كلمات في ستين ثانية لكل لاعب", "ربعك يوصفون وأنت تخمّن", "كل كلمة تعرفها بنقطة، والأعلى يفوز"] },
  bomb:  { name: "القنبلة", line: "قل إجابة ومرّرها قبل تنفجر عليك.", who: "2 إلى 12 لاعب", steps: ["سؤال واحد والفتيل شغّال", "تقول إجابة ما انقالت وتمررها", "اللي تنفجر عنده يخسر قلب"] },
  fib:   { name: "الكذبة", line: "جاوب صح أول، وبعدها اكذب عليهم.", who: "2 إلى 10 لاعبين", steps: ["معلومة ناقصها كلمة، وتجاوب عليها", "صح؟ لك نقطة وتكتب كذبة. غلط؟ جوابك هو الكذبة", "تختارون الصدق من بين الكذبات، ولك نقطة على كل واحد صدّقك"] },
  bid:   { name: "المزاد", line: "تقدر تعد كم؟ زايد، ولا قل ورّنا.", who: "2 إلى 10 لاعبين", steps: ["سؤال، وكل واحد يزايد كم إجابة يقدر يعد", "اللي ما يصدق يقول ورّنا", "تعدّها في دقيقة ولا تروح النقاط لغيرك"] },
  draw:  { name: "ارسمها", line: "واحد يرسم، والباقي يتسابقون يعرفون.", who: "2 إلى 10 لاعبين", steps: ["تختار كلمة من ثلاث", "ترسمها في ثمانين ثانية", "الأول 5 نقاط، والثاني 4، وكذا لين آخر واحد"] },
  fame:  { name: "مين الأشهر؟", line: "اثنين من نفس النوع، وأرقام حقيقية تحكم بينهم.", who: "لحالك أو مع ربعك", steps: ["يطلع لك اثنين: شخصيتين، مدينتين، أكلتين", "تختار الأشهر، ويطلع لك كم واحد فتح صفحته أو حطه في مفضلته", "تبدأ سهلة وتتقارب. لحالك: غلطة وحدة وتنتهي السلسلة"] },
  pic:   { name: "من قريب", line: "صورة مقرّبة مرة، وتبعد شوي شوي.", who: "لحالك أو مع ربعك", steps: ["تبدأ الصورة قريبة جدًا", "كل ما انتظرت، بعدت ونقصت نقاطها", "لك محاولة وحدة على كل صورة"] },
  quiz:  { name: "السباق", line: "أربع خيارات، والأسئلة تصعب كل شوي.", who: "لحالك أو مع ربعك", steps: ["سؤال بأربع خيارات، وعشرين ثانية", "السهل بـ100، والوسط بـ200، والصعب بـ300", "كل واحد بجواله؟ أول من يجاوب صح ياخذ 50 زيادة"] },
  order: { name: "رتّبها", line: "الأقدم، الأكبر، الأطول. حط كل شي في مكانه.", who: "لحالك أو مع ربعك", steps: ["يطلع لك سؤال وأشياء ملخبطة", "تضغطها بالترتيب من الأول للأخير", "كل وحدة في مكانها لها نقاطها"] },
  emoji: { name: "وش الإيموجي؟", line: "فيلم كامل في ثلاث إيموجيات.", who: "لحالك أو مع ربعك", steps: ["تطلع لك إيموجيات تحكي اسم", "تختار الجواب من أربعة", "كل جواب صح بـ100"] },
  link:  { name: "وش الرابط؟", line: "أربع أشياء بينها شي واحد. وش هو؟", who: "لحالك أو مع ربعك", steps: ["تبدأ بأصعب وحدة، والباقي يطلع كل سبع ثواني", "تختار الرابط متى ما عرفته", "من أول وحدة بـ100، ومن الرابعة بـ25"] },
  num:   { name: "كم الرقم؟", line: "محد يعرفه بالضبط. الأقرب يكسب.", who: "لحالك أو مع ربعك", steps: ["سؤال جوابه رقم", "تكتب توقعك", "كل ما قرّبت زادت نقاطك، والأقرب بينكم له 50 زيادة"] },
  mute:  { name: "ولا كلمة", line: "مثّلها لهم وفمك مقفول.", who: "3 إلى 12 لاعب، وأنتم سوا", steps: ["تاخذ الجوال وتشوف كلمة ما يشوفها غيرك", "تمثّلها بدون كلام ولا صوت، ومعك ستين ثانية", "اللي يعرفها له نقطة ولك نقطة، وتجيك كلمة جديدة"] },
  taboo: { name: "الكلمة الممنوعة", line: "اشرح البيتزا بدون ما تقول جبن.", who: "3 إلى 12 لاعب", steps: ["تطلع لك كلمة وتحتها خمس كلمات ممنوعة", "تشرحها لهم في ستين ثانية بدون ما تقول الممنوع", "اللي يعرفها له نقطة ولك نقطة"] },
  most:  { name: "مين فينا؟", line: "مين فينا ينام أول واحد؟ كلكم تعرفون.", who: "3 إلى 12 لاعب", steps: ["يطلع لكم سؤال عن واحد منكم", "جوال واحد: أشّروا كلكم مع بعض. كل واحد بجواله: صوّتوا بالسر", "اللي عليه الأغلبية يطلع اسمه، وعليه يبرر"] },
  herd:  { name: "قطيعي", line: "لا تصير ذكي. اكتب اللي بيكتبه الكل.", who: "3 إلى 12 لاعب", steps: ["يطلع لكم شي واحد، مثل: فاكهة صيفية", "كل واحد يكتب جوابه بالسر", "أكبر مجموعة كتبت نفس الجواب لها 3 نقاط، واللي لحاله ما له شي"] },
  dare:  { name: "لو خيّروك", line: "واحد يختار، والباقي يحاولون يقرونه.", who: "2 إلى 12 لاعب", steps: ["واحد منكم يختار بين شيئين بالسر", "الباقي يخمّنون وش اختار", "عرفتوه؟ لكم نقطة. محد عرفه؟ له نقطتين"] },
};
export const KINDS = Object.keys(SHOW);
const PIC_NAMES = { anime: "أنمي", series: "مسلسلات", movies: "أفلام", games: "ألعاب", nature: "حيوانات", places: "معالم" };
// theme id → the world it is played in, and its name
const PLACE = { places: "geo", nature: "science", animals: "animals", tech: "tech", things: "brands", history: "hist", cars: "cars", old: "old", proverbs: "old", food: "food", sports: "fb", travel: "travel", survive: "survive", daily: "daily", ours: "ours", jobs: "daily", work: "tech", islam: "quran" };
export const worldOf = (kind, th) => { const w = DECKS[kind] ? PLACE[th] : th; return kind === "pic" || !WORLDS[w] ? null : w; }; // no world: the section's own look
export const secOf = (kind, th) => DECKS[kind] ? deckSec(th) : th;
export const themeName = (kind, th) => kind === "mafia" ? THEMES.find(t => t.id === th)?.name : kind === "fib" ? FIB_NAMES[th] : kind === "draw" ? DRAW_NAMES[th] : kind === "pic" ? PIC_NAMES[th] : DECKS[kind] ? deckName(th) : kind === "fame" && WIDE[th] ? WIDE[th] : GAMES[th]?.name;
// «مين الأشهر؟» sets whole works against each other too, one list for each of these sections.
const WIDE = { anime: "أشهر الأنميات", series: "أشهر المسلسلات", movies: "أشهر الأفلام", games: "أشهر الألعاب" };
export const themesOf = kind => kind === "mafia" ? THEMES.map(t => t.id) : kind === "fib" ? Object.keys(FIB_NAMES) : kind === "draw" ? Object.keys(DRAW_NAMES) : kind === "pic" ? Object.keys(PIC_NAMES) : DECKS[kind] || (kind === "fame" ? FAME_IDS.filter(id => WIDE[id] || GAMES[id]) : Object.values(GAMES).filter(g => WORKS.includes(g.cat) && (g.cat !== "islam" || kind === "bid") && !ALONE.includes(g.id)).map(g => g.id));
// The themes of a game inside one section, the wide list first.
export const themesIn = (kind, c) => themesOf(kind).filter(t => catOf(kind, t) === c).sort((a, b) => !!WIDE[b] - !!WIDE[a]);
const okTheme = (kind, th) => !!RULES[kind] && themesOf(kind).includes(th);
const cover = (k, s) => `img/cover/${k}${s ? "-s" : ""}.webp`;
const thumb = (kind, th) => DECKS[kind] ? C.pic(kind, th) : kind === "pic" || !GAMES[th] ? `img/cat/${th}.jpg?v=3` : `img/bg/${th}-th.jpg`;
const BEST = "oddo-best-", solos = kind => RULES[kind].min === 1;

// ---------- Leaving ----------
export function leaveTable() {
  clearInterval(beat); clearInterval(clock); document.body.classList.remove("held");
  if (S?.net) { const n = S.net; if (S.host) n.send("down", { t: "closed" }); else n.send("up", { t: "bye" }); setTimeout(() => n.close(), 400); }
  clearTimeout(S?.slow); S = null;
}

// ---------- Names ----------
const NAMES = "oddo-names";
function saved() { try { const n = JSON.parse(localStorage.getItem(NAMES)); if (Array.isArray(n)) return n.map(x => String(x).slice(0, 14)); } catch {} return profile().name ? [profile().name] : []; }
const nameRow = (v, i) => `<span class="nm"><input type="text" maxlength="14" value="${esc(v)}" placeholder="لاعب ${i + 1}" aria-label="اسم اللاعب ${i + 1}" autocomplete="off"><button type="button" class="nm-x" aria-label="احذف اللاعب ${i + 1}">${ICONS.x}</button></span>`;
function namesHTML(min) { const n = saved(), l = Array.from({ length: Math.max(min, n.length) }, (_, i) => n[i] || ""); return `<fieldset class="names"><legend>اللاعبين</legend><div class="names__in" id="names">${l.map(nameRow).join("")}</div><button class="link-btn" id="n-add" type="button">زيد لاعب</button></fieldset>${noteHTML()}`; }
function bindNames(min, max) {
  const box = $("#names"), read = () => [...box.querySelectorAll("input")].map(i => i.value.trim());
  const upd = () => { $("#n-add").hidden = box.children.length >= max; box.classList.toggle("few", box.children.length <= min); };
  const redraw = l => { box.innerHTML = l.map(nameRow).join(""); upd(); };
  if (box.children.length > max) redraw(read().slice(0, max));
  $("#n-add").onclick = () => { redraw([...read(), ""]); box.lastElementChild.querySelector("input").focus(); };
  box.onclick = e => { const x = e.target.closest(".nm-x"); if (!x || box.children.length <= min) return; const i = [...box.children].indexOf(x.parentElement); redraw(read().filter((_, k) => k !== i)); };
  upd();
  return () => { const seen = {}, t = read(); try { localStorage.setItem(NAMES, JSON.stringify(t)); } catch {} return t.map((v, i) => { v ||= `لاعب ${i + 1}`; seen[v] = (seen[v] || 0) + 1; return seen[v] > 1 ? `${v} ${seen[v]}` : v; }); };
}
const segs = (id, cur, list) => `<div class="segs" id="${id}" role="group">${list.map(([v, t, s, off]) => `<button type="button" class="seg2" data-v="${v}" aria-pressed="${v === cur}"${off ? " disabled" : ""}><b>${t}</b><small>${s}</small></button>`).join("")}</div>`;
const meHTML = () => `<label class="onename"><span>اسمك</span><input type="text" id="my" maxlength="14" value="${esc(profile().name || "")}" placeholder="وش يسمونك؟" autocomplete="off"></label>${noteHTML()}`;
function myName() { const n = cleanName($("#my")?.value || "").slice(0, 14); if (n) { try { setName(n); } catch {} } return n || profile().name || "ضيف"; }

// ---------- One game, from its page: where do you play? ----------
let where = "one";
export const playAs = n => { if (n) where = n === 1 ? "solo" : where === "solo" ? "one" : where; }; // what the front was told
const LAST_GAME = "oddo-last-game";
export function startScreen(kind, theme, solo) {
  const alone = !solo && solos(kind); if (alone) solo = () => { S = { local: true, solo: true, jam: false, T: newTable([{ id: "p0", name: profile().name || "أنت" }], true) }; run(kind, theme); };
  leaveTable(); const R = RULES[kind], m = SHOW[kind], M = kind === "mafia" ? THEMES.find(t => t.id === theme) : null, w = worldOf(kind, theme);
  if (w) { C.applyTheme(w); loadFaces(WORLDS[w]); } else { C.applyTheme("hub"); document.body.dataset.sec = secOf(kind, theme); }
  C.hud.innerHTML = ""; C.setScreen("party"); C.toTop(); if (R.near && where === "net") where = "one";
  if (!solo && where === "solo") where = "one"; if (!canOnline() && where === "net") where = "one";
  const list = [...(solo ? [["solo", "لحالك", "تكسر رقمك"]] : []), ["one", "جوال واحد", "يلف عليكم"], ...(R.near ? [] : [["net", "كل واحد بجواله", canOnline() ? "أونلاين برمز" : "يحتاج اتصال", !canOnline()]])];
  const eg = kind === "pic" && any(PICS.filter(p => p.cat === theme));
  C.app.innerHTML = `<section class="sheet home party pop${w ? "" : " cat-page plainp"}"${w ? "" : ` data-sec="${secOf(kind, theme)}"`}><div class="paper" ${w ? attr(w) : ""}>${eg ? `<div class="lens lens--eg"><img src="img/pic/${encodeURIComponent(eg.f)}.webp" alt="" style="transform-origin:${eg.at}"></div>` : w ? "" : `<img class="in-pic" src="${C.pic(kind, theme)}" alt="">`}<div class="home-head"><h1>${M ? M.ask : `${m.name}${m.name.endsWith("؟") ? "" : ":"} ${esc(themeName(kind, theme))}`}</h1>
    ${M ? `<p class="lead how-line">${M.rule ? `خاصية هالثيم: ${M.ruleText}` : M.how}</p>` : ""}<ol class="steps">${m.steps.map(s => `<li>${s}</li>`).join("")}</ol>${""}</div>
    ${segs("where", where, list)}<div id="who"></div>
    <div class="actions"><button class="link-btn" id="p-back" type="button">رجوع</button>${btn("go", "يلا")}</div></div></section>`;
  let names;
  const put = () => { $("#who").innerHTML = where === "solo" ? noteHTML() : where === "net" ? `${meHTML()}<p class="hint">نفتح لك غرفة، وترسل رمزها لربعك.</p>` : namesHTML(Math.max(2, R.min)); names = where === "one" ? bindNames(Math.max(2, R.min), R.max) : null; };
  put();
  $$("#where .seg2").forEach(b => b.onclick = () => { where = b.dataset.v; sfx("click"); $$("#where .seg2").forEach(x => x.setAttribute("aria-pressed", x === b)); put(); });
  $("#p-back").onclick = C.back;
  $("#go").onclick = () => {
    try { localStorage.setItem(LAST_GAME, `${kind}:${theme}`); } catch {}
    if (where === "solo") return solo();
    if (where === "net") return hostRoom(myName(), { kind, theme }, false);
    S = { local: true, jam: false, T: newTable(names().map((name, i) => ({ id: "p" + i, name })), true) }; run(kind, theme);
  };
}

// ---------- The gathering ----------
export function jamScreen(code = "", err = "") {
  leaveTable(); mix.kinds = []; mix.cats = []; mix.works = []; C.applyTheme("hub"); delete document.body.dataset.sec; delete document.body.dataset.in; document.body.dataset.mode = "jam"; C.hud.innerHTML = ""; C.setScreen("party"); C.toTop();
  let w = code || (canOnline() && innerWidth < 700) ? "net" : "one"; if (!canOnline()) w = "one";
  C.app.innerHTML = `<section class="jam"><div class="jam__h"><img class="cut" src="${cover("jam")}" alt=""><div><h1>جَمعة</h1><p class="lead">اجتمعوا مرة وحدة، واختاروا ألعابكم وأقسامكم. نقاطكم تتجمع لين آخر السهرة.</p></div></div>
    <div class="jam__go">${err ? `<p class="warn" role="alert">${esc(err)}</p>` : ""}${segs("where", w, [["one", "جوال واحد", "يلف عليكم"], ["net", "كل واحد بجواله", canOnline() ? "أونلاين برمز" : "يحتاج اتصال", !canOnline()]])}<div id="who"></div></div></section>`;
  const put = () => {
    if (w === "one") { $("#who").innerHTML = `${namesHTML(2)}<div class="actions">${btn("go", "اختاروا الألعاب")}</div>`; const names = bindNames(2, 12); $("#go").onclick = () => { S = { local: true, jam: true, T: newTable(names().map((name, i) => ({ id: "p" + i, name })), true), pre: null }; shelf(); }; }
    else { $("#who").innerHTML = `${meHTML()}<form class="joinrow" id="join"><label><span>عندك رمز؟</span><input type="text" id="code" maxlength="${CODE_LEN + 2}" value="${esc(code)}" placeholder="ABC234" autocapitalize="characters" autocomplete="off" spellcheck="false" dir="ltr"></label><button class="btn lg" type="submit">ادخل</button></form><p class="warn" id="jmsg" aria-live="polite"></p><div class="actions">${btn("go", "افتح غرفة جديدة", "")}</div>`;
      $("#go").onclick = () => hostRoom(myName(), null, true);
      $("#join").onsubmit = e => { e.preventDefault(); const c = cleanCode($("#code").value); if (!validCode(c)) { $("#jmsg").textContent = `الرمز ${CODE_LEN} حروف وأرقام.`; return; } joinRoom(c, myName()); }; }
  };
  put(); $$("#where .seg2").forEach(b => b.onclick = () => { w = b.dataset.v; sfx("click"); $$("#where .seg2").forEach(x => x.setAttribute("aria-pressed", x === b)); put(); });
}
// What tonight is made of: the games, the sections their questions come from, the works inside them if anyone cares, and how many games.
// Every gathering starts with nothing chosen: a choice left over from another night would play things nobody asked for.
const mix = { kinds: [], cats: [], works: [], n: 5 };
const OTHER = Object.assign(Object.fromEntries(Object.entries(DECKS).map(([k, l]) => [k, Object.fromEntries(l.map(t => [t, deckCat(t)]))])), { fib: { animals: "nature", hist: "history", food: "food", geo: "places", tech: "tech", anime: "anime", movies: "movies", games: "games", sports: "sports", ours: "ours" }, draw: { animals: "nature", food: "food", geo: "places", disney: "movies", ours: "ours", anime: "anime", games: "games", sports: "sports", tech: "tech", cars: "cars", old: "old" } });
// The section a theme belongs to; "" for a mafia table that belongs to none (a family dinner).
export const catOf = (k, t) => { const c = OTHER[k] ? OTHER[k][t] : k === "pic" || (k === "fame" && WIDE[t]) ? t : GAMES[t]?.cat; return WORKS.includes(c) ? c : ""; };
const picNames = (c, works) => new Set(PICS.filter(p => p.cat === c && (!works.length || works.includes(p.work))).map(p => p.name)).size;
// Only what was chosen. Once works are picked in a section, a theme about the section as a whole no longer fits, and the
// pictures need three of the picked works to have something to choose between. A mafia night that finds none of its own
// tables among the choices is played at a plain one, so the game that was asked for still happens.
export function mixThemes(k, m = mix) {
  const at = m.works.map(w => GAMES[w].cat), all = themesOf(k);
  const l = all.filter(t => { const c = catOf(k, t); if (!c || !m.cats.includes(c)) return false; if (!at.includes(c)) return true; return k === "pic" ? picNames(c, m.works.filter(w => GAMES[w].cat === c)) >= 3 : m.works.includes(t); });
  return l.length || k !== "mafia" || !m.cats.length ? l : ["ours", "web"].filter(t => all.includes(t));
}
const fits = (k, n) => n >= RULES[k].min && n <= RULES[k].max;
// The evening: every chosen game comes round before one repeats, and the chosen sections take turns.
export function planOf(m, n, rnd = Math.random) {
  const ks = m.kinds.filter(k => fits(k, n) && mixThemes(k, m).length), plan = [], seen = {}; let bag = [];
  const mixed = l => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  while (ks.length && plan.length < m.n) {
    if (!bag.length) { bag = mixed(ks); if (bag.length > 1 && bag[0] === plan.at(-1)?.kind) bag.push(bag.shift()); }
    const kind = bag.shift(), used = t => plan.filter(p => p.theme === t).length * 9 + (seen[catOf(kind, t)] || 0) + (catOf(kind, t) ? 0 : .5);
    const theme = mixed(mixThemes(kind, m)).sort((a, b) => used(a) - used(b))[0]; const c = catOf(kind, theme); seen[c] = (seen[c] || 0) + 1; plan.push({ kind, theme });
  }
  return plan;
}
const nextAt = () => { const n = people(S.T).length; for (let i = S.step + 1; i < S.plan.length; i++) if (fits(S.plan[i].kind, n)) return i; return -1; };
const turnOf = () => { if (!S.plan) return null; const i = nextAt(); return [S.step + 1, S.plan.length, i < 0 ? "" : `${SHOW[S.plan[i].kind].name}، ${themeName(S.plan[i].kind, S.plan[i].theme)}`]; };
const people = T => T.ps.filter(p => p.on);
const medals = ps => ps.slice().sort((a, b) => b.score - a.score);
// Between games: who is here, the score so far, and the next game.
let cat = "anime";
function shelf() {
  if (S.jam && (S.local || S.host)) return planner();
  if (!S.local && !S.host && !S.pre) return lobby();
  const T = S.T, guest = !S.local && !S.host, ps = guest ? S.ps : people(T), pre = S.pre || (S.pre = { kind: "mafia", theme: "ours" }), m = SHOW[pre.kind], R = RULES[pre.kind], n = ps.length, few = n < R.min, y = scrollY;
  if (S.at !== "shelf") { C.toTop(); clearInterval(clock); }
  document.body.classList.remove("held"); C.applyTheme("hub"); delete document.body.dataset.sec; delete document.body.dataset.in; document.body.dataset.mode = pre.kind; C.setScreen("party");
  const cats = CATS.filter(c => themesIn(pre.kind, c[0]).length), byWork = !["mafia", "fib", "draw", "pic"].includes(pre.kind) && !DECKS[pre.kind]; if (byWork) cat = catOf(pre.kind, pre.theme) || cat;
  const list = byWork ? themesIn(pre.kind, cat) : themesOf(pre.kind);
  C.app.innerHTML = `<section class="lounge">
    ${S.local ? "" : `<div class="room-code"><span>رمز الغرفة</span><b dir="ltr" lang="en">${S.code}</b><button class="btn ghost" id="copy" type="button">${ICONS.copy}<span>انسخ الرابط</span></button></div>`}
    <ul class="seats" aria-label="اللاعبين">${medals(ps).map((p, i, a) => `<li class="${p.score && p.score === a[0].score ? "first" : ""}"><b>${esc(p.name)}</b><span>${p.score || 0}</span></li>`).join("")}</ul>
    <div class="next"><img class="cut" src="${cover(pre.kind)}" alt=""><div class="next__t"><h1>${m.name}</h1><p class="lead">${m.line}</p><p class="next__th">${esc(themeName(pre.kind, pre.theme) || "")}</p>
      ${guest ? `<p class="hint">المضيف يختار اللعبة ويبدأ.</p>` : `${few ? `<p class="hint">${S.local ? `تحتاج ${R.min} لاعبين على الأقل.` : `ننتظر ${R.min - n === 1 ? "لاعب واحد" : `${R.min - n} لاعبين`} زيادة.`}</p>` : n > R.max ? `<p class="hint">حدها ${R.max} لاعب.</p>` : ""}<button class="btn lg" id="go" type="button"${few || n > R.max ? " disabled" : ""}>ابدأوا${ICONS.forward}</button>`}</div></div>
    ${guest ? "" : `${rail(pre.kind, S.local ? KINDS : KINDS.filter(k => !RULES[k].near))}
    ${byWork ? `<div class="chips" role="group" aria-label="القسم">${cats.map(([c, l]) => `<button type="button" class="chipb" data-cat="${c}" aria-pressed="${c === cat}">${l}</button>`).join("")}</div>` : ""}
    <div class="picker" role="group" aria-label="الثيم">${list.map(t => `<button type="button" class="th" data-th="${t}" aria-pressed="${t === pre.theme}"><img src="${thumb(pre.kind, t)}" alt="" loading="lazy"><b>${esc(themeName(pre.kind, t))}</b></button>`).join("")}</div>`}
  </section>`;
  const same = S.at === "shelf"; S.at = "shelf"; if (same) scrollTo(0, y);
  $("#copy")?.addEventListener("click", async e => { const u = `${location.origin}${location.pathname}#j=${S.code}`; let ok = true; try { await navigator.clipboard.writeText(u); } catch { ok = false; } const s = e.currentTarget?.querySelector("span") || $("#copy span"); if (s) s.textContent = ok ? "انتسخ" : S.code; });
  if (guest) return;
  const set = p => { S.pre = p; sfx("click"); shelf(); push(); };
  bindRail(k => { const th = themesOf(k); set({ kind: k, theme: th.includes(S.pre.theme) ? S.pre.theme : any(th) }); });
  $$(".chipb").forEach(b => b.onclick = () => { cat = b.dataset.cat; set({ kind: pre.kind, theme: themesIn(pre.kind, cat)[0] }); });
  $$(".th").forEach(b => b.onclick = () => set({ kind: pre.kind, theme: b.dataset.th }));
  $("#go").onclick = () => run(S.pre.kind, S.pre.theme);
}
const codeHTML = () => S.local ? "" : `<div class="room-code"><span>رمز الغرفة</span><b dir="ltr" lang="en">${S.code}</b><button class="btn ghost" id="copy" type="button">${ICONS.copy}<span>انسخ الرابط</span></button></div>`;
const seatsHTML = ps => `<ul class="seats" aria-label="اللاعبين">${medals(ps).map((p, i, a) => `<li class="${p.score && p.score === a[0].score ? "first" : ""}"><b>${esc(p.name)}</b><span>${p.score || 0}</span></li>`).join("")}</ul>`;
const wireCopy = () => $("#copy")?.addEventListener("click", async () => { let ok = true; try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}#j=${S.code}`); } catch { ok = false; } const s = $("#copy span"); if (s) s.textContent = ok ? "انتسخ" : S.code; });
function hall() { if (S.at !== "shelf") { C.toTop(); clearInterval(clock); } document.body.classList.remove("held"); C.applyTheme("hub"); delete document.body.dataset.sec; delete document.body.dataset.in; document.body.dataset.mode = "jam"; C.setScreen("party"); }
// A guest, while the host is choosing.
function lobby() { hall(); C.app.innerHTML = `<section class="lounge">${codeHTML()}${seatsHTML(S.ps)}<div class="next"><img class="cut" src="${cover("jam")}" alt=""><div class="next__t"><h1>جَمعة</h1><p class="lead">المضيف يختار الألعاب والأقسام، وتبدأون سوا.</p></div></div></section>`; S.at = "shelf"; wireCopy(); }
// The host of a gathering: which games, from which sections, and how many.
function planner() {
  const ps = people(S.T), n = ps.length, y = scrollY, same = S.at === "shelf"; hall();
  const cats = CATS.filter(c => WORKS.includes(c[0])), can = KINDS.filter(k => fits(k, n) && (S.local || !RULES[k].near)), picked = mix.kinds.filter(k => can.includes(k));
  const empty = mix.cats.length ? picked.filter(k => !mixThemes(k).length) : [], ok = picked.length > empty.length && mix.cats.length && n > 1;
  const say = n < 2 ? "ننتظر لاعب ثاني يدخل." : !picked.length ? "اختاروا لعبة وحدة على الأقل." : !mix.cats.length ? "اختاروا قسم واحد على الأقل." : empty.length ? `نتخطى ${empty.map(k => `«${SHOW[k].name}»`).join(" و")}${empty.length === 1 && empty[0] === "pic" && mix.works.length ? "، تبيلها 3 أعمال من نفس القسم." : "، ما لها شي هنا."}` : "";
  const got = mix.cats.map(c => { const w = mix.works.filter(x => GAMES[x].cat === c); return w.length ? w.map(x => GAMES[x].name).join("، ") : `${CATS.find(x => x[0] === c)[1]} كلها`; }).join("، ");
  const deep = cats.filter(([c]) => mix.cats.includes(c) && Object.values(GAMES).filter(g => g.cat === c).length > 1);
  const all = (id, on) => `<button class="link-btn" id="${id}" type="button">${on ? "شيل الكل" : "اختر الكل"}</button>`;
  C.app.innerHTML = `<section class="lounge plan">${codeHTML()}${seatsHTML(ps)}
    <div class="plan__h"><h1>وش نلعب؟</h1><p class="lead">اختاروا الألعاب والأقسام اللي تبونها، وحنا نخلطها لكم لعبة ورا لعبة.</p></div>
    <div class="plan__b"><div class="plan__t"><h2>الألعاب</h2>${all("all-k", can.every(k => mix.kinds.includes(k)))}</div>
      <div class="kinds" role="group" aria-label="الألعاب">${KINDS.map(k => `<button type="button" class="kd" data-k="${k}" aria-pressed="${picked.includes(k)}"${can.includes(k) ? "" : " disabled"}><img class="cut" src="${cover(k, 1)}" alt=""><b>${SHOW[k].name}</b>${can.includes(k) ? "" : `<small>${!S.local && RULES[k].near ? "لازم تكونون سوا" : n < RULES[k].min ? `من ${RULES[k].min} لاعبين` : `حدها ${RULES[k].max}`}</small>`}</button>`).join("")}</div></div>
    <div class="plan__b"><div class="plan__t"><h2>الأقسام</h2>${all("all-c", cats.every(c => mix.cats.includes(c[0])))}</div>
      <div class="picker" role="group" aria-label="الأقسام">${cats.map(([c, l]) => `<button type="button" class="th" data-c="${c}" aria-pressed="${mix.cats.includes(c)}"><img src="img/cat/${c}-sm.jpg?v=3" alt=""><b>${l}</b></button>`).join("")}</div>
      ${deep.map(([c, l]) => { const g = Object.values(GAMES).filter(g => g.cat === c), some = g.some(x => mix.works.includes(x.id)); return `<div class="works"><h3>${l}: ${some ? "اللي اخترتوه بس" : "كلها، أو اختاروا منها"}</h3><div class="chips" role="group" aria-label="${l}">${g.map(x => `<button type="button" class="chipb" data-w="${x.id}" aria-pressed="${mix.works.includes(x.id)}">${esc(x.name)}</button>`).join("")}</div></div>`; }).join("")}</div>
    <div class="plan__b"><h2>كم لعبة؟</h2>${segs("count", String(mix.n), [["3", "3 ألعاب", "سريعة"], ["5", "5 ألعاب", "وسط"], ["8", "8 ألعاب", "سهرة طويلة"]])}</div>
    <div class="plan__go"><p class="hint" aria-live="polite">${ok ? `راح يجيكم من: ${esc(got)}. ` : ""}${say}</p><button class="btn lg" id="go" type="button"${ok ? "" : " disabled"}>ابدأوا${ICONS.forward}</button></div></section>`;
  S.at = "shelf"; if (same) scrollTo(0, y); wireCopy();
  const redo = sel => { mix.works = mix.works.filter(w => mix.cats.includes(GAMES[w].cat)); sfx("click"); planner(); $(sel)?.focus({ preventScroll: true }); };
  const flip = (l, x) => { const i = l.indexOf(x); i < 0 ? l.push(x) : l.splice(i, 1); };
  $$(".kd").forEach(b => b.onclick = () => { flip(mix.kinds, b.dataset.k); redo(`.kd[data-k=${b.dataset.k}]`); });
  $$(".th").forEach(b => b.onclick = () => { flip(mix.cats, b.dataset.c); redo(`.th[data-c=${b.dataset.c}]`); });
  $$(".chipb").forEach(b => b.onclick = () => { flip(mix.works, b.dataset.w); redo(`.chipb[data-w="${b.dataset.w}"]`); });
  $("#all-k").onclick = () => { mix.kinds = can.every(k => mix.kinds.includes(k)) ? [] : [...can]; redo("#all-k"); };
  $("#all-c").onclick = () => { mix.cats = cats.every(c => mix.cats.includes(c[0])) ? [] : cats.map(c => c[0]); redo("#all-c"); };
  $$("#count .seg2").forEach(b => b.onclick = () => { mix.n = +b.dataset.v; redo(`#count [data-v="${b.dataset.v}"]`); });
  $("#go").onclick = () => { const plan = planOf(mix, people(S.T).length); if (!plan.length) return; $("#go").disabled = true; S.plan = plan; S.step = 0; S.T.only = [...mix.works]; run(plan[0].kind, plan[0].theme); };
}
// All the games in one row of things: used on the front and in the gathering.
export const rail = (cur, l = KINDS) => `<nav class="rail" aria-label="الألعاب">${l.map(k => `<button type="button" class="rl" data-k="${k}" aria-pressed="${k === cur}"><img class="cut" src="${cover(k, 1)}" alt=""><span>${SHOW[k].name}</span></button>`).join("")}</nav>`;
export const bindRail = go => $$(".rl").forEach(b => b.onclick = e => go(b.dataset.k, e));

// ---------- Playing ----------
async function run(kind, theme) {
  const s = S; $("#go") && ($("#go").disabled = true); S.pre = { kind, theme }; S.open = null; S.sig = "";
  await begin(S.T, kind, theme); if (S !== s) return;
  sfx("horn"); clearInterval(beat); beat = setInterval(() => { if (!S) return clearInterval(beat); if (S.host) sweep(); if (tick(S.T)) after(); }, 400);
  S.at = "game"; after();
}
// Answers the table agreed on, though the bank does not have them: kept for review.
const pass = T => { for (const [th, q, w] of T?.flags?.splice(0) || []) report(th, q, [w]).catch(() => {}); };
function after() { if (!S) return; if (S.T) pass(S.T); S.local ? localStep() : (push(), paint(view(S.T, S.me))); }
const VOTE = "دورك تصوّت. صوتك سري.";
const noteOf = T => (T.kind === "mafia" && T.g.phase === "day") || (T.kind === "out" && T.g.phase === "vote") ? VOTE : T.kind === "fib" && T.g.phase === "pick" ? "دورك تختار الصدق." : NOTE[T.kind];
const NOTE = { mafia: "لا أحد يطالع معك.", out: "لا أحد يطالع معك.", who: "حطه على جبهتك، والشاشة عليهم. الوقت يبدأ من ضغطتك.", fib: "لا أحد يطالع معك.", draw: "أنت اللي ترسم. اختر كلمتك لحالك، وبعدها تختفي ويشوفون الرسمة بس.", mute: "أنت اللي تمثّل. الكلمة لك لحالك.", taboo: "أنت اللي تشرح. واحد من اللي ما يخمّنون يراقب الكلمات الممنوعة معك.", herd: "اكتب جوابك ولا تورّيه أحد.", dare: "اختر بالسر، وبعدها حط الجوال قدامهم." };
function localStep() {
  const T = S.T, id = need(T)[0];
  if (id && secret(T)) {
    if (S.open !== id) { S.open = null; if (S.passing === id) return; S.passing = id; clearInterval(clock); C.toTop(); world(T.kind, T.theme); S.sig = "";
      C.app.innerHTML = `<section class="sheet home party pop is-pass${worldOf(T.kind, T.theme) ? "" : " cat-page plainp"}"${worldOf(T.kind, T.theme) ? "" : ` data-sec="${secOf(T.kind, T.theme)}"`}><div class="paper" ${worldOf(T.kind, T.theme) ? attr(worldOf(T.kind, T.theme)) : ""}><div class="pass"><p class="lead">عط الجوال</p><h1>${esc(T.ps.find(p => p.id === id).name)}</h1><p class="lead">${noteOf(T)}</p>${btn("mine", "أنا، وريني")}</div></div></section>`;
      $("#mine").onclick = () => { sfx("click"); S.passing = null; S.open = id; act(T, id, "open"); localStep(); }; return; }
    S.passing = null; return paint(view(T, id), id);
  }
  S.open = S.passing = null; paint(view(T, id || null), id || null);
}
function send(a, v) {
  if (!S) return;
  if (isEn() && typeof v === "string") v = inEnglish(a, v);
  if (S.local) { act(S.T, S.actor ?? null, a, v); after(); }
  else if (S.host) { act(S.T, S.me, a, v); after(); }
  else { S.pend = { t: "act", a, v, n: ++S.n }; S.net.send("up", S.pend); }
}
// Typed in English. Where the game waits for one word, it goes out as the Arabic word it stands for, so it is the same word for everybody;
// and a clue that says the word itself (or a forbidden one) is caught in English too.
function inEnglish(a, v) {
  const { kind } = S.local || S.host ? S.T : S.game || {}, see = S.last || {}, plain = s => norm(tr(s) || "");
  if (["say", "hint"].includes(a) && ["out", "who", "mute", "taboo"].includes(kind)) { const x = norm(v), hit = [see.h, see.peek, see.text, ...(see.ban || [])].find(w => w && w.length < 26 && plain(w).length > 2 && !/[؟?]$/.test(w) && x.includes(plain(w))); if (hit && !/خمّن/.test(see.inp?.ph || "")) return hit; }
  return a === "say" && ["who", "mute", "taboo", "draw", "herd", "fib"].includes(kind) || a === "guess" ? toArabic(v) : v;
}
function world(kind, theme) { playing(kind); const w = worldOf(kind, theme); if (w) { if (document.body.dataset.game !== w) { C.applyTheme(w); loadFaces(WORLDS[w]); } } else { C.applyTheme("hub"); document.body.dataset.sec = secOf(kind, theme); } C.hud.innerHTML = ""; C.setScreen("party"); }

// ---------- One player's screen, from what the rules say ----------
const headOf = (id, win) => { const W = WORLDS[id]; if (!W) return ""; const h = win ? W.hit : W.miss; return typeof h === "function" ? h("legendary") : h; };
const docHTML = (d, w) => w ? `<article class="result-banner bounty ok" ${attr(w)} data-doc="poster" style="--move:m-${WORLDS[w].move}"><span class="by-head">${esc(headOf(w, d.win))}</span><span class="ans${d.big.length > 14 ? " long" : ""}">${esc(d.big)}</span><span class="sub">${esc(d.sub)}</span></article>` : `<div class="plain-win"><h1>${esc(d.big)}</h1><p class="lead">${esc(d.sub)}</p></div>`;
const listHTML = l => `<ul class="who-was">${l.map(([a, b, w]) => `<li class="${w ? "won" : ""}"><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ul>`;
const Z = [6, 4.4, 3, 1.9, 1], PEEK = "نسيت الكلمة؟ اضغط مطوّل";
// A section with no world of its own still shows its picture while it is played (one for the whole round).
let shot = [];
function scene(kind, theme) { const k = kind + theme; if (shot[0] !== k || shot[2] !== S?.T?.g?.ps) shot = [k, C.pic(kind, theme), S?.T?.g?.ps]; return shot[1]; }
function paint(v, actor) {
  if (!S || !v) return; S.actor = actor; S.at = "game";
  const { kind, theme } = S.local || S.host ? S.T : S.game, w = worldOf(kind, theme), { left, ...rest } = v, sig = JSON.stringify([kind, theme, rest]), due = left != null ? Date.now() + left : v.sum ? 0 : 0;
  if (sig === S.sig) { if (due) S.due = due; return; }
  const old = S.last || {}, fresh = old.h !== v.h || old.end !== v.end || !!old.fore !== !!v.fore || !!old.pic !== !!v.pic, inp = $("#say"), typed = inp && !fresh ? inp.value : "", foc = document.activeElement === inp, chat = $("#chat-in"), ctext = chat?.value || "", cfoc = chat && document.activeElement === chat, sel = $(".pick[aria-pressed=true]")?.dataset.v;
  // the picture and the drawing stay where they are: only what is around them changes
  if (v.pic && old.pic?.f === v.pic.f && $(".lens img")) $(".lens img").style.transform = `scale(${Z[v.pic.step]})`;
  S.sig = sig; S.last = v; if (left == null && !v.sum) S.due = 0; else if (due) S.due = due; else if (v.sum && fresh) S.due = Date.now() + v.sum * 1000;
  const y = scrollY; world(kind, theme); document.body.classList.toggle("held", !!v.fore);
  if (fresh) { if (v.boom || v.tone === "bad") sfx("lose"); else if (v.end) sfx("win"); else if (v.doc) sfx("rare"); }
  if (v.warn && v.warn !== old.warn) sfx("wrong"); if (v.hit != null && old.hit == null) sfx(v.hit ? "correct" : "wrong");
  const keep = v.pad && old.pad && !fresh ? $(".pad") : v.pic && old.pic?.f === v.pic.f ? $(".lens") : null;
  const H = v.end ? "" : `${v.lead || v.left != null || S.due ? `<div class="talk"><p class="lead">${esc(v.lead || "")}</p>${S.due && !v.fore ? `<b class="clock" id="clock" role="timer"></b>` : ""}</div>` : ""}`;
  const told = v.opts && "right" in v.opts, optList = v.opts && v.opts.list.map(([x, t]) => `<button type="button" class="pick${told ? x === v.opts.right ? " yes" : x === v.opts.mine ? " no" : "" : ""}" data-v="${esc(x)}" aria-pressed="false"${told ? " disabled" : ""}>${esc(t)}</button>`).join("");
  const body = `
    ${v.doc && w ? "" : ""}${v.fuse ? `<div class="fuse" aria-hidden="true"><img class="cut" src="${cover("bomb")}" alt=""></div>` : ""}
    ${H}${v.emo ? `<p class="emo" role="img" aria-label="إيموجي">${esc(v.emo)}</p>` : ""}${v.h ? `<h1 class="${v.ask || v.h.length > 34 ? "ask" : ""}">${esc(v.h)}</h1>` : ""}${v.text ? `<p class="lead">${esc(v.text)}</p>` : ""}
    ${v.bar ? `<div class="bar" role="img" aria-label="${v.bar.log.length} من ${v.bar.n}">${Array.from({ length: v.bar.n }, (_, i) => `<i class="${v.bar.log[i] === true ? "y" : v.bar.log[i] === false ? "n" : ""}"></i>`).join("")}</div>` : ""}
    ${v.price ? `<p class="price"><b>${esc(v.price[0])}</b><span>${esc(v.price[1])}</span></p>` : ""}
    ${v.pic ? `<div class="slot" data-s="pic"></div>` : ""}${v.pad ? `<div class="slot" data-s="pad"></div>` : ""}
    ${v.peek ? `<button class="peek" id="peek" type="button">${PEEK}</button>` : ""}
    ${v.mates ? `<p class="mates">${esc(v.mates)}</p>` : ""}
    ${v.clues?.length ? `<ul class="clues">${v.clues.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
    ${v.ban ? `<ul class="ban" aria-label="كلمات ممنوعة">${v.ban.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${v.open ? `<ul class="open">${v.open.map(x => `<li class="${x ? "" : "shut"}">${x ? esc(x) : "؟"}</li>`).join("")}</ul>` : ""}
    ${v.sort ? `<ol class="sort${v.sort.l[0].length > 2 ? " told" : ""}" id="sort">${v.sort.l.map(([i, t, why, ok], k) => why != null ? `<li class="${ok == null ? "" : ok ? "y" : "n"}"><b>${k + 1}</b><span>${esc(t)}</span><small>${esc(why)}</small></li>` : `<li><button type="button" data-o="${i}"${v.sort.can ? "" : " disabled"}><b></b><span>${esc(t)}</span></button></li>`).join("")}</ol>` : ""}
    ${v.duel ? `<div class="versus">${v.duel.a.map((a, i) => { const p = v.duel.pct, top = p && Math.max(...p); return `<button type="button" class="vs${v.duel.mine === i ? " mine" : ""}${p ? (p[i] === top ? " more" : " less") : ""}" data-i="${i}"${v.duel.can ? "" : " disabled"}><b>${esc(a)}</b>${p ? `<span class="vs-bar"><i style="transform:scaleX(${p[i] / top})"></i></span><span class="vs-pct">${esc(v.duel.num[i])}</span>${v.duel.by ? `<small>${esc(v.duel.by[i])}</small>` : ""}` : ""}</button>`; }).join("")}</div>` : ""}
    ${v.say ? `<ul class="talks">${v.say.map(([n, t]) => `<li><b>${esc(n)}</b> ${esc(t)}</li>`).join("") || (v.empty ? `<li class="mut">${esc(v.empty)}</li>` : "")}</ul>` : ""}
    ${v.chips?.length ? `<p class="said">${v.chips.map(c => `<span>${esc(c)}</span>`).join("")}</p>` : ""}
    <p class="warn" aria-live="polite">${esc(v.warn || "")}</p>
    ${v.inp ? `<form class="sayrow" id="sf"><input type="text" id="say" maxlength="40"${v.inp.num ? ` inputmode="numeric"` : ""} placeholder="${esc(v.inp.ph)}" aria-label="${esc(v.inp.ph)}" autocomplete="off" enterkeyhint="send"><button class="btn lg" type="submit" aria-label="أرسل">${ICONS.send}</button></form>` : ""}
    ${v.opts ? `${v.opts.title ? `<h3>${esc(v.opts.title)}</h3>` : ""}<div class="picks${v.opts.list.some(o => String(o[1]).length > 16) ? " wide" : ""}" role="group">${optList}</div>${v.opts.sw ? `<label class="switch"><span class="grow">${esc(v.opts.sw)}</span><input type="checkbox" id="sw"><span class="track"></span></label>` : ""}` : ""}
    ${v.hearts ? `<ul class="hearts">${v.hearts.map(([n, l, m, on]) => `<li class="${on ? "on" : ""}${l ? "" : " dead"}"><b>${esc(n)}</b><span role="img" aria-label="${l} من ${m}">${Array.from({ length: m }, (_, i) => `<i class="${i < l ? "" : "off"}"></i>`).join("")}</span></li>`).join("")}</ul>` : ""}
    ${v.list && !v.end ? listHTML(v.list) : ""}
    ${v.wait?.length ? `<p class="hint">ننتظر ${esc(v.wait.slice(0, 4).join("، "))}${v.wait.length > 4 ? ` و${v.wait.length - 4} غيرهم` : ""}</p>` : ""}
    ${v.chat ? `<div class="chat"><ul class="talks" id="chat">${v.chat.map(([n, t]) => `<li><b>${esc(n)}</b> ${esc(t)}</li>`).join("") || `<li class="mut">اكتبوا هنا، أو تكلموا بالمكالمة.</li>`}</ul>${v.talk ? `<form class="sayrow" id="cf"><input type="text" id="chat-in" maxlength="120" placeholder="قل شي" aria-label="رسالة للكل" autocomplete="off"><button class="btn" type="submit" aria-label="أرسل">${ICONS.send}</button></form>` : ""}</div>` : ""}
    ${v.note ? `<p class="hint">${esc(v.note)}</p>` : ""}
    ${v.btns?.length || v.next || v.opts?.go || v.opts?.alt || v.sort?.can ? `<div class="actions">${v.opts?.alt ? `<button class="link-btn" id="alt" type="button">${esc(v.opts.alt[1])}</button>` : ""}${(v.btns || []).map(([a, l, main]) => `<button class="${main ? "btn lg" : "link-btn"}" data-a="${a}" type="button">${esc(l)}</button>`).join("")}${v.opts?.go ? `<button class="btn lg" id="ok" type="button" disabled>${esc(v.opts.go)}${ICONS.forward}</button>` : ""}${v.sort?.can ? `<button class="btn lg" id="s-ok" type="button" disabled>ثبّت الترتيب${ICONS.forward}</button>` : ""}${v.next ? `<button class="btn lg" id="next" type="button">${esc(v.next)}${ICONS.forward}</button>` : ""}</div>` : ""}`;
  const sc = v.end ? endHTML(v) : "", d = v.doc ? docHTML(v.doc, w) : "", pop = fresh ? " pop" : "";
  if (keep) keep.remove();
  if (v.fore) C.app.innerHTML = `<section class="forehead paper" ${attr(w)}><div class="fh-top"><b class="clock" id="clock" role="timer"></b><span>عرف ${v.got}</span></div><div class="bar">${Array.from({ length: v.bar.n }, (_, i) => `<i class="${v.bar.log[i] === true ? "y" : v.bar.log[i] === false ? "n" : ""}"></i>`).join("")}</div><p class="fh-topic">${esc(v.text)}</p><h1 style="--len:${Math.max(4, ...tr(v.h).split(" ").map(x => x.length + (isEn() ? 1 : 0)))}">${esc(v.h)}</h1><div class="fh-go">${v.btns.map(([a, l, m]) => `<button class="btn lg${m ? "" : " ghost"}" data-a="${a}" type="button">${esc(l)}</button>`).join("")}</div></section>`;
  else C.app.innerHTML = `<section class="sheet home party${pop}${w ? "" : " cat-page plainp"}"${w ? "" : ` data-sec="${secOf(kind, theme)}"`}>${d}${w || v.pic || v.end ? "" : `<img class="in-pic at-play" src="${scene(kind, theme)}" alt="">`}<div class="paper${v.center ? " center" : ""}${v.pad ? " haspad" : ""}" ${w ? attr(w) : ""} data-tone="${v.tone || ""}">${v.end ? sc : body}</div></section>`;
  const slot = $(".slot");
  if (slot) { if (keep) slot.replaceWith(keep); else if (slot.dataset.s === "pic") { slot.outerHTML = `<div class="lens"><img src="img/pic/${encodeURIComponent(v.pic.f)}.webp" alt="" style="transform-origin:${v.pic.at};transform:scale(${Z[v.pic.step]})"><b class="lens__p"></b></div>`; } else slot.outerHTML = padHTML(v.pad === "draw"); }
  if (v.pic && !keep) { const im = $(".lens img"); im.onerror = () => { if (!im.dataset.again) { im.dataset.again = 1; im.src += "?again"; } else im.closest(".lens").classList.add("lost"); }; }
  if (v.pic) { const p = $(".lens__p"); p.textContent = v.pic.worth || ""; p.hidden = !v.pic.worth; }
  if (v.pad) { const p = $(".pad"); p.classList.toggle("can", v.pad === "draw"); wirePad(p, v.pad === "draw"); redraw(); }
  if (fresh && !v.pic) C.toTop(); else scrollTo(0, y);
  // wiring
  const f = $("#sf"); if (f) { const i = $("#say"); i.value = typed; if (foc || (matchMedia("(pointer: fine)").matches && fresh) || (v.inp && old.inp && v.inp.a === old.inp.a && !v.chat)) i.focus({ preventScroll: true }); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; i.value = ""; send(v.inp.a, t); }; }
  const cf = $("#cf"); if (cf) { const i = $("#chat-in"); i.value = ctext; if (cfoc) i.focus({ preventScroll: true }); cf.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; i.value = ""; send("chat", t); }; } const cb = $("#chat"); if (cb) cb.scrollTop = 1e6;
  if (v.opts) { const raw = Object.fromEntries(v.opts.list.map(([x]) => [String(x), x])); let n = null; const ok = $("#ok"), alt = $("#alt"), pack = x => S.T || S.game ? (v.opts.sw || v.opts.alt?.[0] === "eyes" ? [x, !!$("#sw")?.checked] : x) : x; if (alt && !v.opts.alt[2]) alt.disabled = true;
    const choose = b => { n = raw[b.dataset.v]; $$(".pick").forEach(x => x.setAttribute("aria-pressed", x === b)); if (ok) ok.disabled = false; if (alt) alt.disabled = false; };
    $$(".pick").forEach(b => { b.onclick = () => { sfx("click"); if (!v.opts.go) { $$(".pick").forEach(x => { x.disabled = true; }); return send(v.opts.a, raw[b.dataset.v]); } choose(b); }; if (v.opts.go && !fresh && sel != null && b.dataset.v === sel) choose(b); });
    if (ok) ok.onclick = () => { ok.disabled = true; send(v.opts.a, pack(n)); }; if (alt) alt.onclick = () => { alt.disabled = true; send(v.opts.alt[0], v.opts.alt[2] ?? pack(n)); }; }
  if (v.sort?.can) { const got = [], ok = $("#s-ok"), bs = $$("#sort button"), upd = () => { bs.forEach(b => { const i = got.indexOf(b.dataset.o); b.classList.toggle("on", i >= 0); b.setAttribute("aria-pressed", i >= 0); b.querySelector("b").textContent = i < 0 ? "" : i + 1; }); ok.disabled = got.length < bs.length; }; bs.forEach(b => b.onclick = () => { sfx("click"); const i = got.indexOf(b.dataset.o); i < 0 ? got.push(b.dataset.o) : got.splice(i, 1); if (got.length === bs.length - 1) got.push(bs.find(x => !got.includes(x.dataset.o)).dataset.o); upd(); }); ok.onclick = () => { ok.disabled = true; send("sort", got.join("")); }; upd(); }
  $$("[data-a]").forEach(b => b.onclick = () => { sfx("click"); send(b.dataset.a); });
  $$(".vs").forEach(b => b.onclick = () => { $$(".vs").forEach(x => { x.disabled = true; }); send("side", +b.dataset.i); });
  const pk = $("#peek"); if (pk) { // one phone: everyone is looking at the drawing, so the word shows only while the drawer holds this
    const see = on => { pk.textContent = on ? v.peek : PEEK; pk.classList.toggle("on", on); };
    pk.onpointerdown = e => { e.preventDefault(); pk.setPointerCapture(e.pointerId); see(true); }; pk.onpointerup = pk.onpointercancel = pk.onlostpointercapture = pk.onblur = () => see(false); pk.oncontextmenu = e => e.preventDefault();
    pk.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); see(true); } }; pk.onkeyup = () => see(false); }
  $("#next")?.addEventListener("click", e => { e.currentTarget.disabled = true; send("next"); });
  if (v.end) wireEnd();
  runClock();
}
function runClock() {
  clearInterval(clock); const show = () => { const c = $("#clock"); if (!c || !S?.due) return; const s = Math.max(0, Math.ceil((S.due - Date.now()) / 1000)); c.textContent = s >= 100 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : s; c.classList.toggle("low", s <= 10); };
  show(); clock = setInterval(show, 250);
}
function endHTML(v) {
  const guest = !S.local && !S.host, ps = guest ? S.ps : people(S.T), jam = S.jam || !S.local, turn = guest ? S.turn : turnOf(), last = turn && !turn[2];
  if (S.solo) { const k = `${BEST}${S.T.kind}-${S.T.theme}`, got = S.T.g.raw.p0 || 0; let was = 0; try { was = +localStorage.getItem(k) || 0; if (got > was) localStorage.setItem(k, got); } catch {} S.beat = [was, got]; }
  const top = medals(ps), won = top.filter(p => p.score && p.score === top[0].score).map(p => p.name);
  return `${S.solo ? `<p class="lead">${S.beat[1] > S.beat[0] ? S.beat[0] ? `كسرت رقمك القديم: ${S.beat[0]}` : "هذا أول رقم لك هنا، ارجع واكسره." : `أفضل نتيجة لك هنا: ${S.beat[0]}`}</p>` : ""}${listHTML(v.list)}${jam ? `<h3>${last ? won.length ? `خلصت الجَمعة. ${won.length > 1 ? "الفايزين" : "الفايز"}: ${esc(won.join(" و"))}` : "خلصت الجَمعة، ومحد فاز" : turn ? `بعد اللعبة ${turn[0]} من ${turn[1]}` : "مجموع الجَمعة"}</h3>${seatsHTML(ps)}` : ""}
    <div class="actions">${guest ? `<p class="hint">${turn?.[2] ? `الجاية: ${esc(turn[2])}. ننتظر المضيف.` : "المضيف يختار اللعبة الجاية."}</p>` : last ? btn("other", "جَمعة جديدة") : turn ? `<button class="link-btn" id="other" type="button">غيّروا الألعاب</button>${btn("again", `<span>الجاية<small>${esc(turn[2])}</small></span>`)}` : `<button class="link-btn" id="other" type="button">${jam ? "لعبة ثانية" : "ثيم ثاني"}</button>${btn("again", "مرة ثانية")}`}</div>`;
}
function wireEnd() {
  const o = $("#other"), a = $("#again"); if (!o) return;
  if (a) a.onclick = () => { a.disabled = true; o.disabled = true; /* one tap, one game */ if (!S.plan) return run(S.T.kind, S.T.theme); const i = nextAt(); if (i < 0) return o.onclick(); S.step = i; run(S.plan[i].kind, S.plan[i].theme); };
  o.onclick = () => { if (!S.jam && S.local) { leaveTable(); return C.back(); } if (S.plan && nextAt() < 0) S.T.ps.forEach(p => { p.score = 0; }); /* that gathering is over */ S.T.g = null; S.sig = ""; S.last = null; if (S.jam) S.pre = S.plan = null; shelf(); push(); };
}

// ---------- Drawing ----------
const INKS = ["#1d1d1f", "#b3372f", "#2f6d8f", "#3d7a45", "#c98a2b", "#7a4c86"];
let pen = INKS[0], out = [], flush = 0;
const inkOf = () => S.local || S.host ? S.T.ink : S.ink;
const padHTML = can => `<div class="pad"><canvas width="1200" height="900" aria-label="${can ? "لوحة الرسم" : "الرسمة"}"></canvas>${can ? `<div class="pad__t" role="group" aria-label="الأقلام">${INKS.map(c => `<button type="button" class="ink" data-c="${c}" style="--c:${c}" aria-label="قلم" aria-pressed="${c === pen}"></button>`).join("")}<button type="button" class="link-btn" data-c="#fff">ممحاة</button><button type="button" class="link-btn" data-x>امسح الكل</button></div>` : ""}</div>`;
function redraw() {
  const cv = $(".pad canvas"); if (!cv) return; const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 1200, 900); x.lineCap = x.lineJoin = "round";
  for (const s of inkOf() || []) { if (s.x) { x.fillStyle = "#fff"; x.fillRect(0, 0, 1200, 900); continue; } const p = s.p; x.strokeStyle = s.c; x.lineWidth = s.c === "#fff" ? 46 : 11; x.beginPath(); x.moveTo(p[0], p[1]); if (p.length === 2) x.lineTo(p[0] + .1, p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }
}
function addInk(l, from) { // on the host: keep and pass on; on a guest who draws: show and send
  if (S.local || S.host) { S.T.ink.push(...l); if (S.host) S.net.send("down", { t: "ink", at: S.T.ink.length - l.length, k: S.T.g.k, l }); if (from) redraw(); } else { S.ink.push(...l); S.net.send("up", { t: "ink", l }); }
}
function wirePad(p, can) {
  if (!can || p.dataset.on) return; p.dataset.on = 1; const cv = p.querySelector("canvas"); let cur = null;
  const at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1200), Math.round((e.clientY - r.top) / r.height * 900)]; };
  const push2 = () => { flush = 0; if (!cur || cur.p.length < 2) return; const l = [{ c: cur.c, p: cur.p }]; cur = { c: cur.c, p: cur.p.slice(-2), live: cur.live }; addInk(l); redraw(); if (!cur.live) cur = null; };
  cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = { c: pen, p: at(e), live: true }; push2(); };
  cv.onpointermove = e => { if (!cur?.live) return; const [a, b] = at(e), l = cur.p; if (Math.abs(l.at(-2) - a) + Math.abs(l.at(-1) - b) < 5) return; l.push(a, b); const x = cv.getContext("2d"); x.strokeStyle = cur.c; x.lineWidth = cur.c === "#fff" ? 46 : 11; x.beginPath(); x.moveTo(l.at(-4), l.at(-3)); x.lineTo(a, b); x.stroke(); if (!flush) flush = setTimeout(push2, 120); };
  cv.onpointerup = cv.onpointercancel = () => { if (!cur) return; cur.live = false; clearTimeout(flush); if (cur.p.length > 2) push2(); flush = 0; cur = null; };
  p.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { pen = b.dataset.c; p.querySelectorAll("[data-c]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  p.querySelector("[data-x]").onclick = () => { addInk([{ x: 1 }]); redraw(); };
}
const cleanInk = l => Array.isArray(l) ? l.slice(0, 60).map(s => s?.x ? { x: 1 } : /^#[0-9a-f]{3,6}$/.test(s?.c) && Array.isArray(s.p) ? { c: s.c, p: s.p.slice(0, 400).map(n => Math.max(0, Math.min(1200, +n || 0))) } : null).filter(s => s && (s.x || (s.p.length >= 2 && s.p.length % 2 === 0))) : [];

// ---------- A room: the host's browser holds the table ----------
// What one player sees is sealed for that player alone (a key only the two browsers share), so a role or a word can't be read by the others.
const subtle = globalThis.crypto?.subtle, EC = { name: "ECDH", namedCurve: "P-256" };
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function lockWith(priv, pub) { const k = await subtle.importKey("raw", un(pub), EC, false, []); return subtle.importKey("raw", await subtle.deriveBits({ name: "ECDH", public: k }, priv, 256), "AES-GCM", false, ["encrypt", "decrypt"]); }
async function shut(key, o) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + "." + bytes64(await subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(o)))); }
const bytes64 = b => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
async function openUp(key, t) { const [iv, c] = t.split("."); return JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: "AES-GCM", iv: un(iv) }, key, un(c)))); }
const QUIET = 45000;
async function door(code) { const [sec, ident, box] = await Promise.all([roomSecrets("jam/" + code), newIdentity(), subtle.generateKey(EC, false, ["deriveBits"])]); return { sec, ident, box, pub: b64(await subtle.exportKey("raw", box.publicKey)) }; }
function hold(text) { C.applyTheme("hub"); C.setScreen("party"); C.toTop(); C.app.innerHTML = `<section class="jam"><div class="jam__h"><img class="cut" src="${cover("jam")}" alt=""><div><h1>${text}</h1><p class="lead">ثواني…</p></div></div></section>`; }
async function hostRoom(name, pre, jam) {
  leaveTable(); const code = newCode(), s = S = { host: true, jam, code, pre, me: "p0", T: newTable([{ id: "p0", name }], false), guests: new Map(), sent: new Map() }; hold("نفتح الغرفة");
  let D; try { D = await door(code); } catch { if (S === s) jamScreen("", "متصفحك ما يدعم اللعب أونلاين. جرّب متصفح ثاني."); return; }
  if (S !== s) return; Object.assign(s, D);
  s.slow = setTimeout(() => { if (S === s && !s.up) jamScreen("", "ما قدرنا نفتح الغرفة. تأكد من اتصالك وجرّب مرة ثانية."); }, 15000);
  s.net = connect({ ...D.sec, ident: D.ident, listen: "up", onReady: () => { if (S !== s) return; s.up = true; clearTimeout(s.slow); shelf(); beat = setInterval(() => { if (S === s) sweep(); }, 1000); }, onMsg: (from, m) => { if (S === s) hear(from, m); } });
}
async function hear(from, m) {
  const s = S; let g = s.guests.get(from);
  if (m.t === "hello") {
    if (!g) {
      if (typeof m.x !== "string" || typeof m.tok !== "string" || m.v !== 1) return;
      let key; try { key = await lockWith(s.box.privateKey, m.x); } catch { return; } if (S !== s || s.guests.has(from)) return;
      let p = s.T.ps.find(p => p.tok && p.tok === m.tok); // back after a reload: the same seat
      if (p) { for (const [k, x] of s.guests) if (x.pid === p.id) s.guests.delete(k); p.on = true; }
      else { if (people(s.T).length >= 12) return s.net.send("down", { t: "full", to: from }); const n = cleanName(m.name || "").slice(0, 14) || "ضيف"; let nm = n, i = 2; while (s.T.ps.some(q => q.name === nm)) nm = `${n} ${i++}`; p = { id: "p" + s.T.ps.length, name: nm, on: true, score: 0, tok: m.tok }; s.T.ps.push(p); keepName(p.name); sfx("correct"); }
      s.guests.set(from, g = { pid: p.id, key, last: 0, n: 0 });
      if (!s.T.g) shelf(); s.sent.clear(); push();
    }
    g.last = Date.now(); g.dirty = true; return;
  }
  if (!g) return; g.last = Date.now(); const p = s.T.ps.find(q => q.id === g.pid); if (!p.on && m.t !== "bye") { p.on = true; g.dirty = true; if (!s.T.g) shelf(); push(); }
  if (m.t === "bye") { p.on = false; s.guests.delete(from); if (s.T.g) { gone(s.T); after(); } else { shelf(); push(); } return; }
  if (m.t === "ping") { if (+m.seen !== g.ver) g.dirty = true; if (s.T.g?.phase === "draw" && +m.ink < s.T.ink.length && Date.now() - (g.ik || 0) > 1500) { g.ik = Date.now(); for (let i = +m.ink || 0; i < s.T.ink.length; i += 50) s.net.send("down", { t: "ink", at: i, k: s.T.g.k, l: s.T.ink.slice(i, i + 50) }); } return; }
  if (m.t === "act" && Number.isInteger(m.n) && m.n > g.n) { g.n = m.n; if (s.T.g && s.T.g.ps.includes(g.pid) && typeof m.a === "string" && m.a !== "next") act(s.T, g.pid, m.a, Array.isArray(m.v) ? [m.v[0], !!m.v[1]] : m.v); g.dirty = true; after(); }
  if (m.t === "ink" && s.T.kind === "draw" && s.T.g?.phase === "draw" && RULES.draw.who(s.T) === g.pid && s.T.ink.length < 6000) { const l = cleanInk(m.l); if (l.length) addInk(l, from); }
}
// Send each player their own screen when it changed (or when theirs is behind).
function push() {
  const s = S; if (!s?.host) return; const T = s.T, ps = people(T).map(p => ({ name: p.name, score: p.score, id: p.id }));
  for (const [to, g] of s.guests) {
    const mine = !T.g ? null : T.g.ps.includes(g.pid) ? view(T, g.pid) : { center: true, h: "اللعبة شغّالة", text: "تدخل معهم في اللي بعدها." }, { left, ...rest } = mine || {};
    const o = { ps, pre: s.pre, kind: T.kind, theme: T.theme, v: mine && rest, k: T.g?.k, inks: T.ink?.length || 0, turn: turnOf() }, key = JSON.stringify([o.turn, o.ps, o.pre, o.kind, o.theme, o.v, o.k, g.n]);
    if (key === g.was && !g.dirty) continue; if (key !== g.was) g.ver = (g.ver || 0) + 1; g.was = key; g.dirty = false;
    const pack = { ...o, left, ver: g.ver, ack: g.n, at: Date.now() };
    s.q = (s.q || Promise.resolve()).then(async () => { if (S === s) s.net.send("down", { t: "v", to, x: s.pub, c: await shut(g.key, pack) }); }).catch(() => {});
  }
}
function sweep() {
  const s = S; if (!s?.host) return; let ch = false;
  for (const [, g] of s.guests) { const p = s.T.ps.find(q => q.id === g.pid); if (p.on && Date.now() - g.last > QUIET) { p.on = false; ch = true; } }
  if (ch) { if (s.T.g) { gone(s.T); after(); } else shelf(); } push();
}
async function joinRoom(code, name) {
  leaveTable(); const s = S = { host: false, jam: true, code, ps: [], ink: [], n: 0, ver: 0 }; hold("ندخلك الغرفة");
  let D; try { D = await door(code); } catch { if (S === s) jamScreen(code, "متصفحك ما يدعم اللعب أونلاين. جرّب متصفح ثاني."); return; }
  if (S !== s) return; Object.assign(s, D); let tok; const K = "oddo-seat-" + code; try { tok = sessionStorage.getItem(K); } catch {} tok ||= b64(crypto.getRandomValues(new Uint8Array(12))); try { sessionStorage.setItem(K, tok); } catch {}
  s.slow = setTimeout(() => { if (S === s && !s.boss) jamScreen(code, "ما لقينا غرفة بهالرمز. تأكد منه، وإن المضيف فاتح الصفحة. ولو هي غرفة «ندرة» أو «لوحة الفرق»، ادخلها من صفحة الندرة."); }, 15000);
  const hello = () => s.net.send("up", { t: "hello", v: 1, name, x: D.pub, tok });
  s.net = connect({ ...D.sec, ident: D.ident, listen: "down", onReady: () => { if (S !== s || s.up) return; s.up = true; hello(); s.last = Date.now();
    beat = setInterval(() => { if (S !== s) return; if (!s.boss) return hello(); s.net.send("up", { t: "ping", seen: s.ver, ink: s.ink.length }); if (s.pend) s.net.send("up", s.pend); if (Date.now() - s.heard > 12000) hello(); if (Date.now() - s.heard > QUIET) jamScreen(code, "انقطع الاتصال بالمضيف. جرّب تدخل مرة ثانية، ومكانك محفوظ."); }, 2000); },
    onMsg: async (from, m) => { if (S !== s || (s.boss && from !== s.boss)) return;
      if (m.t === "full" && m.to === D.ident.id) return jamScreen("", "الغرفة مليانة.");
      if (s.boss) s.heard = Date.now();
      if (m.t === "closed" && s.boss) return jamScreen("", "المضيف سكّر الغرفة.");
      if (m.t === "ink" && Number.isInteger(m.at)) { if (m.k !== s.k) return; const l = cleanInk(m.l); if (m.at <= s.ink.length && !(s.view?.pad === "draw")) { s.ink.splice(m.at, l.length, ...l); redraw(); } return; }
      if (m.t !== "v" || m.to !== D.ident.id || typeof m.x !== "string") return;
      let o; try { s.key ||= await lockWith(D.box.privateKey, m.x); o = await openUp(s.key, m.c); } catch { return; }
      if (S !== s || !Array.isArray(o.ps) || o.ver < s.ver) return;
      if (!s.boss) { s.boss = from; clearTimeout(s.slow); sfx("correct"); } s.heard = Date.now(); s.ver = o.ver; if (s.pend && o.ack >= s.pend.n) s.pend = null;
      s.ps = o.ps.slice(0, 12).map(p => ({ name: String(p.name).slice(0, 18), score: +p.score || 0, id: String(p.id) })); keepName(...s.ps.map(p => p.name));
      if (o.k !== s.k || !o.v) { if (o.k !== s.k) s.ink = []; s.k = o.k; }
      s.pre = o.pre && okTheme(o.pre.kind, o.pre.theme) ? { kind: o.pre.kind, theme: o.pre.theme } : null;
      s.turn = Array.isArray(o.turn) ? [+o.turn[0] || 1, +o.turn[1] || 1, String(o.turn[2] || "").slice(0, 50)] : null;
      if (!o.v) { s.sig = ""; s.last = null; s.view = null; return shelf(); }
      if (!okTheme(o.kind, o.theme)) return; if (isEn() && GAMES[o.theme]) { await loadGame(o.theme).catch(() => {}); if (S !== s || o.ver < s.ver) return; } s.game = { kind: o.kind, theme: o.theme }; s.view = o.v; paint({ ...o.v, ...(o.left != null ? { left: Math.max(0, +o.left) } : {}) }, null); } });
}
addEventListener("pagehide", () => { if (S?.net) S.net.send(S.host ? "down" : "up", { t: S.host ? "closed" : "ping" }); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S?.host) { for (const g of S.guests.values()) { g.last = Date.now(); g.dirty = true; } push(); } });
