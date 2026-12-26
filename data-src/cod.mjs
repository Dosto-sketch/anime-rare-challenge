// cod: source of js/data/cod.js (build: node scripts/build-data.mjs cod). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/cod.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
كابتن برايس|Captain Price|برايس|جون برايس
سوب|Soap MacTavish|سوب ماكتافيش|ماكتافيش|جوني
غوست|Ghost|جوست|سايمون رايلي|سايمون غوست رايلي|القناع
غاز|Gaz|قاز|كايل غاريك
رورتش|Roach|روتش|الصرصور
ماكاروف|Vladimir Makarov|فلاديمير ماكاروف|مكاروف
شيبرد|General Shepherd|الجنرال شيبرد|شيفرد
زاخاييف|Imran Zakhaev|زاكاييف|عمران زاخاييف
يوري|Yuri|يوري
وودز|Frank Woods|فرانك وودز
ميسون|Alex Mason|أليكس ميسون|مايسون
هدسون|Jason Hudson|جايسون هدسون
أدلر|Russell Adler|راسل أدلر
مينينديز|Raul Menendez|راؤول مينينديز|منينديز
ريزنوف|Viktor Reznov|فيكتور ريزنوف|رزنوف
كونيغ|König|كونيج|كونق
كروغر|Krueger|كروجر
ديمبسي|Tank Dempsey|تانك ديمبسي
نيكولاي|Nikolai Belinski|نيكولاي بيلينسكي
تاكيو|Takeo Masaki|تاكيو ماساكي
ريختوفن|Edward Richtofen|ريكتوفن|إدوارد ريختوفن
سامانثا|Samantha Maxis|سمانثا
لاسويل|Kate Laswell|لازويل
أليخاندرو|Alejandro Vargas|اليخاندرو
فرح|Farah Karim|فرح كريم
فاليريا|Valeria Garza
نيكتو|Nikto
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
