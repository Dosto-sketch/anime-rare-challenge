// pokemon: source of js/data/pokemon.js (build: node scripts/build-data.mjs pokemon). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/pokemon.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
آش|Ash Ketchum|اش كيتشوم|ساتوشي
ميستي|Misty|كاسومي
بروك|Brock|تاكيشي
جيسي|Jessie|جيسي فريق الرعد
جيمس|James|جيمس فريق الرعد
ميوث|Meowth|مياو|مياوث
البروفيسور أوك|Professor Oak|بروفيسور اوك|اوك
غاري|Gary Oak|جاري|جاري أوك
بيكاتشو|Pikachu|بيكاشو
تشارمندر|Charmander|شارمندر
تشارميليون|Charmeleon|شارميليون
تشاريزارد|Charizard|شاريزارد|شارزارد
سكويرتل|Squirtle|سكورتل
وارتورتل|Wartortle|وورتورتل
بلاستويز|Blastoise|بلاستويس
بولباسور|Bulbasaur|بلباصور|بولبصور
إيفيصور|Ivysaur|ايفيسور
فينوسور|Venusaur|فينصور
إيفي|Eevee|ايفي
فابوريون|Vaporeon|فابوريون
جولتيون|Jolteon|جولتيون
فلاريون|Flareon|فلاريون
إسبيون|Espeon|اسبيون
أمبريون|Umbreon|امبريون
سيلفيون|Sylveon|سلفيون
ليفيون|Leafeon|ليفيون
غلاسيون|Glaceon|جلاسيون
ميوتو|Mewtwo|ميو تو|ميوتو
ميو|Mew|ميو
سنورلاكس|Snorlax|سنورلاكس|كابيغون
جيغلي بف|Jigglypuff|جيجلي باف|جيجليبف|جيغليباف
سايداك|Psyduck|سيداك|البطة
غيارادوس|Gyarados|جيارادوس
ماجيكارب|Magikarp|ماجيكرب|السمكة
غينغار|Gengar|جنجار|جينجار
هونتر|Haunter|هانتر
غاستلي|Gastly|جاستلي
دراغونايت|Dragonite|دراجونايت
لوكاريو|Lucario|لوكاريو
غرينينجا|Greninja|جرينينجا
رايكوازا|Rayquaza|ريكوازا
كايوغر|Kyogre|كايوجر
غراودون|Groudon|جراودون
لوجيا|Lugia|لوغيا
هو-أوه|Ho-Oh|هواوه|هو اوه
أرتيكونو|Articuno|ارتكونو
زابدوس|Zapdos|زابدوس
مولتريس|Moltres|مولترس
أركيوس|Arceus|ارسيوس|اركيوس
ديالغا|Dialga|ديالجا
بالكيا|Palkia|بالكيا
غاردفوار|Gardevoir|جاردفوار
غارشومب|Garchomp|جارشومب
تايرانيتار|Tyranitar|تيرانيتار
رايتشو|Raichu|رايشو
أونيكس|Onix|اونكس
جيودود|Geodude|جيودود
ماشامب|Machamp|ماتشامب
ألاكازام|Alakazam|الاكازام
بيدجي|Pidgey|بيدجي
بيدجيوتو|Pidgeotto|بيدجوتو
كاتربي|Caterpie|كتربي
بترفري|Butterfree|باترفري
راتاتا|Rattata|راتاتا
زوبات|Zubat|زوبات
كوفينغ|Koffing|كوفينج
إيكانز|Ekans|اكنز
لابراس|Lapras|لابرس
توغيبي|Togepi|توجبي|توغبي
تشيكوريتا|Chikorita|شيكوريتا
سينداكويل|Cyndaquil|سنداكويل
توتودايل|Totodile|توتودايل
تريكو|Treecko|تريكو
تورتشيك|Torchic|تورشيك
مودكيب|Mudkip|مدكيب
بيبلوب|Piplup|بيبلب
تشيمتشار|Chimchar|شمشار
ترتويغ|Turtwig|تورتويج
فروكي|Froakie|فروكي
ديتو|Ditto|ديتو
فولبيكس|Vulpix|فلبكس
ناينتيلز|Ninetales|ناينتيلس
أركانين|Arcanine|اركناين
بونيتا|Ponyta|بونيتا
ستارميو|Starmie|ستارمي
ستاريو|Staryu|ستاريو
كيوبون|Cubone|كيوبون
سايذر|Scyther|سكايثر|سايثر
إلكترابز|Electabuzz|الكتابز
فولتورب|Voltorb|فولتورب
ماغنمايت|Magnemite|ماجنمايت
تشانسي|Chansey|شانسي
ميميكيو|Mimikyu|ميميكيو
راوليت|Rowlet|رولت
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
