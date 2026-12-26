// jp: source of js/data/jp.js (build: node scripts/build-data.mjs jp). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/jp.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
آلان غرانت|Alan Grant|الدكتور غرانت|غرانت|آلان جرانت
إيلي ساتلر|Ellie Sattler|ايلي|الدكتورة ساتلر
إيان مالكوم|Ian Malcolm|مالكوم|ايان
جون هاموند|John Hammond|هاموند|صاحب الحديقة
دينيس نيدري|Dennis Nedry|نيدري|المبرمج السمين
أوين غريدي|Owen Grady|اوين|كريس برات
كلير ديرينغ|Claire Dearing|كلير
هنري وو|Henry Wu|الدكتور وو|وو
تيم|Tim Murphy|تيم مورفي
ليكس|Lex Murphy|ليكس مورفي
راي أرنولد|Ray Arnold|ارنولد|صامويل جاكسون
مولدون|Robert Muldoon|روبرت مولدون
زاك|Zach Mitchell|زاك ميتشل
غراي|Gray Mitchell|غراي ميتشل
ميزي|Maisie Lockwood|ميزي لوكوود
دودجسون|Lewis Dodgson|لويس دودجسون
تي ريكس|Tyrannosaurus Rex|تيرانوصور|الريكس|ركسي|التي ركس
الفيلوسيرابتور|Velociraptor|رابتور|الرابتر|فيلوسيرابتور
ترايسيراتوبس|Triceratops|ترايسيراتوبس|أبو ثلاث قرون|ثلاثي القرون
براكيوصور|Brachiosaurus|براكيوسورس|أبو رقبة طويلة|براكيوسوروس
ديلوفوصور|Dilophosaurus|ديلوفوسورس|اللي يتفل سم
موساصور|Mosasaurus|موزاصور|موساسورس
سبينوصور|Spinosaurus|سبينوسورس|سبينوصوروس
ستيغوصور|Stegosaurus|ستيجوسورس|ستيغوسورس
بتيرانودون|Pteranodon|بتيرانودون|التيروصور|تيرانودون
أنكيلوصور|Ankylosaurus|انكيلوسورس|أنكيلوسورس
غاليميموس|Gallimimus|جاليميموس
كومبي|Compsognathus|كومبسوغناثوس|الكومبي
باراسورولوفوس|Parasaurolophus|باراسورولوفس
إندومينوس ريكس|Indominus Rex|اندومينوس|الإندومينوس
إندورابتور|Indoraptor|الإندورابتور
كارنوتوروس|Carnotaurus|كارنوتورس
جيغانوتوصور|Giganotosaurus|جيجانوتوسورس|جيغا
بلو|Blue|بلو الرابتور|الرابتور بلو
باكيسيفالوصور|Pachycephalosaurus|باكيسيفالوسورس|أبو راس قوي
ثيريزينوصور|Therizinosaurus|ثيريزينوسورس|أبو أظافر طويلة
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
