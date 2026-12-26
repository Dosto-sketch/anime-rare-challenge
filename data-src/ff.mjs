// ff: source of js/data/ff.js (build: node scripts/build-data.mjs ff). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/ff.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
دومينيك توريتو|Dominic Toretto|دوم|توريتو|فين ديزل
براين أوكونر|Brian O'Conner|براين|بول ووكر|برايان
ليتي|Letty Ortiz|ليتي أورتيز|ميشيل رودريغيز
ميا توريتو|Mia Toretto|ميا
هان|Han Lue|هان لو
رومان بيرس|Roman Pearce|رومان|تايريس
تيج|Tej Parker|تيج باركر|لوداكريس
لوك هوبز|Luke Hobbs|هوبز|ذا روك|دوين جونسون
ديكارد شو|Deckard Shaw|شو|جيسون ستاثام
أوين شو|Owen Shaw|اوين
جيزيل|Gisele Yashar|جيزيل|غال غادوت
سايفر|Cipher|سايفر|شارليز ثيرون
جاكوب توريتو|Jakob Toretto|جاكوب|جون سينا
دانتي رييس|Dante Reyes|دانتي|جيسون موموا
رامسي|Ramsey|رامزي
شون بوسويل|Sean Boswell|شون
دي كي|D.K.|دي كيه|تاكاشي
فينس|Vince|فينس
ليون|Leon|ليون
جيسي|Jesse|جيسي
هرنان رييس|Hernan Reyes|رييس
مستر نوبادي|Mr. Nobody|السيد لا أحد|كيرت راسل
إيلينا|Elena Neves|الينا
كوين شو|Magdalene Shaw|أم شو|ماغدالين
جوني تران|Johnny Tran|تران
براغا|Arturo Braga|ارتورو براغا
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
