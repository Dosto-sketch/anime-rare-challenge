// captain: source of js/data/captain.js (build: node scripts/build-data.mjs captain). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/captain.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
ماجد|Tsubasa Oozora|تسوباسا|ماجد كامل|الكابتن ماجد|كابتن ماجد
بسام|Kojirou Hyuuga|هيوغا|هيوجا|كوجيرو|النمر
ياسين|Tarou Misaki|ميساكي|تارو
وليد|Genzou Wakabayashi|واكاباياشي|الحارس وليد
رعد|Ken Wakashimazu|واكاشيمازو|الحارس رعد
مازن|Jun Misugi|ميسوغي|جون ميسوغي|مازن حلمي
عمر|Ryou Ishizaki|ايشيزاكي|عمار
غريب|Shingo Aoi|شينغو|اوي شينغو
لانا|Sanae Nakazawa|ساناي|لانا نامق|لمى
فواز|Roberto Hongo|روبرتو|فواز رشدي|المدرب فواز
شنايدر|Karl Heinz Schneider|كارل هاينز شنايدر|القيصر
كالتز|Hermann Kaltz|كالتس
مولر|Deuter Mueller|ميولر
بيير|El Cid Pierre|بيير الفرنسي
نابليون|Louis Napoleon|لويس نابليون
دياز|Juan Diaz|خوان دياز
باسكال|Alan Pascal|الان باسكال
هيرنانديز|Gino Hernandez|جينو هيرنانديز|هيرناندز
سانتانا|Carlos Santana|كارلوس سانتانا
ناتوريزا|Natureza|ناتشوريزا|ناتوريسا
ريفول|Rivaul|ريفالدو
فيكتورينو|Ramon Victorino|رامون فيكتورينو
جنتايل|Salvatore Gentile|جنتيلي
أنور|Masao Tachibana|التوأم انور
منير|Kazuo Tachibana|التوأم منير
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
