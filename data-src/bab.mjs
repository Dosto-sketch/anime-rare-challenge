// bab: source of js/data/bab.js (build: node scripts/build-data.mjs bab). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/bab.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
أبو عصام|Abu Issam|الحكيم أبو عصام|الحكيم
أبو شهاب|Abu Shehab|العكيد أبو شهاب|ابو شهاب العكيد
معتز|Mutaz|العكيد معتز
أم عصام|Umm Issam|سعاد|سعاد خانم
عصام|Issam|عصام الحلاق
النمس|Al-Nims|النمس الكذاب
أبو جودت|Abu Jawdat|رئيس المخفر|أبو جودة
أبو غالب|Abu Ghalib|أبو غالب بياع البليلة
أبو حاتم|Abu Hatem|القهوجي أبو حاتم
أبو بدر|Abu Badr|أبو بدر
فوزية|Fawzia|زوجة أبو بدر
الإدعشري|Al-Idashari|الادعشري|إدعشري
أبو النار|Abu Al-Nar|عكيد حارة أبو النار
الزعيم أبو صالح|Abu Saleh|أبو صالح|الزعيم
صطيف|Stayf|صطيف الأعمى|الأعمى
فريال|Ferial|فريال خانم
لطفية|Lutfiyya|لطفية بنت فريال
بوران|Buran|بوران خانم
هدى|Huda|هدى
دلال|Dalal|دلال
جميلة|Jamila|جميلة
أبو بشير|Abu Bashir|أبو بشير الفران
أبو مرزوق|Abu Marzouq|أبو مرزوق الخضرجي
أبو إبراهيم|Abu Ibrahim|أبو إبراهيم بياع القماش
أم زكي|Umm Zaki|الداية أم زكي|الداية
أم جوزيف|Umm Joseph|ام جوزيف
مأمون بيك|Mamoun Bek|مأمون
أبو ساطور|Abu Satour|ابو ساطور
رياض|Riad|رياض
خاطر|Khater|خاطر
إبراهيم|Ibrahim|ابراهيم
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
