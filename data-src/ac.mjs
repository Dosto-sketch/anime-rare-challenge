// ac: source of js/data/ac.js (build: node scripts/build-data.mjs ac). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/ac.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
إيزيو|Ezio Auditore|ايتزيو|إيزيو أوديتوري|اتزيو
ألتاير|Altaïr Ibn-La'Ahad|الطائر|الطائر بن لا أحد|التاير
كونور|Connor|راتونهاكيتون|كونر
إدوارد كينواي|Edward Kenway|ادوارد|إدوارد
هيثم كينواي|Haytham Kenway|هيثم
ديزموند|Desmond Miles|ديزموند مايلز
أرنو|Arno Dorian|ارنو دوريان
جيكوب فراي|Jacob Frye|جيكوب|جاكوب
إيفي فراي|Evie Frye|ايفي
بايك|Bayek|باييك|بايك السيوي
آيا|Aya|ايا|أمونيت
كاساندرا|Kassandra|كسندرا
أليكسيوس|Alexios|الكسيوس
إيفور|Eivor|ايفور
باسم|Basim Ibn Ishaq|باسم بن إسحاق
شاي كورماك|Shay Cormac|شاي
ناوي|Naoe|ناوه
ياسكي|Yasuke|ياسوكي
ليوناردو دافنشي|Leonardo da Vinci|دافنشي|ليوناردو
سيزاري بورجيا|Cesare Borgia|سيزار بورجيا
رودريغو بورجيا|Rodrigo Borgia|رودريجو
المعلم|Al Mualim|رشيد الدين سنان|شيخ الجبل
إليز|Élise de la Serre|اليز
لوسي|Lucy Stillman|لوسي ستيلمان
شون|Shaun Hastings|شون هاستنغز
ريبيكا|Rebecca Crane|ريبيكا كرين
ليلى حسن|Layla Hassan|ليلى
سيغورد|Sigurd|سيجورد
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
