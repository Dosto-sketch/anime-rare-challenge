// Question bank: hotd. Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]


const RHAENYRA = ["rhaenyra","rhaenyra targaryen","راينيرا","رانيرا","رينيرا","راينيرا تارغيريان"];
const DAEMON = ["daemon","daemon targaryen","دايمون","ديمون","دايمن"];
const VISERYS = ["viserys","king viserys","viserys i","فيسيريس","الملك فيسيريس"];
const AEGON2 = ["aegon","aegon ii","ايغون","ايغون الثاني","ايجون"];
const AEMOND = ["aemond","ايموند","اموند"];
const ALICENT = ["alicent","alicent hightower","اليسنت","أليسنت","اليسنت هايتاور"];
const OTTO = ["otto","otto hightower","اوتو","اوتو هايتاور"];
const CRISTON = ["criston","criston cole","كريستون","كريستون كول"];
const CORLYS = ["corlys","sea snake","كورليس","ثعبان البحر"];
const RHAENYS = ["rhaenys","رينيس","راينيس"];
const JACE = ["jacaerys","jace","جاكيريس","جيس"];
const LUKE = ["lucerys","luke","لوسيريس","لوك"];
const HELAENA = ["helaena","هيلينا","هيلاينا"];
const LARYS = ["larys","larys strong","clubfoot","لاريس","لاريس سترونغ"];
const LAENA = ["laena","laena velaryon","لاينا","لينا"];
const BAELA = ["baela","بايلا"];
const RHAENA = ["rhaena","راينا"];
const MYSARIA = ["mysaria","white worm","ميساريا","الدوده البيضاء"];

export const HOTD_QUESTIONS = [
  { q: "اذكر فردًا من عائلة تارغيريان في المسلسل", a: [
    ["راينيرا","Rhaenyra",22,RHAENYRA], ["دايمون","Daemon",20,DAEMON], ["فيسيريس","Viserys",12,VISERYS], ["إيغون الثاني","Aegon II",12,AEGON2],
    ["إيموند","Aemond",10,AEMOND], ["جاكيريس","Jacaerys",6,JACE], ["هيلينا","Helaena",5,HELAENA], ["لوسيريس","Lucerys",5,LUKE],
    ["رينيس","Rhaenys",5,RHAENYS], ["بايلا","Baela",2,BAELA], ["راينا","Rhaena",1,RHAENA],
  ]},
  { q: "اذكر تنينًا من تنانين المسلسل", a: [
    ["فهاجار","Vhagar",20,["vhagar","فهاجار","فاغار","فهاغار"]], ["كاراكسيس","Caraxes",18,["caraxes","كاراكسيس","الدوده الدمويه"]],
    ["سيراكس","Syrax",12,["syrax","سيراكس"]], ["صن فاير","Sunfyre",10,["sunfyre","صن فاير"]], ["ميليس","Meleys",8,["meleys","ميليس","الملكه الحمراء"]],
    ["فيرماكس","Vermax",6,["vermax","فيرماكس"]], ["أراكس","Arrax",6,["arrax","اراكس"]], ["سي سموك","Seasmoke",6,["seasmoke","سي سموك"]],
    ["دريم فاير","Dreamfyre",4,["dreamfyre","دريم فاير"]], ["فيرميثور","Vermithor",4,["vermithor","فيرميثور"]],
    ["سيلفر وينغ","Silverwing",3,["silverwing","سيلفر وينغ"]], ["تيساريون","Tessarion",3,["tessarion","تيساريون"]],
  ]},
  { q: "اذكر فردًا من عائلة هايتاور", a: [
    ["أليسنت","Alicent",40,ALICENT], ["أوتو","Otto",35,OTTO], ["غواين","Gwayne",15,["gwayne","غواين"]], ["أورموند","Ormund",10,["ormund","اورموند"]],
  ]},
  { q: "اذكر عضوًا في فريق «الخُضر»", a: [
    ["أليسنت","Alicent",22,ALICENT], ["إيغون الثاني","Aegon II",18,AEGON2], ["إيموند","Aemond",18,AEMOND], ["أوتو","Otto",15,OTTO],
    ["كريستون كول","Criston Cole",15,CRISTON], ["لاريس","Larys",6,LARYS], ["هيلينا","Helaena",6,HELAENA],
  ]},
  { q: "اذكر عضوًا في فريق «السود»", a: [
    ["راينيرا","Rhaenyra",28,RHAENYRA], ["دايمون","Daemon",25,DAEMON], ["كورليس","Corlys",10,CORLYS], ["رينيس","Rhaenys",10,RHAENYS],
    ["جاكيريس","Jacaerys",10,JACE], ["لوسيريس","Lucerys",7,LUKE], ["بايلا","Baela",5,BAELA], ["راينا","Rhaena",3,RHAENA],
    ["آدم","Addam",2,["addam","addam velaryon","ادم"]],
  ]},
  { q: "اذكر فردًا من عائلة فيلاريون", a: [
    ["كورليس","Corlys",30,CORLYS], ["رينيس","Rhaenys",25,RHAENYS], ["لاينور","Laenor",15,["laenor","لاينور"]], ["لاينا","Laena",12,LAENA],
    ["جاكيريس","Jacaerys",6,JACE], ["لوسيريس","Lucerys",6,LUKE], ["بايلا","Baela",3,BAELA], ["آدم","Addam",3,["addam","addam velaryon","ادم"]],
  ]},
  { q: "اذكر فارسًا في الحرس الملكي", a: [
    ["كريستون كول","Criston Cole",35,CRISTON], ["الأخوان كارغيل","Arryk & Erryk Cargyll",20,["cargyll","arryk","erryk","كارغيل","اريك","ايريك"]],
    ["هارولد ويسترلينغ","Harrold Westerling",15,["harrold","westerling","هارولد","ويسترلينغ"]], ["ستيفون داركلين","Steffon Darklyn",10,["steffon","darklyn","ستيفون","داركلين"]],
    ["لورينت ماربراند","Lorent Marbrand",8,["lorent","marbrand","لورينت","ماربراند"]], ["ريكارد ثورن","Rickard Thorne",6,["rickard thorne","ريكارد ثورن"]],
    ["ويليس فيل","Willis Fell",6,["willis","willis fell","ويليس"]],
  ]},
  { q: "اذكر مكانًا في المسلسل", a: [
    ["كينغز لاندينغ","King's Landing",25,["kings landing","king's landing","كينغز لاندينغ","مرسى الملك"]], ["دراغونستون","Dragonstone",25,["dragonstone","دراغونستون"]],
    ["دريفتمارك","Driftmark",12,["driftmark","دريفتمارك"]], ["هارنهال","Harrenhal",12,["harrenhal","هارنهال"]], ["ستورمز إند","Storm's End",8,["storms end","storm's end","ستورمز اند"]],
    ["أولدتاون","Oldtown",6,["oldtown","اولدتاون"]], ["الستيبستونز","The Stepstones",6,["stepstones","الستيبستونز","الصخور المتدرجه"]],
    ["حفرة التنانين","Dragonpit",6,["dragonpit","dragon pit","حفره التنانين"]],
  ]},
  { q: "اذكر حدثًا أو معركة كبيرة", a: [
    ["رقصة التنانين","Dance of the Dragons",30,["dance of the dragons","رقصه التنانين","الحرب الاهليه"]],
    ["الدم والجبن","Blood and Cheese",15,["blood and cheese","الدم والجبن"]], ["معركة روكس ريست","Rook's Rest",15,["rooks rest","rook's rest","روكس ريست"]],
    ["معركة الستيبستونز","Battle of the Stepstones",12,["battle of the stepstones","stepstones","معركه الستيبستونز"]],
    ["مقتل لوسيريس فوق ستورمز إند","Death of Lucerys",10,["storms end","death of lucerys","مقتل لوسيريس","موت لوك"]],
    ["معركة المضيق","Battle of the Gullet",10,["gullet","battle of the gullet","معركه المضيق","الغولت"]],
    ["معركة فوق عين الإله","Battle above the Gods Eye",8,["gods eye","god's eye","عين الاله"]],
  ]},
  { q: "اذكر فردًا من عائلة سترونغ", a: [
    ["لاريس","Larys",40,LARYS], ["هاروين","Harwin",35,["harwin","harwin strong","هاروين","كاسر العظام"]], ["لايونيل","Lyonel",25,["lyonel","lyonel strong","لايونيل"]],
  ]},
  { q: "اذكر زوجة من زوجات دايمون", a: [
    ["راينيرا","Rhaenyra",45,RHAENYRA], ["لاينا","Laena",35,LAENA], ["ريا رويس","Rhea Royce",20,["rhea","rhea royce","ريا","ريا رويس"]],
  ]},
  { q: "اذكر ابنًا أو ابنة لراينيرا", a: [
    ["جاكيريس","Jacaerys",30,JACE], ["لوسيريس","Lucerys",25,LUKE], ["جوفري","Joffrey",15,["joffrey","جوفري"]],
    ["إيغون الثالث","Aegon III",12,["aegon iii","aegon the younger","ايغون الثالث","ايغون الصغير"]], ["فيسيريس الثاني","Viserys II",10,["viserys ii","فيسيريس الثاني"]],
    ["فيسينيا","Visenya",8,["visenya","فيسينيا"]],
  ]},
  { q: "اذكر ابنًا أو ابنة لأليسنت", a: [
    ["إيغون الثاني","Aegon II",35,AEGON2], ["إيموند","Aemond",35,AEMOND], ["هيلينا","Helaena",20,HELAENA], ["دايرون","Daeron",10,["daeron","دايرون"]],
  ]},
  { q: "اذكر شخصية من بلاط الملك فيسيريس في البداية", a: [
    ["فيسيريس","Viserys",25,VISERYS], ["راينيرا","Rhaenyra",15,RHAENYRA], ["دايمون","Daemon",15,DAEMON], ["أوتو","Otto",15,OTTO],
    ["أليسنت","Alicent",15,ALICENT], ["إيما آرين","Aemma Arryn",8,["aemma","aemma arryn","ايما","ايما ارين"]], ["كورليس","Corlys",7,CORLYS],
  ]},
  { q: "اذكر شخصية ثانوية مشهورة في المسلسل", a: [
    ["ميساريا","Mysaria",20,MYSARIA], ["كريستون كول","Criston Cole",15,CRISTON], ["لاريس","Larys",15,LARYS],
    ["هاروين","Harwin",10,["harwin","harwin strong","هاروين"]], ["أليس ريفرز","Alys Rivers",10,["alys","alys rivers","اليس","اليس ريفرز"]],
    ["آدم","Addam",8,["addam","addam velaryon","ادم"]], ["هيو","Hugh",6,["hugh","hugh hammer","هيو"]], ["أولف","Ulf",6,["ulf","ulf white","اولف"]],
    ["الدم والجبن","Blood & Cheese",10,["blood and cheese","الدم والجبن"]],
  ]},
  { q: "اذكر لقبًا مشهورًا في المسلسل", a: [
    ["بهجة المملكة","Realm's Delight",30,["realm's delight","realms delight","بهجه المملكه","فرحه المملكه"]],
    ["الأمير المارق","Rogue Prince",30,["rogue prince","الامير المارق","الامير الضال"]],
    ["الملكة التي لم تكن","Queen Who Never Was",15,["queen who never was","الملكه التي لم تكن"]],
    ["سيد فلي بوتوم","Lord of Flea Bottom",15,["lord of flea bottom","flea bottom","سيد فلي بوتوم"]],
    ["ثعبان البحر","Sea Snake",10,["sea snake","ثعبان البحر"]],
  ]},
  { q: "اذكر شخصًا ركب التنين فهاجار", a: [
    ["إيموند","Aemond",50,AEMOND], ["لاينا","Laena",30,LAENA], ["فيسينيا الفاتحة","Visenya",15,["visenya","فيسينيا"]], ["بايلون","Baelon",5,["baelon","بايلون"]],
  ]},
  { q: "اذكر بيتًا نبيلًا له دور في المسلسل", a: [
    ["تارغيريان","Targaryen",25,["targaryen","تارغيريان"]], ["هايتاور","Hightower",20,["hightower","هايتاور"]], ["فيلاريون","Velaryon",18,["velaryon","فيلاريون"]],
    ["سترونغ","Strong",8,["strong","سترونغ"]], ["براثيون","Baratheon",8,["baratheon","براثيون"]], ["ستارك","Stark",8,["stark","ستارك"]],
    ["لانستر","Lannister",6,["lannister","لانستر"]], ["آرين","Arryn",4,["arryn","ارين"]], ["تَلي","Tully",3,["tully","تلي"]],
  ]},
];
