// Question bank: got. Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]


const JON = ["jon","jon snow","جون","جون سنو","جون سنو","aegon targaryen"];
const ARYA = ["arya","arya stark","اريا","آريا","اريا ستارك"];
const SANSA = ["sansa","sansa stark","سانسا","سانسا ستارك"];
const NED = ["ned","eddard","ned stark","eddard stark","نيد","نيد ستارك","ادارد"];
const BRAN = ["bran","bran stark","براندون","بران","بران ستارك","الغراب ذو الثلاث عيون"];
const ROBB = ["robb","robb stark","روب","روب ستارك"];
const CATELYN = ["catelyn","catelyn stark","كاتلين","كاتلين ستارك"];
const TYRION = ["tyrion","tyrion lannister","تيريون","تيريون لانستر","العفريت"];
const CERSEI = ["cersei","cersei lannister","سيرسي","سيرسي لانستر"];
const JAIME = ["jaime","jaime lannister","kingslayer","جايمي","جيمي لانستر","جايمي لانستر","قاتل الملك"];
const TYWIN = ["tywin","tywin lannister","تايوين","تايوين لانستر"];
const JOFFREY = ["joffrey","joffrey baratheon","جوفري","جوفري براثيون"];
const DANY = ["daenerys","dany","daenerys targaryen","khaleesi","دينيريس","دنيريس","دانيريس","خاليسي","ام التنانين","دينيرس"];
const ROBERT = ["robert","robert baratheon","روبرت","روبرت براثيون"];
const STANNIS = ["stannis","stannis baratheon","ستانيس","ستانيس براثيون"];
const VARYS = ["varys","فاريس","العنكبوت"];
const LITTLEFINGER = ["littlefinger","petyr baelish","baelish","ليتل فينغر","بيتر بيليش","الاصبع الصغير","بيليش"];
const HOUND = ["hound","the hound","sandor","sandor clegane","الكلب","ساندور","ساندور كليغان"];
const MOUNTAIN = ["mountain","the mountain","gregor","gregor clegane","الجبل","غريغور","غريغور كليغان"];
const BRIENNE = ["brienne","brienne of tarth","برين","براين","برين اوف تارث"];
const BRONN = ["bronn","برون"];
const OBERYN = ["oberyn","oberyn martell","red viper","اوبرين","اوبيرين","الافعى الحمراء"];
const SAM = ["sam","samwell","samwell tarly","سام","سامويل","سامويل تارلي"];
const JORAH = ["jorah","jorah mormont","جورا","جوراه","جورا مورمونت"];
const BARRISTAN = ["barristan","barristan selmy","باريستان","باريستان سيلمي"];
const AEMON = ["aemon","maester aemon","ايمون","المايستر ايمون"];

export const GOT_QUESTIONS = [
  { q: "اذكر فردًا من عائلة ستارك", a: [
    ["جون سنو","Jon Snow",22,JON], ["آريا","Arya",20,ARYA], ["سانسا","Sansa",15,SANSA], ["نيد ستارك","Ned Stark",15,NED],
    ["بران","Bran",10,BRAN], ["روب","Robb",8,ROBB], ["كاتلين","Catelyn",5,CATELYN], ["ريكون","Rickon",3,["rickon","ريكون"]],
    ["بينجين","Benjen",2,["benjen","بنجين","بينجين"]],
  ]},
  { q: "اذكر فردًا من عائلة لانستر", a: [
    ["تيريون","Tyrion",30,TYRION], ["سيرسي","Cersei",25,CERSEI], ["جايمي","Jaime",22,JAIME], ["تايوين","Tywin",15,TYWIN],
    ["جوفري","Joffrey",5,JOFFREY], ["كيفان","Kevan",2,["kevan","كيفان"]], ["لانسل","Lancel",1,["lancel","لانسل"]],
  ]},
  { q: "اذكر فردًا من عائلة تارغيريان", a: [
    ["دينيريس","Daenerys",40,DANY], ["فيسيريس","Viserys",15,["viserys","فيسيريس"]], ["جون سنو (إيغون)","Jon Snow / Aegon",10,JON],
    ["رايغار","Rhaegar",10,["rhaegar","رايغار","ريجار"]], ["الملك المجنون إيريس","Aerys (Mad King)",10,["aerys","mad king","ايريس","الملك المجنون"]],
    ["المايستر إيمون","Maester Aemon",8,AEMON], ["رايلا","Rhaella",3,["rhaella","رايلا"]], ["إيغون الفاتح","Aegon the Conqueror",4,["aegon the conqueror","conqueror","ايغون الفاتح","الفاتح"]],
  ]},
  { q: "اذكر تنينًا من تنانين دينيريس", a: [
    ["دروغون","Drogon",45,["drogon","دروغون","دروجون"]], ["رايغال","Rhaegal",30,["rhaegal","رايغال","ريجال"]], ["فيسيريون","Viserion",25,["viserion","فيسيريون"]],
  ]},
  { q: "اذكر بيتًا نبيلًا (عائلة كبيرة) في ويستروس", a: [
    ["ستارك","Stark",20,["stark","starks","ستارك"]], ["لانستر","Lannister",20,["lannister","لانستر","لانيستر"]], ["تارغيريان","Targaryen",18,["targaryen","تارغيريان","تارجاريان"]],
    ["براثيون","Baratheon",12,["baratheon","براثيون","باراثيون"]], ["غريجوي","Greyjoy",8,["greyjoy","غريجوي","جريجوي"]], ["تايريل","Tyrell",8,["tyrell","تايريل"]],
    ["مارتل","Martell",6,["martell","مارتل"]], ["تَلي","Tully",4,["tully","تلي","تالي"]], ["آرين","Arryn",2,["arryn","ارين"]], ["بولتون","Bolton",2,["bolton","بولتون"]],
  ]},
  { q: "اذكر ملكًا أو ملكة جلس على العرش الحديدي", a: [
    ["روبرت براثيون","Robert Baratheon",25,ROBERT], ["جوفري","Joffrey",22,JOFFREY], ["تومن","Tommen",12,["tommen","تومن"]],
    ["سيرسي","Cersei",12,CERSEI], ["الملك المجنون إيريس","Aerys",12,["aerys","mad king","ايريس","الملك المجنون"]],
    ["إيغون الفاتح","Aegon the Conqueror",10,["aegon the conqueror","conqueror","ايغون الفاتح","الفاتح"]],
    ["فيسيريس الأول","Viserys I",4,["viserys i","viserys","فيسيريس الاول","فيسيريس"]], ["مايغور القاسي","Maegor",3,["maegor","مايغور"]],
  ]},
  { q: "اذكر مكانًا في ويستروس أو إيسوس", a: [
    ["وينترفيل","Winterfell",18,["winterfell","وينترفيل","وينترفل"]], ["كينغز لاندينغ","King's Landing",18,["kings landing","king's landing","كينغز لاندينغ","كينجز لاندنج","مرسى الملك"]],
    ["الجدار","The Wall",12,["wall","the wall","الجدار","السور"]], ["ميرين","Meereen",8,["meereen","ميرين"]], ["دراغونستون","Dragonstone",8,["dragonstone","دراغونستون","صخره التنين"]],
    ["كاسترلي روك","Casterly Rock",6,["casterly rock","كاسترلي روك"]], ["برافوس","Braavos",6,["braavos","برافوس"]], ["دورن","Dorne",6,["dorne","دورن"]],
    ["الجزر الحديدية","Iron Islands",5,["iron islands","الجزر الحديديه"]], ["القلعة السوداء","Castle Black",5,["castle black","القلعه السوداء"]],
    ["هايغاردن","Highgarden",4,["highgarden","هايغاردن"]], ["ريفرران","Riverrun",2,["riverrun","ريفرران"]], ["هارنهال","Harrenhal",2,["harrenhal","هارنهال"]],
  ]},
  { q: "اذكر عضوًا في الحرس الليلي", a: [
    ["جون سنو","Jon Snow",35,JON], ["سام","Samwell",25,SAM], ["جيور مورمونت","Jeor Mormont",12,["jeor","jeor mormont","lord commander mormont","جيور","جيور مورمونت"]],
    ["أليسر ثورن","Alliser Thorne",10,["alliser","alliser thorne","اليسر","اليسر ثورن"]], ["بينجين","Benjen",6,["benjen","بنجين","بينجين"]],
    ["المايستر إيمون","Maester Aemon",6,AEMON], ["بيب","Pyp",3,["pyp","بيب"]], ["غرين","Grenn",3,["grenn","غرين"]],
  ]},
  { q: "اذكر مستشارًا أو عضوًا في المجلس الصغير", a: [
    ["تيريون","Tyrion",20,TYRION], ["ليتل فينغر","Littlefinger",20,LITTLEFINGER], ["فاريس","Varys",20,VARYS],
    ["بايسل","Pycelle",10,["pycelle","بايسل"]], ["نيد ستارك","Ned Stark",10,NED], ["تايوين","Tywin",8,TYWIN],
    ["دافوس","Davos",6,["davos","davos seaworth","دافوس"]], ["برون","Bronn",6,BRONN],
  ]},
  { q: "اذكر فردًا من عائلة براثيون", a: [
    ["روبرت","Robert",30,ROBERT], ["ستانيس","Stannis",25,STANNIS], ["رينلي","Renly",20,["renly","رينلي"]], ["جوفري","Joffrey",8,JOFFREY],
    ["تومن","Tommen",5,["tommen","تومن"]], ["شيرين","Shireen",5,["shireen","شيرين"]], ["ميرسيلا","Myrcella",4,["myrcella","ميرسيلا"]],
    ["جيندري","Gendry",3,["gendry","جيندري"]],
  ]},
  { q: "اذكر فردًا من عائلة غريجوي", a: [
    ["ثيون","Theon",45,["theon","theon greyjoy","ثيون","ريك"]], ["يارا","Yara",25,["yara","asha","يارا"]],
    ["يورون","Euron",18,["euron","يورون"]], ["بالون","Balon",12,["balon","بالون"]],
  ]},
  { q: "اذكر فردًا من عائلة تايريل", a: [
    ["مارجري","Margaery",40,["margaery","margery","مارجري","مارغري"]], ["أولينا","Olenna",30,["olenna","queen of thorns","اولينا","ملكه الاشواك"]],
    ["لوراس","Loras",20,["loras","لوراس"]], ["ميس","Mace",10,["mace","ميس"]],
  ]},
  { q: "اذكر شخصية من دورن", a: [
    ["أوبرين","Oberyn",45,OBERYN], ["إيلاريا","Ellaria",20,["ellaria","ايلاريا"]], ["دوران","Doran",12,["doran","دوران"]],
    ["أفاعي الرمال","Sand Snakes",10,["sand snakes","obara","tyene","nymeria sand","افاعي الرمال","اوبارا","تايين"]],
    ["تريستان","Trystane",8,["trystane","تريستان"]], ["آريو هوتاه","Areo Hotah",5,["areo","hotah","اريو","هوتاه"]],
  ]},
  { q: "اذكر سيفًا أو سلاحًا مشهورًا", a: [
    ["الإبرة","Needle",25,["needle","الابره","نيدل"]], ["المخلب الطويل","Longclaw",20,["longclaw","المخلب الطويل","لونغكلو"]],
    ["الثلج","Ice",12,["ice","الثلج","سيف نيد"]], ["حافظ القسم","Oathkeeper",12,["oathkeeper","حافظ القسم"]],
    ["خنجر الفاليري","Valyrian Steel Dagger",10,["valyrian dagger","catspaw","dagger","الخنجر","خنجر الفاليري","الخنجر الفاليري"]],
    ["نحيب الأرملة","Widow's Wail",8,["widow's wail","widows wail","نحيب الارمله"]], ["قلب البلوط","Heartsbane",5,["heartsbane","قلب البلوط"]],
    ["جالب النور","Lightbringer",5,["lightbringer","جالب النور"]], ["الفجر","Dawn",3,["dawn","الفجر"]],
  ]},
  { q: "اذكر شخصية من وراء الجدار", a: [
    ["إيغريت","Ygritte",25,["ygritte","ايغريت","ايجريت"]], ["تورموند","Tormund",25,["tormund","تورموند"]], ["مانس رايدر","Mance Rayder",18,["mance","mance rayder","مانس","مانس رايدر"]],
    ["ملك الليل","Night King",12,["night king","ملك الليل"]], ["جيلي","Gilly",8,["gilly","جيلي"]], ["كراستر","Craster",6,["craster","كراستر"]],
    ["وون وون","Wun Wun",3,["wun wun","وون وون","العملاق"]], ["أوريل","Orell",3,["orell","اوريل"]],
  ]},
  { q: "اذكر ذئبًا من ذئاب أبناء ستارك", a: [
    ["غوست","Ghost",30,["ghost","غوست","الشبح"]], ["نايميريا","Nymeria",22,["nymeria","نايميريا","نيميريا"]],
    ["غراي ويند","Grey Wind",14,["grey wind","greywind","غراي ويند"]], ["سمر","Summer",12,["summer","سمر","الصيف"]],
    ["ليدي","Lady",12,["lady","ليدي"]], ["شاغي دوغ","Shaggydog",10,["shaggydog","shaggy dog","شاغي دوغ"]],
  ]},
  { q: "اذكر شخصية رافقت دينيريس أو حرستها", a: [
    ["جورا","Jorah",25,JORAH], ["ميساندي","Missandei",18,["missandei","ميساندي"]], ["غراي وورم","Grey Worm",18,["grey worm","غراي وورم"]],
    ["باريستان","Barristan",12,BARRISTAN], ["داريو","Daario",10,["daario","داريو"]], ["تيريون","Tyrion",8,TYRION],
    ["خال دروغو","Khal Drogo",5,["drogo","khal drogo","دروغو","خال دروغو"]], ["فاريس","Varys",4,VARYS],
  ]},
  { q: "اذكر فارسًا في الحرس الملكي", a: [
    ["جايمي","Jaime",30,JAIME], ["الكلب ساندور","The Hound",20,HOUND], ["باريستان","Barristan",15,BARRISTAN], ["الجبل غريغور","The Mountain",12,MOUNTAIN],
    ["آرثر داين","Arthur Dayne",10,["arthur dayne","dayne","ارثر داين","سيف الصباح"]], ["ميرين ترانت","Meryn Trant",8,["meryn","meryn trant","ميرين ترانت"]],
    ["لوراس","Loras",5,["loras","لوراس"]],
  ]},
  { q: "اذكر محاربًا أو مقاتلًا مشهورًا", a: [
    ["برين","Brienne",15,BRIENNE], ["الكلب ساندور","The Hound",15,HOUND], ["الجبل غريغور","The Mountain",12,MOUNTAIN], ["جايمي","Jaime",10,JAIME],
    ["برون","Bronn",10,BRONN], ["أوبرين","Oberyn",10,OBERYN], ["جون سنو","Jon Snow",10,JON], ["آريا","Arya",10,ARYA],
    ["سيريو فوريل","Syrio Forel",5,["syrio","syrio forel","سيريو","سيريو فوريل"]], ["آرثر داين","Arthur Dayne",3,["arthur dayne","ارثر داين"]],
  ]},
  { q: "اذكر دينًا أو إلهًا في عالم المسلسل", a: [
    ["السبعة","The Seven",25,["the seven","faith of the seven","السبعه","الالهه السبعه"]], ["سيد النور","Lord of Light",25,["lord of light","r'hllor","rhllor","سيد النور","اله النور","رهلور"]],
    ["الآلهة القديمة","Old Gods",20,["old gods","الالهه القديمه"]], ["الإله ذو الوجوه الكثيرة","Many-Faced God",15,["many faced god","many-faced god","الاله ذو الوجوه","بلا وجه","ذو الوجوه الكثيره"]],
    ["الإله الغريق","Drowned God",12,["drowned god","الاله الغريق"]], ["الفحل العظيم","Great Stallion",3,["great stallion","الفحل العظيم"]],
  ]},
  { q: "اذكر شخصية كانت في الزفاف الأحمر", a: [
    ["روب ستارك","Robb Stark",30,ROBB], ["كاتلين","Catelyn",25,CATELYN], ["والدر فراي","Walder Frey",18,["walder","walder frey","والدر","والدر فراي"]],
    ["تاليسا","Talisa",12,["talisa","تاليسا"]], ["روز بولتون","Roose Bolton",10,["roose","roose bolton","روز بولتون"]], ["غراي ويند","Grey Wind",5,["grey wind","غراي ويند"]],
  ]},
];
