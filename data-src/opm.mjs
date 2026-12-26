// opm: source of js/data/opm.js (build: node scripts/build-data.mjs opm). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/opm.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
سايتاما|Saitama|الأصلع|كابتن بولدي|البطل الأصلع
جينوس|Genos|السايبورغ الشيطاني|ديمون سايبورغ
كينغ|King|كنج|الملك
تاتسوماكي|Tatsumaki|تورنيدو|الإعصار المرعب
فوبوكي|Fubuki|عاصفة الجحيم
غارو|Garou|جارو|صياد الأبطال
بانغ|Bang|سيلفر فانغ|بانج
بوروس|Boros|لورد بوروس
سونيك|Speed-o'-Sound Sonic|سبيد سونيك|سونيك صاحب السرعة
مومن رايدر|Mumen Rider|راكب الدراجة|رايدر
ميتال بات|Metal Bat|المضرب المعدني|باد
زومبي مان|Zombieman|زومبيمان
أتوميك ساموراي|Atomic Samurai|الساموراي الذري
تشايلد إمبرور|Child Emperor|الإمبراطور الطفل|دوتي
بيغ غود|Pig God|بيج جود|إله الخنازير
درايف نايت|Drive Knight|فارس القيادة
فلاشي فلاش|Flashy Flash|فلاش
واتشدوغ مان|Watchdog Man|رجل كلب الحراسة
سوبر آلوي بلاك شاين|Superalloy Darkshine|دارك شاين|بلاك شاين
ميتال نايت|Metal Knight|بوفوي|الدكتور بوفوي
تانك توب ماستر|Tanktop Master|تانكتوب
بلاست|Blast|بلاست البطل رقم واحد
سويت ماسك|Sweet Mask|أماي ماسك|الوسيم
الدكتور كوسينو|Doctor Kuseno|كوسينو
أوروتشي|Orochi|ملك الوحوش أوروتشي
غوكيتسو|Gouketsu|جوكيتسو
ملك البحر العميق|Deep Sea King|ملك البحر|ملك أعماق البحار
كابوتو|Carnage Kabuto|كارنج كابوتو|الخنفساء
فتاة البعوض|Mosquito Girl|البعوضة|موسكيتو قيرل
الدكتور جينوس|Doctor Genus|دكتور جينوس|بيت التطور
سيريو|Suiryu|سويريو
تشارانكو|Charanko|تلميذ بانغ
فاكسين مان|Vaccine Man|رجل اللقاح
كرابلانتي|Crablante|الرجل السلطعون|السلطعون
هامر هيد|Hammerhead|هامرهيد|رأس المطرقة
سايكوس|Psykos|غيورو غيورو
بلاتينيوم سبيرم|Platinum Sperm|البلاتيني
إلدر سنتبيد|Elder Centipede|أم أربع وأربعين|الحريشة العملاقة
بلاك سبيرم|Black Sperm|الأسود
بومب|Bomb|أخو بانغ
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
