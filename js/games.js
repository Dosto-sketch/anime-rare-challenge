import { OP_QUESTIONS } from "./data/op.js";
import { AOT_QUESTIONS } from "./data/aot.js";
import { HXH_QUESTIONS } from "./data/hxh.js";
import { GOT_QUESTIONS } from "./data/got.js";
import { HOTD_QUESTIONS } from "./data/hotd.js";
import { BB_QUESTIONS } from "./data/bb.js";
import { FB_QUESTIONS } from "./data/fb.js";

// ---------- Games: each game brings its own question bank, look and wording ----------
const OP_HAT = `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="38" rx="44" ry="9" fill="#f2b929" stroke="#3b2412" stroke-width="3"/><path d="M27 37 C27 10 73 10 73 37Z" fill="#f2b929" stroke="#3b2412" stroke-width="3"/><path d="M27.5 31 C38 35 62 35 72.5 31 L73 37 C62 41 38 41 27 37Z" fill="#c8362b"/></svg>`;
export const EMBLEMS = {
  hub: `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#15110c" stroke-width="3.5" stroke-linejoin="round"><path d="M50 6 L61 37 L94 38 L68 58 L77 90 L50 71 L23 90 L32 58 L6 38 L39 37Z" fill="#ffcf1f"/><circle cx="50" cy="50" r="11" fill="#e8331f"/></g></svg>`,
  aot: `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#15110c" stroke-width="3" stroke-linejoin="round"><path d="M18 14 L70 70 L64 76 L12 20Z" fill="#dfe6ea"/><path d="M82 14 L30 70 L36 76 L88 20Z" fill="#dfe6ea"/><path d="M66 66 L80 80 L74 86 L60 72Z M34 66 L20 80 L26 86 L40 72Z" fill="#6b4a24"/><rect x="58" y="62" width="16" height="6" transform="rotate(45 66 65)" fill="#9aa5ab"/><rect x="26" y="62" width="16" height="6" transform="rotate(-45 34 65)" fill="#9aa5ab"/></g></svg>`,
  hxh: `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#15110c" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><circle cx="50" cy="50" r="44" fill="#2f9e48"/><circle cx="50" cy="50" r="34" fill="none" stroke="#bff2a8" stroke-width="2.5"/><path d="M56 14 V58 C56 78 30 78 30 60 L38 54" fill="none" stroke="#fff" stroke-width="7"/><path d="M56 14 V58 C56 78 30 78 30 60 L38 54" fill="none" stroke="#15110c" stroke-width="2"/></g></svg>`,
  got: `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#15110c" stroke-width="3" stroke-linejoin="round"><path d="M14 74 L10 30 L30 50 L50 18 L70 50 L90 30 L86 74Z" fill="#d9dfe6"/><rect x="14" y="72" width="72" height="14" rx="3" fill="#9fb3c4"/><circle cx="50" cy="60" r="7" fill="#7fc4ff"/><circle cx="28" cy="62" r="4.5" fill="#7fc4ff"/><circle cx="72" cy="62" r="4.5" fill="#7fc4ff"/></g></svg>`,
  hotd: `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#15110c" stroke-width="3" stroke-linejoin="round"><path d="M50 4 C60 24 80 30 78 58 C77 80 62 94 50 94 C38 94 23 80 22 58 C21 40 34 32 36 18 C44 30 44 40 50 44 C54 30 50 18 50 4Z" fill="#e8331f"/><path d="M50 40 C58 52 66 58 64 72 C62 84 56 88 50 88 C44 88 37 82 37 72 C37 62 44 58 46 50 C48 56 50 58 52 58Z" fill="#ffb02e"/></g></svg>`,
  bb: `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#15110c" stroke-width="3" stroke-linejoin="round"><path d="M30 92 L22 46 L38 20 L48 48Z" fill="#7fd6ff"/><path d="M48 92 L44 40 L60 8 L72 40Z" fill="#a8e6ff"/><path d="M70 92 L66 54 L82 34 L88 60Z" fill="#5cc3f0"/><path d="M14 92 H90" stroke-width="4"/><path d="M58 18 L62 34" stroke="#fff" stroke-width="2.5"/></g></svg>`,
  fb: `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#15110c" stroke-width="3" stroke-linejoin="round"><circle cx="50" cy="50" r="44" fill="#fff"/><path d="M50 34 L64 44 L59 61 L41 61 L36 44Z" fill="#15110c"/><path d="M50 34 L50 10 M64 44 L86 36 M59 61 L72 80 M41 61 L28 80 M36 44 L14 36" fill="none"/><path d="M38 9 L50 10 L61 9 M86 36 L92 52 M72 80 L62 92 M28 80 L38 92 M14 36 L8 52" fill="none" stroke-width="2.5"/></g></svg>`,
};
export const CATS = [["anime", "أنميات"], ["series", "مسلسلات"], ["sports", "رياضة"]];
export const LOGOS = {
  op: "img/one-piece-logo.png", aot: "img/logo-aot.png", hxh: "img/logo-hxh.png",
  got: "img/logo-got.png", hotd: "img/logo-hotd.png", bb: "img/logo-bb.png", fb: "img/logo-fb.png"
};
export const GAMES = {
  op: {
    id: "op", cat: "anime", name: "ون بيس", title: "تحدي ون بيس النادر", tagline: "كل ما كانت إجابتك أندر، كانت مكافأتك أعلى",
    hero: "هل تعرف ون بيس فعلًا؟", sfx: "ドン!!", questions: OP_QUESTIONS, store: "op-rare-best", ph: ["لوفي", "زورو"],
    colors: ["#2ea9ea", "#ffcf1f"], start: "ابدأ الرحلة",
    ranks: [[700, "ملك القراصنة"], [550, "إمبراطور البحر (يونكو)"], [400, "أحد أسياد الحرب السبعة"], [250, "سوبر نوفا من الجيل الأسوأ"], [100, "قرصان مبتدئ في بحر الشرق"], [0, "بحّار تايه"]],
    crown: "ملك القراصنة 👑", winner: "هو ملك القراصنة",
    poster: { t: "WANTED", d: "DEAD OR ALIVE", pre: "฿ ", mult: 1000000, post: "-", best: "أعلى مكافأة لك" }, photo: OP_HAT,
  },
  aot: {
    id: "aot", cat: "anime", name: "هجوم العمالقة", title: "تحدي هجوم العمالقة النادر", tagline: "اثبت إنك جندي يستاهل الأسوار",
    hero: "هل تعرف هجوم العمالقة فعلًا؟", sfx: "ゴゴゴ", questions: AOT_QUESTIONS, store: "anime-rare-best-aot", ph: ["إيرين", "ميكاسا"],
    colors: ["#4b5a62", "#c9b98f"], start: "اخرج خارج الأسوار",
    ranks: [[700, "أقوى جندي في البشرية"], [550, "قائد فيلق الاستطلاع"], [400, "ضابط في الفيلق"], [250, "خريج من أفضل عشرة"], [100, "متدرب في الدفعة 104"], [0, "مدني داخل الأسوار"]],
    crown: "أقوى جندي 🗡️", winner: "هو أقوى جندي في البشرية",
    poster: { t: "SOLDIER FILE", d: "PARADIS ISLAND", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك" }, photo: EMBLEMS.aot,
  },
  hxh: {
    id: "hxh", cat: "anime", name: "هنتر × هنتر", title: "تحدي هنتر × هنتر النادر", tagline: "إجابتك النادرة هي رخصتك",
    hero: "هل تعرف هنتر × هنتر فعلًا؟", sfx: "ゴゴゴゴ", questions: HXH_QUESTIONS, store: "anime-rare-best-hxh", ph: ["غون", "كيلوا"],
    colors: ["#2f9e48", "#b8e986"], start: "ابدأ امتحان الهنتر",
    ranks: [[700, "هنتر بثلاث نجوم"], [550, "هنتر بنجمتين"], [400, "هنتر محترف"], [250, "ناجح في امتحان الهنتر"], [100, "متسابق في الامتحان"], [0, "ما يعرف شي عن النين"]],
    crown: "أفضل هنتر 🎣", winner: "هو أفضل هنتر",
    poster: { t: "HUNTER LICENSE", d: "BLACKLIST HUNTER", pre: "", mult: 1000000, post: " جيني", best: "أعلى مكافأة لك" }, photo: EMBLEMS.hxh,
  },
  got: {
    id: "got", cat: "series", name: "صراع العروش", title: "تحدي صراع العروش النادر", tagline: "في لعبة العروش، الإجابة النادرة تكسب",
    hero: "هل تعرف صراع العروش فعلًا؟", sfx: "", questions: GOT_QUESTIONS, store: "rare-best-got", ph: ["جون", "آريا"],
    colors: ["#3c5a73", "#cfd9e2"], start: "الشتاء قادم، ابدأ",
    ranks: [[700, "ملك الممالك السبع"], [550, "يد الملك"], [400, "سيد عظيم"], [250, "فارس"], [100, "مرافق فارس"], [0, "من عامة الشعب"]],
    crown: "على العرش الحديدي 👑", winner: "يجلس على العرش الحديدي",
    poster: { t: "ROYAL DECREE", d: "SEVEN KINGDOMS", pre: "", mult: 1000, post: " تنين ذهبي", best: "أعلى ثروة لك" }, photo: EMBLEMS.got,
  },
  hotd: {
    id: "hotd", cat: "series", name: "آل التنين", title: "تحدي آل التنين النادر", tagline: "النار والدم، والإجابة الأندر",
    hero: "هل تعرف آل التنين فعلًا؟", sfx: "", questions: HOTD_QUESTIONS, store: "rare-best-hotd", ph: ["راينيرا", "دايمون"],
    colors: ["#5a0f0b", "#e8331f"], start: "اركب تنينك",
    ranks: [[700, "راكب تنين أسطوري"], [550, "عضو في المجلس الصغير"], [400, "فارس في الحرس الملكي"], [250, "لورد"], [100, "تابع في البلاط"], [0, "من عامة الشعب"]],
    crown: "راكب التنين 🐉", winner: "هو راكب التنين الأعظم",
    poster: { t: "DRAGON RIDER", d: "THE IRON THRONE", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك" }, photo: EMBLEMS.hotd,
  },
  bb: {
    id: "bb", cat: "series", name: "بريكنغ باد", title: "تحدي بريكنغ باد النادر", tagline: "إجابة نقية ٩٩٪ = نقاط أكثر",
    hero: "هل تعرف بريكنغ باد فعلًا؟", sfx: "", questions: BB_QUESTIONS, store: "rare-best-bb", ph: ["والتر", "جيسي"],
    colors: ["#2e6b3a", "#e8c98a"], start: "ابدأ الطبخة",
    ranks: [[700, "هايزنبرغ نفسه"], [550, "صاحب الإمبراطورية"], [400, "شريك في المختبر"], [250, "موزّع"], [100, "طالب في حصة الكيمياء"], [0, "زبون في مطعم الدجاج"]],
    crown: "صاحب الإمبراطورية 🧪", winner: "هو صاحب الإمبراطورية",
    poster: { t: "CASE FILE", d: "ALBUQUERQUE, NM", pre: "$", mult: 10000, post: "", best: "أعلى ثروة لك" }, photo: EMBLEMS.bb,
  },
  fb: {
    id: "fb", cat: "sports", name: "كرة القدم", title: "تحدي كرة القدم النادر", tagline: "سجّل بالإجابة اللي ما يتوقعها أحد",
    hero: "هل تعرف كرة القدم فعلًا؟", sfx: "", questions: FB_QUESTIONS, store: "rare-best-fb", ph: ["ميسي", "رونالدو"],
    colors: ["#1f8a3b", "#ffffff"], start: "ابدأ المباراة",
    ranks: [[700, "أسطورة الكرة الذهبية"], [550, "نجم عالمي"], [400, "لاعب أساسي"], [250, "لاعب احتياط"], [100, "لاعب في الأكاديمية"], [0, "مشجع في المدرجات"]],
    crown: "الكرة الذهبية 🏆", winner: "فاز بالكرة الذهبية",
    poster: { t: "PLAYER CARD", d: "MATCH RATING", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك" }, photo: EMBLEMS.fb,
  },
};
