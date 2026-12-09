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
  naruto: {
    id: "naruto", cat: "anime", name: "ناروتو", title: "تحدي ناروتو النادر", tagline: "طريق النينجا: الإجابة اللي ما يقولها أحد",
    hero: "هل تعرف ناروتو فعلًا؟", questions: null, store: "rare-best-naruto", ph: ["كاكاشي", "إيتاتشي"],
    accent: "#ff8a2a", start: "ابدأ المهمة",
    ranks: [[700, "هوكاجي"], [550, "سانين أسطوري"], [400, "جونين"], [250, "تشونين"], [100, "جينين"], [0, "طالب في الأكاديمية"]],
    crown: "الهوكاجي", winner: "هو الهوكاجي",
    poster: { kind: "license", t: "SHINOBI REGISTRATION", d: "KONOHAGAKURE", foot: "No.", pre: "", mult: 1000, post: " ريو", best: "أعلى مكافأة لك", label: "مكافأة المهمة" },
  },
  jjk: {
    id: "jjk", cat: "anime", name: "جوجتسو كايسن", title: "تحدي جوجتسو كايسن النادر", tagline: "وسّع مجالك بإجابة ما توقعها أحد",
    hero: "هل تعرف جوجتسو كايسن فعلًا؟", questions: null, store: "rare-best-jjk", ph: ["نانامي", "تودو"],
    accent: "#8f7bff", start: "ادخل المجال",
    ranks: [[700, "ساحر من الدرجة الخاصة"], [550, "ساحر من الدرجة الأولى"], [400, "ساحر من الدرجة الثانية"], [250, "ساحر من الدرجة الثالثة"], [100, "طالب في ثانوية الجوجتسو"], [0, "إنسان عادي يرى اللعنات"]],
    crown: "الأقوى", winner: "هو الأقوى",
    poster: { kind: "file", t: "JUJUTSU HIGH", d: "ملف ساحر", foot: "TOKYO", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك", label: "التقييم" },
  },
  jojo: {
    id: "jojo", cat: "anime", name: "جوجو", title: "تحدي جوجو النادر", tagline: "إجابتك التالية ستكون... نادرة",
    hero: "هل تعرف جوجو فعلًا؟", questions: null, store: "rare-best-jojo", ph: ["كاكيوين", "روهان"],
    accent: "#e45bc4", start: "ابدأ المغامرة الغريبة",
    ranks: [[700, "صاحب ستاند ريكويم"], [550, "جوجو"], [400, "مستخدم ستاند"], [250, "مستخدم هامون"], [100, "تابع لديو"], [0, "مارّ في موريو"]],
    crown: "جوجو الحقيقي", winner: "هو جوجو الحقيقي",
    poster: { kind: "card", t: "STAND STATS", d: "POWER · SPEED · RANGE", foot: "", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك", label: "قوة الستاند" },
  },
  fma: {
    id: "fma", cat: "anime", name: "الخيميائي المعدني الكامل", title: "تحدي الخيميائي النادر", tagline: "تبادل متكافئ: إجابة نادرة = نقاط أكثر",
    hero: "هل تعرف الخيميائي المعدني الكامل فعلًا؟", questions: null, store: "rare-best-fma", ph: ["هيوز", "ليور"],
    accent: "#e5534a", start: "ارسم دائرة التحويل",
    ranks: [[700, "رأى الحقيقة"], [550, "خيميائي رسمي للدولة"], [400, "خيميائي ماهر"], [250, "تلميذ عند إيزومي"], [100, "قارئ كتب الخيمياء"], [0, "مواطن في أمستريس"]],
    crown: "الخيميائي الأعظم", winner: "هو الخيميائي الأعظم",
    poster: { kind: "license", t: "STATE ALCHEMIST", d: "AMESTRIS MILITARY", foot: "No.", pre: "", mult: 1000, post: " سين", best: "أعلى منحة لك", label: "المنحة البحثية" },
  },
  berserk: {
    id: "berserk", cat: "anime", name: "بيرسيرك", title: "تحدي بيرسيرك النادر", tagline: "الإجابة الأندر تقطع أعمق",
    hero: "هل تعرف بيرسيرك فعلًا؟", questions: null, store: "rare-best-berserk", ph: ["جودو", "زود"],
    accent: "#c8433a", start: "ارفع قاتل التنين",
    ranks: [[700, "المحارب الأسود"], [550, "قائد في فرقة الصقر"], [400, "فارس مخضرم"], [250, "مرتزق"], [100, "جندي مشاة"], [0, "قربان في الكسوف"]],
    crown: "المحارب الأسود", winner: "هو المحارب الأسود",
    poster: { kind: "wanted", t: "WANTED", d: "BY ORDER OF MIDLAND", foot: "MIDLAND", pre: "", mult: 100, post: " قطعة ذهب", best: "أعلى مكافأة لك", label: "المكافأة" },
  },
  monster: {
    id: "monster", cat: "anime", name: "مونستر", title: "تحدي مونستر النادر", tagline: "الوحش الذي لا اسم له يحب الإجابة النادرة",
    hero: "هل تعرف مونستر فعلًا؟", questions: null, store: "rare-best-monster", ph: ["رونغه", "غريمر"],
    accent: "#c9b38f", start: "افتح الملف",
    ranks: [[700, "المفتش رونغه"], [550, "الدكتور تينما"], [400, "محقق في الشرطة الفيدرالية"], [250, "طبيب في مستشفى آيسلر"], [100, "طالب في هايدلبرغ"], [0, "طفل من كيندرهايم 511"]],
    crown: "أذكى محقق", winner: "هو أذكى محقق",
    poster: { kind: "case", t: "CASE FILE", d: "BKA · WIESBADEN", foot: "EVIDENCE · LIEBERT", pre: "", mult: 1000, post: " مارك", best: "أعلى مكافأة لك", label: "قيمة الملف" },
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
  office: {
    id: "office", cat: "series", name: "ذا أوفيس", title: "تحدي ذا أوفيس النادر", tagline: "That's what she said… بإجابة نادرة",
    hero: "هل تعرف ذا أوفيس فعلًا؟", questions: null, store: "rare-best-office", ph: ["كريد", "ستانلي"],
    accent: "#8fb6e8", start: "ادخل المكتب",
    ranks: [[700, "أفضل مدير في العالم"], [550, "مساعد المدير الإقليمي"], [400, "أفضل بائع"], [250, "محاسب"], [100, "موظف مؤقت"], [0, "عامل في المستودع"]],
    crown: "أفضل مدير في العالم", winner: "هو أفضل مدير في العالم",
    poster: { kind: "card", t: "DUNDIE AWARD", d: "DUNDER MIFFLIN · SCRANTON", foot: "", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك", label: "التقييم" },
  },
  dark: {
    id: "dark", cat: "series", name: "دارك", title: "تحدي دارك النادر", tagline: "البداية هي النهاية، والإجابة النادرة هي المفتاح",
    hero: "هل تعرف دارك فعلًا؟", questions: null, store: "rare-best-dark", ph: ["هيلغه", "إيغون"],
    accent: "#e2c15a", start: "ادخل الكهوف",
    ranks: [[700, "آدم"], [550, "مسافر عبر الزمن"], [400, "عضو في سيك موندوس"], [250, "شرطي في فيندن"], [100, "طالب في مدرسة فيندن"], [0, "تائه في الكهوف"]],
    crown: "سيد الزمن", winner: "هو سيد الزمن",
    poster: { kind: "file", t: "WINDEN POLICE", d: "ملف مفقود", foot: "WINDEN · 2019", pre: "", mult: 1, post: " نقطة", best: "أفضل نتيجة لك", label: "التقييم" },
  },
  dexter: {
    id: "dexter", cat: "series", name: "دكستر", title: "تحدي دكستر النادر", tagline: "اتبع قانون هاري: الإجابة النادرة فقط",
    hero: "هل تعرف دكستر فعلًا؟", questions: null, store: "rare-best-dexter", ph: ["دوكس", "ماسوكا"],
    accent: "#e04646", start: "حضّر الشرائح",
    ranks: [[700, "جزّار باي هاربر"], [550, "محلل بقع الدم"], [400, "محقق في جرائم القتل"], [250, "شرطي في ميامي"], [100, "متدرب في المختبر"], [0, "ضحية على الطاولة"]],
    crown: "جزّار باي هاربر", winner: "هو جزّار باي هاربر",
    poster: { kind: "case", t: "CASE FILE", d: "MIAMI METRO HOMICIDE", foot: "EVIDENCE · BLOOD SPATTER", pre: "", mult: 1, post: " شريحة", best: "أكبر مجموعة لك", label: "شرائح الدم" },
  },
  sopranos: {
    id: "sopranos", cat: "series", name: "السوبرانوز", title: "تحدي السوبرانوز النادر", tagline: "في نيوجيرسي، الإجابة النادرة هي العائلة",
    hero: "هل تعرف السوبرانوز فعلًا؟", questions: null, store: "rare-best-sopranos", ph: ["بولي", "فوريو"],
    accent: "#d6a446", start: "ادخل بادا بينغ",
    ranks: [[700, "الزعيم"], [550, "المستشار"], [400, "كابو"], [250, "رجل معتمد"], [100, "شريك"], [0, "زبون في ساترياليز"]],
    crown: "الزعيم", winner: "هو زعيم نيوجيرسي",
    poster: { kind: "case", t: "FBI FILE", d: "NEWARK FIELD OFFICE", foot: "SURVEILLANCE · DIMEO", pre: "$", mult: 1000, post: "", best: "أعلى ثروة لك", label: "حصّة العائلة" },
  },
  aksk: {
    id: "aksk", cat: "series", name: "فارس الممالك السبع", title: "تحدي فارس الممالك السبع النادر", tagline: "فارس متجول، وإجابة ما توقعها أحد",
    hero: "هل تعرف دنك وإيغ فعلًا؟", questions: null, store: "rare-best-aksk", ph: ["بايلور", "تانسيل"],
    accent: "#c9a86a", start: "ادخل البطولة",
    ranks: [[700, "قائد الحرس الملكي"], [550, "فارس من الحرس الملكي"], [400, "فارس متوّج"], [250, "فارس متجول"], [100, "مرافق فارس"], [0, "متفرّج في آشفورد"]],
    crown: "أعظم فارس", winner: "هو أعظم فارس في الممالك السبع",
    poster: { kind: "decree", t: "بأمر الأمير", d: "إلى فرسان آشفورد", foot: "ASHFORD MEADOW", pre: "", mult: 100, post: " أيل فضي", best: "أعلى جائزة لك", label: "الجائزة" },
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
