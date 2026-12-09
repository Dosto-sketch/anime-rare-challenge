import { COUNTS } from "./data/counts.js";

// ---------- Games: each game brings its own question bank, look and wording ----------
export const CATS = [["anime", "أنميات"], ["series", "مسلسلات"], ["sports", "رياضة"]];
export const GAMES = {
  op: {
    id: "op", cat: "anime", name: "ون بيس", title: "تحدي ون بيس النادر", tagline: "كل ما كانت إجابتك أندر، كانت مكافأتك أعلى",
    hero: "هل تعرف ون بيس فعلًا؟", questions: null, store: "op-rare-best", ph: ["لوفي", "زورو"],
    accent: "#ff8f45", start: "ابدأ الرحلة",
    ranks: [[700, "ملك القراصنة"], [550, "إمبراطور البحر (يونكو)"], [400, "أحد أسياد الحرب السبعة"], [250, "سوبر نوفا من الجيل الأسوأ"], [100, "قرصان مبتدئ في بحر الشرق"], [0, "بحّار تايه"]],
    crown: "ملك القراصنة", winner: "هو ملك القراصنة",
    poster: { kind: "wanted", t: "WANTED", d: "DEAD OR ALIVE", foot: "MARINE", pre: "฿", mult: 1000000, post: "-", best: "أعلى مكافأة لك", label: "المكافأة" },
  },
  aot: {
    id: "aot", cat: "anime", name: "هجوم العمالقة", title: "تحدي هجوم العمالقة النادر", tagline: "اثبت إنك جندي يستاهل الأسوار",
    hero: "هل تعرف هجوم العمالقة فعلًا؟", questions: null, store: "anime-rare-best-aot", ph: ["إيرين", "ميكاسا"],
    accent: "#d9b878", start: "اخرج خارج الأسوار",
    ranks: [[700, "أقوى جندي في البشرية"], [550, "قائد فيلق الاستطلاع"], [400, "ضابط في الفيلق"], [250, "خريج من أفضل عشرة"], [100, "متدرب في الدفعة 104"], [0, "مدني داخل الأسوار"]],
    crown: "أقوى جندي", winner: "هو أقوى جندي في البشرية",
    poster: { kind: "file", t: "SURVEY CORPS", d: "ملف جندي", foot: "PARADIS ISLAND", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك", label: "التقييم" },
  },
  hxh: {
    id: "hxh", cat: "anime", name: "هنتر × هنتر", title: "تحدي هنتر × هنتر النادر", tagline: "إجابتك النادرة هي رخصتك",
    hero: "هل تعرف هنتر × هنتر فعلًا؟", questions: null, store: "anime-rare-best-hxh", ph: ["غون", "كيلوا"],
    accent: "#62d896", start: "ابدأ امتحان الهنتر",
    ranks: [[700, "هنتر بثلاث نجوم"], [550, "هنتر بنجمتين"], [400, "هنتر محترف"], [250, "ناجح في امتحان الهنتر"], [100, "متسابق في الامتحان"], [0, "ما يعرف شي عن النين"]],
    crown: "أفضل هنتر", winner: "هو أفضل هنتر",
    poster: { kind: "license", t: "HUNTER LICENSE", d: "HUNTER ASSOCIATION", foot: "No.", pre: "", mult: 1000000, post: " جيني", best: "أعلى مكافأة لك", label: "قيمة الرخصة" },
  },
  got: {
    id: "got", cat: "series", name: "صراع العروش", title: "تحدي صراع العروش النادر", tagline: "في لعبة العروش، الإجابة النادرة تكسب",
    hero: "هل تعرف صراع العروش فعلًا؟", questions: null, store: "rare-best-got", ph: ["جون", "آريا"],
    accent: "#a9c8e4", start: "الشتاء قادم، ابدأ",
    ranks: [[700, "ملك الممالك السبع"], [550, "يد الملك"], [400, "سيد عظيم"], [250, "فارس"], [100, "مرافق فارس"], [0, "من عامة الشعب"]],
    crown: "على العرش الحديدي", winner: "يجلس على العرش الحديدي",
    poster: { kind: "decree", t: "بأمر الملك", d: "إلى أهل الممالك السبع", foot: "KING'S LANDING", pre: "", mult: 1000, post: " تنين ذهبي", best: "أعلى ثروة لك", label: "العطية" },
  },
  hotd: {
    id: "hotd", cat: "series", name: "آل التنين", title: "تحدي آل التنين النادر", tagline: "النار والدم، والإجابة الأندر",
    hero: "هل تعرف آل التنين فعلًا؟", questions: null, store: "rare-best-hotd", ph: ["راينيرا", "دايمون"],
    accent: "#ff6a4d", start: "اركب تنينك",
    ranks: [[700, "راكب تنين أسطوري"], [550, "عضو في المجلس الصغير"], [400, "فارس في الحرس الملكي"], [250, "لورد"], [100, "تابع في البلاط"], [0, "من عامة الشعب"]],
    crown: "راكب التنين", winner: "هو راكب التنين الأعظم",
    poster: { kind: "decree", t: "النار والدم", d: "إلى فرسان التنانين", foot: "DRAGONSTONE", pre: "", mult: 1000, post: " تنين ذهبي", best: "أعلى ثروة لك", label: "العطية" },
  },
  bb: {
    id: "bb", cat: "series", name: "بريكنغ باد", title: "تحدي بريكنغ باد النادر", tagline: "إجابة نقية ٩٩٪ = نقاط أكثر",
    hero: "هل تعرف بريكنغ باد فعلًا؟", questions: null, store: "rare-best-bb", ph: ["والتر", "جيسي"],
    accent: "#5cd0e6", start: "ابدأ الطبخة",
    ranks: [[700, "هايزنبرغ نفسه"], [550, "صاحب الإمبراطورية"], [400, "شريك في المختبر"], [250, "موزّع"], [100, "طالب في حصة الكيمياء"], [0, "زبون في مطعم الدجاج"]],
    crown: "صاحب الإمبراطورية", winner: "هو صاحب الإمبراطورية",
    poster: { kind: "case", t: "CASE FILE", d: "ALBUQUERQUE, NM", foot: "DEA · EVIDENCE", pre: "$", mult: 10000, post: "", best: "أعلى ثروة لك", label: "قيمة الإمبراطورية" },
  },
  fb: {
    id: "fb", cat: "sports", name: "كرة القدم", title: "تحدي كرة القدم النادر", tagline: "سجّل بالإجابة اللي ما يتوقعها أحد",
    hero: "هل تعرف كرة القدم فعلًا؟", questions: null, store: "rare-best-fb", ph: ["ميسي", "رونالدو"],
    accent: "#c8f04a", start: "ابدأ المباراة",
    ranks: [[700, "أسطورة الكرة الذهبية"], [550, "نجم عالمي"], [400, "لاعب أساسي"], [250, "لاعب احتياط"], [100, "لاعب في الأكاديمية"], [0, "مشجع في المدرجات"]],
    crown: "الكرة الذهبية", winner: "فاز بالكرة الذهبية",
    poster: { kind: "card", t: "PLAYER CARD", d: "MATCH RATING", foot: "", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك", label: "التقييم" },
  },
};

// Question banks are big: each one loads when its game is opened.
for (const g of Object.values(GAMES)) g.count = COUNTS[g.id] || 0;
export async function loadGame(id) {
  const g = GAMES[id];
  if (g && !g.questions) g.questions = (await import(`./data/${id}.js`)).QUESTIONS;
  return g;
}
export const loadAll = () => Promise.all(Object.keys(GAMES).map(loadGame));
