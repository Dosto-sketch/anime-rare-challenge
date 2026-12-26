// friends: source of js/data/friends.js (build: node scripts/build-data.mjs friends). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/friends.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
روس|Ross Geller|روس غيلر|روس جيلر
رايتشل|Rachel Green|ريتشل|راشيل|رايتشل غرين
مونيكا|Monica Geller|مونيكا غيلر
تشاندلر|Chandler Bing|شاندلر|تشاندلر بينغ
جوي|Joey Tribbiani|جوي تريبياني
فيبي|Phoebe Buffay|فيبي بوفيه
غانثر|Gunther|جانثر|قنثر
جانيس|Janice|جانس
مايك|Mike Hannigan|مايك هانيغان
إيميلي|Emily Waltham|ايميلي
كارول|Carol Willick|كارول
سوزان|Susan Bunch|سوزان
بن|Ben Geller|بين
إيما|Emma Geller-Greene|ايما
ريتشارد|Richard Burke|ريتشارد|الدكتور ريتشارد
إستيل|Estelle Leonard|استيل|وكيلة جوي
جاك غيلر|Jack Geller|أبو مونيكا|أبو روس|جاك
جودي غيلر|Judy Geller|أم مونيكا|أم روس|جودي
أورسولا|Ursula Buffay|اورسولا|توأم فيبي
فرانك|Frank Buffay Jr.|فرانك الصغير|أخو فيبي
بول|Paul Stevens|بول
تشارلي|Charlie Wheeler|شارلي
باري|Barry Farber|باري|دكتور الأسنان
ديفيد|David|ديفيد العالم
مستر هيكلز|Mr. Heckles|هيكلز|الجار
كاثي|Kathy|كاثي
جولي|Julie|جولي
بيت|Pete Becker|بيت|المليونير
جيل|Jill Green|جيل
إيمي|Amy Green|ايمي
تريغر|Mr. Treeger|تريجر|حارس العمارة
تاغ|Tag Jones|تاج
إيدي|Eddie Menuek|ايدي
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
