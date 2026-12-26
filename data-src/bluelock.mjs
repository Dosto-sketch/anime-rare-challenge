// bluelock: source of js/data/bluelock.js (build: node scripts/build-data.mjs bluelock). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/bluelock.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
إيساغي|Yoichi Isagi|ايساجي|يويتشي|يويتشي إيساغي
باتشيرا|Meguru Bachira|باشيرا|ميغورو
تشيغيري|Hyoma Chigiri|شيغيري|تشيجيري|هيوما
كونيغامي|Rensuke Kunigami|كونيجامي|رينسكي
ناغي|Seishiro Nagi|ناجي|سيشيرو
ريو ميكاغي|Reo Mikage|ريو|ميكاغي|ميكاجي
بارو|Shoei Barou|شويي بارو|الملك بارو
رين إيتوشي|Rin Itoshi|رين
ساي إيتوشي|Sae Itoshi|ساي
رايتشي|Jingo Raichi|جينغو
غاغامارو|Gin Gagamaru|جاجامارو
إيغاغوري|Gurimu Igarashi|ايغاراشي|ايجاجوري|الراهب
كوون|Wataru Kuon|كون واتارو
ناروهايا|Asahi Naruhaya|اساهي
إيمون|Okuhito Iemon|ايمون
إيمامورا|Yudai Imamura|يوداي
إيغو جينباتشي|Jinpachi Ego|ايغو|ايجو|جينباتشي
أنري تيري|Anri Teieri|انري
كاراسو|Tabito Karasu|تابيتو
أوتويا|Eita Otoya|ايتا
يوكيميا|Kenyu Yukimiya|كينيو
هيوري|Yo Hiori|يو هيوري
كورونا|Ranze Kurona|رانزي
كيورا|Jin Kiyora|جين كيورا
ناناسي|Nijiro Nanase|نيجيرو
أريو|Jyubei Aryu|جيوبي
توكيميتسو|Aoshi Tokimitsu|اوشي
شيدو|Ryusei Shidou|ريوسي شيدو|الشيطان شيدو
زانتيتسو|Zantetsu Tsurugi|تسوروغي
نيكو|Ikki Niko|ايكي نيكو
أوليفر آيكو|Oliver Aiku|ايكو|اوليفر
سيندو|Shuto Sendou|شوتو
كيرا|Ryosuke Kira|ريوسكي كيرا
نويل نوا|Noel Noa|نوا
مايكل كايزر|Michael Kaiser|كايزر|القيصر
أليكسيس نيس|Alexis Ness|نيس
كريس برنس|Chris Prince|برنس
مارك سنافي|Marc Snuffy|سنافي
لافينيو|Lavinho|لافينهو
جوليان لوكي|Julian Loki|لوكي
تشارلز شوفالييه|Charles Chevalier|تشارلز|شارل
دون لورنزو|Don Lorenzo|لورنزو
بوراتسوتا|Hirotoshi Buratsuta|رئيس الاتحاد
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
