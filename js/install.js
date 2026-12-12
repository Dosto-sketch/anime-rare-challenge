// ---------- Install the game like an app: one button, and pictures of the steps ----------
// The pictures are drawn in HTML over a real screenshot of the site (img/install/), so they stay sharp.
// Button names in them are the Arabic ones from Apple's and Google's own help pages.
import { ICONS } from "./ui.js";

const svg = body => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const I = {
  iosShare: svg(`<path d="M12 15V3.5M8 7l4-4 4 4"/><path d="M8 10.5H6v10h12v-10h-2"/>`),
  menu: svg(`<path d="M5 7h14M5 12h14M9 17h10"/>`), // Safari's page menu
  reload: svg(`<path d="M18.5 12a6.5 6.5 0 11-2-4.7L18.5 9"/><path d="M18.5 4.5V9H14"/>`),
  tabs: svg(`<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V7a3 3 0 00-3-3H7a3 3 0 00-3 3v6a3 3 0 003 3h1"/>`),
  dotsV: svg(`<g fill="currentColor" stroke="none"><circle cx="12" cy="5.5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.5" r="1.9"/></g>`),
  addBox: svg(`<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>`),
  star: svg(`<path d="M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>`),
  screenDown: svg(`<path d="M13 4.5H5.5a1.5 1.5 0 00-1.5 1.5v9A1.5 1.5 0 005.5 16.5h13A1.5 1.5 0 0020 15v-2M9 20h6M17.5 3.5v6M15 7.2l2.5 2.5L20 7.2"/>`),
};
const APP = `<img class="sh-app" src="img/icons/icon-192.png" alt="">`;
const HOST = `<span class="sh-url" dir="ltr">dosto-sketch.github.io</span>`;
const hit = (cls, body) => `<span class="${cls} hit">${body}</span>`;
const home = `<div class="sh sh-home"><div class="sh-grid">${"<i></i>".repeat(5)}<span class="hit-app">${APP}<small>أودو</small></span>${"<i></i>".repeat(2)}</div></div>`;

const GUIDES = {
  ios: {
    name: "آيفون",
    steps: [
      [`<div class="sh sh-site foot"><div class="sh-pop low">${hit("sh-row", `${I.iosShare}مشاركة`)}<span class="sh-row dim">${ICONS.copy}نسخ</span></div><div class="sh-bar"><span class="sh-ic">${ICONS.back}</span><span class="sh-pill">${I.reload}${HOST}${hit("sh-ic", I.menu)}</span><span class="sh-ic">${I.tabs}</span></div></div>`,
        "افتح الموقع في سفاري، واضغط علامة الخطوط جنب الرابط، ثم «مشاركة»", "ما لقيت الخطوط؟ اضغط زر المشاركة أو النقاط الثلاث تحت."],
      [`<div class="sh sh-sheet"><span class="sh-grab"></span><span class="sh-row dim">${I.star}إضافة إلى المفضلة</span>${hit("sh-row", `${I.addBox}إضافة إلى الشاشة الرئيسية`)}<span class="sh-row dim">${ICONS.copy}نسخ</span></div>`,
        "انزل تحت واختر «إضافة إلى الشاشة الرئيسية»"],
      [`<div class="sh sh-sheet"><div class="sh-head"><span>إلغاء</span>${hit("sh-do", "إضافة")}</div><div class="sh-name">${APP}<b>أودو</b></div><span class="sh-row">فتح كتطبيق ويب<em class="sh-tog"></em></span></div>`,
        "اضغط «إضافة»", "وخلّ «فتح كتطبيق ويب» شغّال إذا طلع لك."],
      [home, "خلاص! أودو صار مع تطبيقاتك"],
    ],
  },
  android: {
    name: "أندرويد",
    steps: [
      [`<div class="sh sh-site"><div class="sh-bar up">${HOST}${hit("sh-ic", I.dotsV)}</div></div>`,
        "افتح الموقع في كروم، واضغط النقاط الثلاث فوق"],
      [`<div class="sh sh-site"><div class="sh-pop high"><span class="sh-row dim">${I.star}الإشارات المرجعية</span>${hit("sh-row", `${I.screenDown}التثبيت وإنشاء اختصار`)}<span class="sh-row dim">${ICONS.share}مشاركة</span></div></div>`,
        "اختر «التثبيت وإنشاء اختصار»", "في بعض الجوالات اسمها «إضافة إلى الشاشة الرئيسية»."],
      [`<div class="sh sh-site veil"><div class="sh-box"><div class="sh-name">${APP}<b>أودو</b></div><div class="sh-acts"><span>إلغاء</span>${hit("sh-do", "تثبيت")}</div></div></div>`,
        "اضغط «تثبيت»"],
      [home, "خلاص! أودو صار مع تطبيقاتك"],
    ],
  },
  pc: {
    name: "كمبيوتر",
    steps: [
      [`<div class="sh sh-site wide"><div class="sh-bar up">${HOST}${hit("sh-ic", I.screenDown)}</div></div>`,
        "افتح الموقع في كروم أو إيدج، واضغط علامة التثبيت في طرف شريط العنوان"],
      [`<div class="sh sh-site wide veil"><div class="sh-box"><div class="sh-name">${APP}<b>أودو</b></div><div class="sh-acts"><span>إلغاء</span>${hit("sh-do", "تثبيت")}</div></div></div>`,
        "اضغط «تثبيت»"],
      [`<div class="sh sh-home desk"><div class="sh-win"><span>${APP}أودو</span></div></div>`,
        "خلاص! يفتح لك في نافذة لحاله"],
    ],
  },
};

const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function device() {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return /android/i.test(ua) ? "android" : "pc";
}

let offer = null; // the browser's own install prompt, when it gives one (Chrome, Edge, Samsung)
let dlg = null;

export const installHTML = () => standalone() ? "" : `<button class="install-chip" id="install" type="button">${ICONS.download}<span>تبي تحمله كتطبيق؟</span></button>`;
export function bindInstall(root) { const b = root.querySelector("#install"); if (b) b.onclick = openInstall; }

function build() {
  dlg = document.createElement("dialog");
  dlg.className = "inst"; dlg.setAttribute("aria-labelledby", "inst-t"); dlg.setAttribute("data-lenis-prevent", "");
  dlg.innerHTML = `
  <div class="inst-in">
    <div class="inst-top"><h2 id="inst-t">حمّل أودو كتطبيق</h2><button class="icon-btn" id="inst-x" type="button" aria-label="إغلاق">${ICONS.x}</button></div>
    <button class="btn" id="inst-now" type="button" hidden>${ICONS.download}حمّله الحين</button>
    <div class="inst-tabs" role="group" aria-label="جهازك">${Object.entries(GUIDES).map(([id, g]) => `<button class="seg" type="button" data-dev="${id}">${g.name}</button>`).join("")}</div>
    <ol class="inst-steps"></ol>
    <p class="inst-note"><span>فاتح الموقع من داخل سناب أو انستقرام؟ انسخ الرابط وافتحه في المتصفح أول.</span><button class="btn ghost sm" id="inst-copy" type="button">${ICONS.copy}<span>نسخ الرابط</span></button></p>
  </div>`;
  document.body.append(dlg);
  dlg.querySelector("#inst-x").onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); }; // outside the sheet
  dlg.querySelectorAll("[data-dev]").forEach(b => { b.onclick = () => show(b.dataset.dev); });
  dlg.querySelector("#inst-now").onclick = async () => {
    const e = offer; offer = null; sync(); // a prompt works once
    if (!e) return;
    e.prompt();
    try { if ((await e.userChoice).outcome === "accepted") dlg.close(); } catch {}
  };
  const copy = dlg.querySelector("#inst-copy span");
  dlg.querySelector("#inst-copy").onclick = async () => {
    const url = location.origin + location.pathname;
    try { await navigator.clipboard.writeText(url); copy.textContent = "انتسخ"; } catch { copy.textContent = "ما انتسخ، انسخه من فوق"; }
    setTimeout(() => { copy.textContent = "نسخ الرابط"; }, 2500);
  };
}
const sync = () => { if (dlg) dlg.querySelector("#inst-now").hidden = !offer; };
function show(dev) {
  dlg.querySelectorAll("[data-dev]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.dev === dev)));
  const list = dlg.querySelector(".inst-steps");
  list.dataset.n = GUIDES[dev].steps.length;
  list.innerHTML = GUIDES[dev].steps.map(([pic, text, more]) => `<li><div class="shot" aria-hidden="true">${pic}</div><p>${text}${more ? `<small>${more}</small>` : ""}</p></li>`).join("");
}
function openInstall() {
  if (!dlg) build();
  show(device()); sync();
  dlg.showModal(); dlg.scrollTop = 0;
}

addEventListener("beforeinstallprompt", e => { e.preventDefault(); offer = e; sync(); });
addEventListener("appinstalled", () => { offer = null; document.getElementById("install")?.remove(); if (dlg?.open) dlg.close(); });
