// potc: source of js/data/potc.js (build: node scripts/build-data.mjs potc). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/potc.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
جاك سبارو|Jack Sparrow|كابتن جاك سبارو|سبارو|جاك
ويل تيرنر|Will Turner|ويل|ويليام تيرنر
إليزابيث سوان|Elizabeth Swann|اليزابيث|إليزابيث
باربوسا|Hector Barbossa|بربوسا|هيكتور باربوسا|الكابتن باربوسا
ديفي جونز|Davy Jones|ديفي جونس|أبو أخطبوط
غيبس|Joshamee Gibbs|جيبس|مستر غيبس
بوتستراب بيل|Bootstrap Bill|بيل تيرنر|أبو ويل
كاليبسو|Tia Dalma|تيا دالما|كالبسو
نورينغتون|James Norrington|نورنغتون|الكومودور
بيكيت|Cutler Beckett|اللورد بيكيت|كاتلر بيكيت
بلاك بيرد|Blackbeard|اللحية السوداء|ذو اللحية السوداء
أنجليكا|Angelica|انجيليكا
سالازار|Armando Salazar|الكابتن سالازار
هنري تيرنر|Henry Turner|هنري
كارينا|Carina Smyth|كارينا سميث
بينتل|Pintel|بنتل
راغيتي|Ragetti|أبو عين خشب
مارتي|Marty|مارتي القزم
كوتون|Cotton|أبو الببغاء
الحاكم سوان|Weatherby Swann|أبو إليزابيث|الحاكم
ساو فينغ|Sao Feng|ساو فنغ
الكابتن تيغ|Captain Teague|تيغ|أبو جاك
القرد جاك|Jack the Monkey|القرد
الكراكن|The Kraken|كراكن|الأخطبوط العملاق
ميرسر|Mercer|ميرسر
سيرينا|Syrena|حورية البحر سيرينا
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
