// squid: source of js/data/squid.js (build: node scripts/build-data.mjs squid). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/squid.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
سيونغ جي هون|Seong Gi-hun|جي هون|456|اللاعب 456|سونغ جي هون
تشو سانغ وو|Cho Sang-woo|سانغ وو|218|اللاعب 218
كانغ ساي بيوك|Kang Sae-byeok|ساي بيوك|067|اللاعبة 067
أوه إيل نام|Oh Il-nam|الشايب|العجوز|001|اللاعب 001
علي|Ali Abdul|علي عبدول|199|عبدول علي
جانغ ديوك سو|Jang Deok-su|ديوك سو|101|رجل العصابة
هان مي نيو|Han Mi-nyeo|مي نيو|212
الشرطي جون هو|Hwang Jun-ho|جون هو|الشرطي
الفرونت مان|Front Man|الرئيس|القائد|إن هو|هوانغ إن هو
جي يونغ|Ji-yeong|240
رجل المترو|The Recruiter|السيلزمان|البائع|صاحب الدكجي|غونغ يو
ثانوس|Thanos|230|الرابر|تشوي سو بونغ
هيون جو|Cho Hyun-ju|120
جون هي|Kim Jun-hee|222|الحامل|البنت الحامل
ميونغ غي|Lee Myung-gi|333|إم جي كوين
داي هو|Kang Dae-ho|388
جونغ باي|Park Jung-bae|390|صديق جي هون
غيوم جا|Jang Geum-ja|149|الأم العجوز
يونغ سيك|Park Yong-sik|007|ولد العجوز
نام غيو|Nam-gyu|124
نو إيول|Kang No-eul|القناصة|الحارسة|011
الشامانة|Seon-nyeo|044|سون نيو
مين سو|Park Min-su|125
سي مي|Se-mi|380
الدمية|Young-hee|يونغ هي|العروسة
الدكتور بيونغ جي|Byeong-gi|بيونغ جي|111|الدكتور
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
