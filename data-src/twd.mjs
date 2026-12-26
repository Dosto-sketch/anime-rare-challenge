// twd: source of js/data/twd.js (build: node scripts/build-data.mjs twd). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/twd.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
ريك غرايمز|Rick Grimes|ريك|الشريف ريك|ريك جرايمز
داريل|Daryl Dixon|دارل|داريل ديكسون
نيغان|Negan|نيجان|نيغن
غلين|Glenn Rhee|جلين|غلين ري
ماغي|Maggie Greene|ماجي|ماغي غرين
ميشون|Michonne|ميشون هوثورن
كارول|Carol Peletier|كارول بيليتير
كارل|Carl Grimes|كارل غرايمز|كورال
شين|Shane Walsh|شين والش
لوري|Lori Grimes|لوري غرايمز
هيرشل|Hershel Greene|هيرشل غرين|هرشل
بيث|Beth Greene|بيث غرين
ميرل|Merle Dixon|ميرل ديكسون
الحاكم|The Governor|الجفرنر|فيليب|الغوفرنر
أندريا|Andrea|اندريا
ديل|Dale Horvath|ديل
صوفيا|Sophia|صوفيا
مورغان|Morgan Jones|مورجان
غابرييل|Gabriel Stokes|الأب غابرييل|جابرييل
يوجين|Eugene Porter|يوجين
أبراهام|Abraham Ford|ابراهام
روزيتا|Rosita Espinosa|روزيتا
ساشا|Sasha Williams|ساشا
تايريس|Tyreese Williams|تايريس
آرون|Aaron|ارون
إيزيكيل|Ezekiel|الملك إيزيكيل|ازيكيل
جيسوس|Paul Rovia|بول روفيا
ألفا|Alpha|الفا
بيتا|Beta|بيتا
ليديا|Lydia|ليديا
جوديث|Judith Grimes|جوديث
سيمون|Simon|سايمون
دوايت|Dwight|دوايت
تي دوغ|T-Dog|تي دوق
كوني|Connie|كوني
غريغوري|Gregory|جريجوري
ديانا|Deanna Monroe|ديانا
إينيد|Enid|انيد
تارا|Tara Chambler|تارا
جيري|Jerry|جيري
بوب|Bob Stookey|بوب
غاريث|Gareth|جاريث
لوسيل|Lucille|مضرب نيغان|المضرب
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
