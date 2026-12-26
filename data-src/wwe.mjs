// wwe: source of js/data/wwe.js (build: node scripts/build-data.mjs wwe). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/wwe.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
جون سينا|John Cena|سينا
أندرتيكر|The Undertaker|الاندرتيكر|الحانوتي|الأندرتيكر
ذا روك|The Rock|دوين جونسون|روك
ستون كولد|Stone Cold Steve Austin|ستيف أوستن|ستون كولد ستيف اوستن
تريبل إتش|Triple H|تربل اتش|تريبل اتش|HHH
راندي أورتن|Randy Orton|اورتن|راندي
راي مستيريو|Rey Mysterio|ري مستيريو|ميستيريو|مستيريو
باتيستا|Batista|بتيستا|ديف باتيستا
شون مايكلز|Shawn Michaels|شون مايكل|HBK
هالك هوغان|Hulk Hogan|هوجان|هوغان
رومان رينز|Roman Reigns|رومان رينز|رينز|الزعيم القبلي
سيث رولينز|Seth Rollins|رولينز
دين أمبروز|Dean Ambrose|جون موكسلي|امبروز
بروك ليسنر|Brock Lesnar|ليسنر|بروك
كين|Kane|كين أخو أندرتيكر
إيدج|Edge|ايدج
كريس جيريكو|Chris Jericho|جيريكو
بيغ شو|Big Show|بيج شو
سي إم بانك|CM Punk|بانك
كودي رودز|Cody Rhodes|كودي
إيدي غيريرو|Eddie Guerrero|ايدي جيريرو|غيريرو
كورت أنغل|Kurt Angle|كيرت انجل|انجل
بوكر تي|Booker T|بوكرتي
ميك فولي|Mick Foley|مانكايند|كاكتس جاك|فولي
جيف هاردي|Jeff Hardy|جيف
مات هاردي|Matt Hardy|مات
غولدبيرغ|Goldberg|جولدبرج|قولدبرق
كوفي كينغستون|Kofi Kingston|كوفي
ذا ميز|The Miz|ميز
دانيال برايان|Daniel Bryan|برايان دانيالسون
براي وايت|Bray Wyatt|ذا فيند|وايت
فينس مكمان|Vince McMahon|فينس|مكمان|ماكمان
أندريه العملاق|André the Giant|اندريه
بريت هارت|Bret Hart|هارت|الهيتمان
ألتيميت ووريور|Ultimate Warrior|التمت واريور|المحارب
ريك فلير|Ric Flair|فلير
غريت خالي|The Great Khali|جريت كالي|كالي|خالي
مارك هنري|Mark Henry|هنري
شيمس|Sheamus|شيمس
إيه جي ستايلز|AJ Styles|ستايلز
كيفن أوينز|Kevin Owens|اوينز
سامي زين|Sami Zayn|سامي
منصور|Mansoor|منصور السعودي
مصطفى علي|Mustafa Ali|علي
فين بالور|Finn Bálor|بالور
درو ماكنتاير|Drew McIntyre|درو
ريا ريبلي|Rhea Ripley|ريبلي
بيكي لينش|Becky Lynch|بيكي
شارلوت فلير|Charlotte Flair|شارلوت
ساشا بانكس|Sasha Banks|ساشا|مرسيدس
بيانكا بيلير|Bianca Belair|بيانكا
تريش ستراتوس|Trish Stratus|تريش
ليتا|Lita|ليتا
جي أوسو|Jey Uso|جي اوسو|أوسو
جيمي أوسو|Jimmy Uso|جيمي
لوغان بول|Logan Paul|لوجان بول
بول هيمان|Paul Heyman|هيمان
هورنسووغل|Hornswoggle|القزم|هورنسواقل
ريكيشي|Rikishi|ركيشي
يوكوزونا|Yokozuna|يوكوزونا
أوماغا|Umaga|اوماجا
آر تروث|R-Truth|تروث
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
