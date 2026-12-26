// mha: source of js/data/mha.js (build: node scripts/build-data.mjs mha). The people are here, one a line: Arabic | English | other
// spellings. The questions are in data-src/plus/mha.txt, where a name that is not here stands for itself (OWN).
const PEOPLE = `
ديكو|Izuku Midoriya|ميدوريا|ايزوكو|ميدوريا إيزوكو
باكوغو|Katsuki Bakugou|باكوجو|كاتشان|كاتسكي
تودوروكي|Shouto Todoroki|شوتو|شوتو تودوروكي
أول مايت|Toshinori Yagi|اولمايت|توشينوري|all might
أوراراكا|Ochako Uraraka|اوتشاكو|اورافيتي
إيدا|Tenya Iida|تينيا|تينيا ايدا
كيريشيما|Eijirou Kirishima|ريد رايوت
كاميناري|Denki Kaminari|دينكي
مومو|Momo Yaoyorozu|يايوروزو|موموكا
أسوي|Tsuyu Asui|تسويو|تسو|الضفدعة
توكويامي|Fumikage Tokoyami|توكويومي
مينيتا|Minoru Mineta|مينتا
جيرو|Kyouka Jirou|كيوكا
مينا أشيدو|Mina Ashido|اشيدو|مينا
سيرو|Hanta Sero|هانتا
هاغاكوري|Tooru Hagakure|تورو|البنت الشفافة
أوجيرو|Mashirao Ojiro|ابو ذيل
شوجي|Mezou Shouji|ميزو
أوياما|Yuuga Aoyama|يوغا
ساتو|Rikidou Satou|ساتو ريكيدو
كودا|Kouji Kouda|كوجي
أيزاوا|Shouta Aizawa|ايرايزر هيد|إيريزر هيد
إنديفور|Enji Todoroki|انديفر|إنجي
هوكس|Keigo Takami|هوك|كيغو
شيغاراكي|Tomura Shigaraki|تومورا|شيجاراكي
دابي|Dabi|تويا|تويا تودوروكي
توغا|Himiko Toga|هيميكو|توجا
أول فور ون|All For One|اول فور وان|شيغاراكي الكبير
ميريو|Mirio Togata|ليميليون
نيجيري|Nejire Hadou|هادو
تاماكي|Tamaki Amajiki|اماجيكي|سان ايتر
إيري|Eri|ايري الصغيرة
شينسو|Hitoshi Shinsou|هيتوشي
تويس|Jin Bubaigawara|تويس
مستر كومبرس|Atsuhiro Sako|كومبرس
سبينر|Shuuichi Iguchi|سبنر
ستين|Chizome Akaguro|قاتل الأبطال|ستاين
أوفرهول|Kai Chisaki|اوفر هول|تشيساكي
برزنت مايك|Hizashi Yamada|بريزنت مايك
ميدنايت|Nemuri Kayama|مدنايت
كوروغيري|Kurogiri|كوروجيري
ميركو|Rumi Usagiyama|ميروكو|الأرنبة
غران تورينو|Sorahiko Torino|جران تورينو
المدير نيزو|Nezu|نيزو
إيناسا|Inasa Yoarashi|يواراشي
مونوما|Neito Monoma|نيتو
كيندو|Itsuka Kendou|ايتسكا
ليدي ناغانت|Kaina Tsutsumi|ناغانت
ماونت ليدي|Yuu Takeyama|ماونتن ليدي
كاموي وودز|Shinji Nishiya|كاموي
سير نايت آي|Mirai Sasaki|نايت اي
بست جينيست|Tsunagu Hakamada|جينست|بيست جينست
غيغانتوماكيا|Gigantomachia|جيجانتوماكيا
إنكو|Inko Midoriya|أم ديكو
`;
export const E = Object.fromEntries(PEOPLE.trim().split("\n").map((l, i) => { const [ar, en, ...al] = l.split("|"); return ["p" + i, [ar, en, 50, [ar, en.toLowerCase(), ...al]]]; }));
export const Q = [];
export const OWN = true;
