// mario: source of js/data/mario.js (build: node scripts/build-data.mjs mario). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/mario.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
ماريو|Mario|سوبر ماريو
لويجي|Luigi|لويجي أخو ماريو
الأميرة بيتش|Princess Peach|بيتش|الأميرة
باوزر|Bowser|بوزر|الوحش باوزر
يوشي|Yoshi|يوشي الديناصور
تود|Toad|تود الفطر
ديزي|Princess Daisy|الأميرة ديزي
روزالينا|Rosalina|روزالينا
واريو|Wario|واريو
والويجي|Waluigi|والويجي
دونكي كونغ|Donkey Kong|دونكي كونج|القرد
ديدي كونغ|Diddy Kong|ديدي كونج
باوزر جونيور|Bowser Jr.|باوزر الصغير
كوبا تروبا|Koopa Troopa|كوبا|السلحفاة
غومبا|Goomba|جومبا|الفطر الشرير
بو|Boo|بو الشبح|الشبح
شاي غاي|Shy Guy|شاي قاي|المقنع
بوليت بيل|Bullet Bill|الرصاصة|بوليت
بيرانا بلانت|Piranha Plant|النبتة|الوردة آكلة اللحوم|نبتة بيرانا
توديت|Toadette|توديت
كابي|Cappy|القبعة كابي
دراي بونز|Dry Bones|السلحفاة العظمية
لاكيتو|Lakitu|لاكيتو|أبو سحابة
بوم بوم|Bob-omb|بوب أومب|القنبلة|بوبومب
تشين تشومب|Chain Chomp|الكرة المربوطة|تشين شومب
كاميك|Kamek|ماجيكوبا|الساحر
ثوومب|Thwomp|الصخرة
واغلر|Wiggler|الدودة
توادسورث|Toadsworth|تود العجوز
هامر برو|Hammer Bro|أبو مطرقة
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
