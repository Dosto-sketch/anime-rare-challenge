// monster: source of js/data/monster.js (build: node scripts/build-data.mjs monster)
// E: key: [Arabic, English, fame (lead about 140), aliases]. Q: [question, "answer keys"].

export const E = {
  "johan": ["يوهان ليبرت", "Johan Liebert", 140, ["johan","johan liebert","يوهان","يوهان ليبرت","جوهان"]],
  "tenma": ["الدكتور تينما", "Kenzou Tenma", 135, ["tenma","kenzo tenma","kenzou tenma","dr tenma","تينما","كينزو تينما","الدكتور تينما"]], // fame by hand
  "grimmer": ["فولفغانغ غريمر", "Wolfgang Grimmer", 85, ["grimmer","wolfgang grimmer","غريمر"]], // fame by hand
  "lunge": ["المفتش رونغه", "Heinrich Lunge", 80, ["lunge","heinrich lunge","inspector lunge","رونغه","لونغ","المفتش رونغه"]], // fame by hand
  "nina": ["نينا (آنا) ليبرت", "Anna Liebert", 90, ["nina","anna","nina fortner","anna liebert","نينا","انا","نينا فورتنر","انا ليبرت"]], // fame by hand
  "eva": ["إيفا هاينمان", "Eva Heinemann", 65, ["eva","eva heinemann","ايفا","ايفا هاينمان"]], // fame by hand
  "dieter": ["ديتر", "Dieter", 50, ["dieter","ديتر"]], // fame by hand
  "reest": ["مارتن", "Martin Reest", 34, ["martin","martin reest","مارتن"]],
  "reichwein": ["الدكتور رايشفاين", "Julius Reichwein", 35, ["reichwein","dr reichwein","رايشفاين"]], // fame by hand
  "roberto": ["روبرتو", "Roberto", 45, ["roberto","روبرتو"]], // fame by hand
  "braun": ["ريتشارد براون", "Richard Braun", 23, ["richard","richard braun","ريتشارد","ريتشارد براون"]],
  "bonaparta": ["فرانز بوناپرتا", "Franz Bonaparta", 45, ["bonaparta","franz bonaparta","klaus poppe","بوناپرتا","فرانز بوناپرتا","كلاوس بوبه"]], // fame by hand
  "gillen": ["رودي غيلين", "Rudy Gillen", 18, ["gillen","rudy gillen","غيلين"]],
  "rosso": ["روسو", "Rosso", 16, ["rosso","روسو"]],
  "heckel": ["أوتو هيكل", "Otto Heckel", 14, ["heckel","otto heckel","هيكل"]],
  "akanbou": ["أكانبو", "Akanbou", 13, ["akanbou","akanbo","اكانبو"]],
  "suk": ["يان سوك", "Jan Suk", 13, ["suk","jan suk","سوك","يان سوك"]],
  "lotte": ["لوته فرانك", "Lotte Frank", 12, ["lotte","لوته"]],
  "verdemann": ["فريتز فيردمان", "Fritz Verdemann", 12, ["verdemann","فيردمان"]],
  "schuwald": ["هانس جورج شوفالد", "Hans Georg Schuwald", 11, ["schuwald","شوفالد"]],
  "milan": ["ميلان كولاش", "Milan Kolasch", 10, ["milan","kolasch","ميلان"]],
  "dinger": ["راينهارد دينغر", "Reinhard Dinger", 9, ["dinger","دينغر"]],
  "udo": ["أودو هاينمان", "Udo Heinemann", 9, ["udo","اودو"]],
  "karl": ["كارل نويمان", "Karl Neumann", 9, ["karl","karl neumann","كارل"]],
  "lipsky": ["ياروميز ليبسكي", "Jaromír Lipský", 9, ["lipsky","ليبسكي"]],
  "geitel": ["الدكتور غايتل", "Dr. Geitel", 8, ["geitel","غايتل"]],
  "wolf": ["الجنرال وولف", "Helmut Wolf", 8, ["wolf","general wolf","وولف","الجنرال وولف"]],
  "peter_capek": ["بيتر تشابيك", "Peter Čapek", 25, ["capek","čapek","peter capek","تشابيك"]], // fame by hand
  "christof": ["كريستوف سيفيرنيخ", "Christof Sievernich", 9, ["christof","كريستوف"]],
  "fortner": ["عائلة فورتنر (والدا نينا بالتبني)", "The Fortners", 30, ["fortner","the fortners","عائله فورتنر"]], // fame by hand
  "margot": ["مارغوت لانغر", "Margot Langer", 25, ["margot","margot langer","مارغوت"]], // fame by hand
  "kinderheim": ["دار الأيتام 511 (كيندرهايم 511)", "Kinderheim 511", 110, ["kinderheim","kinderheim 511","511","كيندرهايم","كيندرهايم 511","دار الايتام 511"]], // fame by hand
  "red_rose": ["قصر الوردة الحمراء", "Red Rose Mansion", 80, ["red rose mansion","قصر الورده الحمراء","الورده الحمراء"]], // fame by hand
  "ruhenheim": ["روهنهايم", "Ruhenheim", 75, ["ruhenheim","روهنهايم"]], // fame by hand
  "dusseldorf": ["دوسلدورف", "Düsseldorf", 90, ["dusseldorf","düsseldorf","دوسلدورف"]], // fame by hand
  "prague": ["براغ", "Prague", 80, ["prague","براغ"]], // fame by hand
  "munich": ["ميونخ", "Munich", 75, ["munich","ميونخ"]], // fame by hand
  "frankfurt": ["فرانكفورت", "Frankfurt", 60, ["frankfurt","فرانكفورت"]], // fame by hand
  "heidelberg": ["هايدلبرغ", "Heidelberg", 65, ["heidelberg","هايدلبرغ"]], // fame by hand
  "berlin": ["برلين", "Berlin", 60, ["berlin","برلين"]], // fame by hand
  "eisler_hospital": ["مستشفى آيسلر التذكاري", "Eisler Memorial Hospital", 75, ["eisler memorial hospital","eisler","مستشفى ايسلر"]], // fame by hand
  "nameless_monster": ["الوحش الذي لا اسم له", "The Nameless Monster", 100, ["nameless monster","the nameless monster","الوحش الذي لا اسم له","الوحش بلا اسم"]], // fame by hand
  "urasawa": ["ناوكي أوراساوا", "Naoki Urasawa", 90, ["urasawa","naoki urasawa","اوراساوا","ناوكي اوراساوا"]], // fame by hand
  "madhouse": ["استوديو مادهاوس", "Madhouse", 80, ["madhouse","مادهاوس"]], // fame by hand
  "ed_make_it_home": ["For the Love of Life", "For the Love of Life", 60, ["for the love of life","فور ذا لاف اوف لايف"]], // fame by hand
  "ed_make_up": ["Make It Home", "Make It Home", 55, ["make it home","ميك ات هوم"]], // fame by hand
  "op_grain": ["Grain", "Grain", 70, ["grain","قرين"]], // fame by hand
  "cz": ["تشيكوسلوفاكيا", "Czechoslovakia", 85, ["czechoslovakia","czech","تشيكوسلوفاكيا","التشيك"]], // fame by hand
  "germany": ["ألمانيا", "Germany", 120, ["germany","west germany","east germany","المانيا"]], // fame by hand
  "japan": ["اليابان", "Japan", 70, ["japan","اليابان"]], // fame by hand
};

export const Q = [
  ["اذكر شخصية رئيسية في مونستر", "johan tenma nina grimmer lunge eva"],
  ["اذكر أحد التوأمين ليبرت", "johan nina"],
  ["اذكر شخصًا طارده يوهان أو قتله أو تلاعب به", "tenma nina grimmer roberto braun schuwald karl"],
  ["اذكر شخصًا طارد الدكتور تينما", "lunge roberto johan eva"],
  ["اذكر شخصًا ساعد الدكتور تينما في رحلته", "dieter grimmer reichwein gillen nina suk"],
  ["اذكر شخصًا من دار الأيتام 511", "johan grimmer roberto christof"],
  ["اذكر شخصًا عمل في مستشفى آيسلر", "tenma eva udo"],
  ["اذكر طبيبًا في مونستر", "tenma reichwein gillen udo"],
  ["اذكر محققًا أو شرطيًا في مونستر", "lunge suk braun"],
  ["اذكر مدينة في مونستر", "dusseldorf prague munich frankfurt heidelberg berlin ruhenheim"],
  ["اذكر دولة تدور فيها أحداث مونستر", "germany cz"],
  ["اذكر مكانًا مهمًا في ماضي يوهان", "kinderheim red_rose prague"],
  ["اذكر جهة أو شخصًا وراء صناعة مونستر", "urasawa madhouse"],
  ["اذكر أغنية من أغاني مونستر", "op_grain ed_make_it_home ed_make_up"],
  ["اذكر شخصًا مات في مدينة روهنهايم", "grimmer bonaparta roberto"],
  ["اذكر شخصًا حاول قتل يوهان", "tenma nina"],
  ["اذكر طفلًا ساعده تينما أو اعتنى به", "dieter johan"],
  ["اذكر شخصًا عانى من فقدان الذاكرة أو شخصية ثانية", "grimmer nina"],
  ["اذكر شخصًا قتله يوهان بيده في القصة", "udo fortner braun"],
  ["اذكر شخصًا مرتبطًا بتجارب تشيكوسلوفاكيا السرية أو بوناپرتا", "bonaparta peter_capek lipsky johan nina"],
  ["اذكر شخصًا مرتبطًا بجامعة هايدلبرغ أو طلابها", "nina karl lotte schuwald"],
  ["اذكر شخصًا كان في براغ خلال أحداث القصة", "nina suk grimmer tenma lunge roberto"],
  ["اذكر شخصًا رافق تينما أو عاش معه فترة", "dieter nina grimmer"],
  ["اذكر محققًا أو شخصًا حقّق في جرائم يوهان", "lunge braun suk tenma grimmer"],
  ["اذكر شخصًا كان طفلًا في القصة أو في الماضي", "dieter johan nina"],
];
