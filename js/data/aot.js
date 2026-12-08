// Question bank: aot. Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]

const EREN = ["eren","eren yeager","eren jaeger","ايرين","ايرين ييغر","ارين","ايرن","ايرين ياغر"];
const MIKASA = ["mikasa","mikasa ackerman","ميكاسا","ميكاسا اكرمان"];
const ARMIN = ["armin","armin arlert","ارمين","ارمين ارليرت","آرمين"];
const LEVI = ["levi","levi ackerman","ليفاي","ليفاي اكرمان","ليفي","الكابتن ليفاي"];
const ERWIN = ["erwin","erwin smith","ايروين","ايروين سميث","اروين"];
const HANGE = ["hange","hanji","hange zoe","هانجي","هانج","هانجي زوي"];
const REINER = ["reiner","reiner braun","راينر","راينر براون"];
const ANNIE = ["annie","annie leonhart","آني","اني","اني ليونهارت"];
const BERTHOLDT = ["bertholdt","bertolt","bertholdt hoover","بيرتولت","برتولد","بيرتهولدت"];
const ZEKE = ["zeke","zeke yeager","زيك","زيك ييغر"];
const JEAN = ["jean","jean kirstein","جان","جين كيرشتاين","جان كيرشتاين"];
const CONNIE = ["connie","connie springer","كوني","كوني سبرينغر"];
const SASHA = ["sasha","sasha blouse","ساشا","ساشا براوس"];
const HISTORIA = ["historia","historia reiss","krista","christa","هيستوريا","كريستا","هيستوريا ريس"];
const YMIR = ["ymir","يمير","يامير"];
const PIECK = ["pieck","pieck finger","بيك","بيك فينغر"];
const PORCO = ["porco","porco galliard","galliard","بوركو","غاليارد","بوركو غاليارد"];
const GRISHA = ["grisha","grisha yeager","غريشا","غريشا ييغر"];
const KENNY = ["kenny","kenny ackerman","كيني","كيني اكرمان"];

export const AOT_QUESTIONS = [
  { q: "اذكر عضوًا في فيلق الاستطلاع", a: [
    ["ليفاي","Levi",22,LEVI], ["إيرين","Eren",15,EREN], ["ميكاسا","Mikasa",12,MIKASA], ["آرمين","Armin",10,ARMIN],
    ["إيروين","Erwin",10,ERWIN], ["هانجي","Hange",8,HANGE], ["جان","Jean",6,JEAN], ["كوني","Connie",4,CONNIE],
    ["ساشا","Sasha",4,SASHA], ["هيستوريا","Historia",3,HISTORIA], ["موبليت","Moblit",2,["moblit","موبليت"]],
    ["بيترا","Petra",2,["petra","petra ral","بيترا"]], ["ميك","Mike Zacharias",2,["mike","miche","mike zacharias","ميك","ميكي","ميك زكارياس"]],
  ]},
  { q: "اذكر أحد العمالقة التسعة", a: [
    ["العملاق المهاجم","Attack Titan",20,["attack titan","العملاق المهاجم","المهاجم","عملاق الهجوم"]],
    ["العملاق الضخم","Colossal Titan",18,["colossal titan","colossal","العملاق الضخم","العملاق الهائل","الضخم"]],
    ["العملاق المدرّع","Armored Titan",15,["armored titan","armoured titan","المدرع","العملاق المدرع"]],
    ["العملاقة الأنثى","Female Titan",12,["female titan","العملاقه الانثى","العملاق الانثى","الانثى"]],
    ["العملاق الوحش","Beast Titan",10,["beast titan","العملاق الوحش","الوحش","القرد"]],
    ["العملاق المؤسس","Founding Titan",10,["founding titan","founder","العملاق المؤسس","المؤسس"]],
    ["عملاق الفك","Jaw Titan",6,["jaw titan","عملاق الفك","الفك"]],
    ["عملاق العربة","Cart Titan",5,["cart titan","عملاق العربه","العربه"]],
    ["عملاق المطرقة الحربية","War Hammer Titan",4,["war hammer titan","warhammer","المطرقه الحربيه","عملاق المطرقه"]],
  ]},
  { q: "اذكر شخصًا ورث أحد العمالقة التسعة", a: [
    ["إيرين","Eren",22,EREN], ["راينر","Reiner",15,REINER], ["آني","Annie",12,ANNIE], ["بيرتولت","Bertholdt",10,BERTHOLDT],
    ["زيك","Zeke",10,ZEKE], ["آرمين","Armin",8,ARMIN], ["يمير","Ymir",6,YMIR], ["غريشا","Grisha",5,GRISHA],
    ["بوركو","Porco",4,PORCO], ["بيك","Pieck",3,PIECK], ["مارسيل","Marcel",2,["marcel","marcel galliard","مارسيل"]],
    ["لارا تايبور","Lara Tybur",2,["lara","lara tybur","لارا","لارا تايبور"]], ["فريدا","Frieda Reiss",1,["frieda","frieda reiss","فريدا"]],
  ]},
  { q: "اذكر أحد الأسوار الثلاثة", a: [
    ["سور ماريا","Wall Maria",40,["maria","wall maria","ماريا","سور ماريا"]],
    ["سور روز","Wall Rose",35,["rose","wall rose","روز","سور روز"]],
    ["سور سينا","Wall Sina",25,["sina","wall sina","سينا","سور سينا"]],
  ]},
  { q: "اذكر أحد محاربي مارلي", a: [
    ["راينر","Reiner",25,REINER], ["آني","Annie",18,ANNIE], ["بيرتولت","Bertholdt",15,BERTHOLDT], ["زيك","Zeke",12,ZEKE],
    ["بيك","Pieck",10,PIECK], ["بوركو","Porco",8,PORCO], ["مارسيل","Marcel",5,["marcel","marcel galliard","مارسيل"]],
    ["فالكو","Falco",4,["falco","falco grice","فالكو"]], ["غابي","Gabi",3,["gabi","gabi braun","غابي","جابي"]],
  ]},
  { q: "اذكر عضوًا في فرقة ليفاي (أي فرقة من فرقه)", a: [
    ["إيرين","Eren",20,EREN], ["بيترا","Petra",12,["petra","petra ral","بيترا"]], ["ميكاسا","Mikasa",12,MIKASA],
    ["آرمين","Armin",10,ARMIN], ["أولو","Oluo",10,["oluo","auruo","اولو","اورو"]], ["إلد","Eld",8,["eld","eld jinn","الد","ايلد"]],
    ["غونتر","Gunther",8,["gunther","gunter","غونتر"]], ["جان","Jean",8,JEAN], ["كوني","Connie",5,CONNIE],
    ["ساشا","Sasha",5,SASHA], ["هيستوريا","Historia",2,HISTORIA],
  ]},
  { q: "اذكر أحد خريجي الدفعة 104", a: [
    ["إيرين","Eren",18,EREN], ["ميكاسا","Mikasa",14,MIKASA], ["آرمين","Armin",12,ARMIN], ["جان","Jean",10,JEAN],
    ["كوني","Connie",8,CONNIE], ["ساشا","Sasha",8,SASHA], ["راينر","Reiner",7,REINER], ["آني","Annie",7,ANNIE],
    ["بيرتولت","Bertholdt",5,BERTHOLDT], ["هيستوريا","Historia",5,HISTORIA], ["يمير","Ymir",4,YMIR],
    ["ماركو","Marco",2,["marco","marco bodt","ماركو"]],
  ]},
  { q: "اذكر قائدًا أو ضابطًا في جيش الجزيرة", a: [
    ["إيروين","Erwin",22,ERWIN], ["ليفاي","Levi",20,LEVI], ["هانجي","Hange",14,HANGE],
    ["بيكسيس","Pixis",12,["pixis","dot pixis","بيكسيس"]], ["كيث شاديس","Keith Shadis",10,["shadis","keith","keith shadis","شاديس","كيث"]],
    ["نايل دوك","Nile Dok",8,["nile","nile dok","نايل","نايل دوك"]], ["هانز","Hannes",6,["hannes","هانز","هانيس"]],
    ["زاكلي","Darius Zackly",5,["zackly","zachary","darius zackly","زاكلي","داريوس زاكلي"]], ["ريكو","Rico",3,["rico","rico brzenska","ريكو"]],
  ]},
  { q: "اذكر فردًا من عائلة أكرمان", a: [
    ["ليفاي","Levi",35,LEVI], ["ميكاسا","Mikasa",35,MIKASA], ["كيني","Kenny",22,KENNY], ["كوشيل","Kuchel",8,["kuchel","kuchel ackerman","كوشيل"]],
  ]},
  { q: "اذكر فردًا من السلالة الملكية (فريتز / ريس)", a: [
    ["هيستوريا","Historia",35,HISTORIA], ["رود ريس","Rod Reiss",20,["rod","rod reiss","رود","رود ريس"]],
    ["فريدا","Frieda Reiss",15,["frieda","frieda reiss","فريدا"]], ["أوري","Uri Reiss",12,["uri","uri reiss","اوري"]],
    ["يمير فريتز","Ymir Fritz",8,["ymir fritz","يمير فريتز","المؤسسه يمير"]], ["كارل فريتز","Karl Fritz",6,["karl fritz","king fritz","كارل فريتز","الملك فريتز"]],
    ["دينا فريتز","Dina Fritz",4,["dina","dina fritz","دينا","دينا فريتز"]],
  ]},
  { q: "اذكر معدّة أو سلاحًا يستخدمه الجنود", a: [
    ["جهاز المناورة ثلاثي الأبعاد","ODM Gear",40,["odm","odm gear","3dmg","3d maneuver gear","المناوره","جهاز المناوره","المناوره ثلاثيه الابعاد","الثري دي"]],
    ["السيوف","Blades",20,["blades","swords","السيوف","السيف","النصال"]],
    ["رماح الرعد","Thunder Spears",15,["thunder spear","thunder spears","رماح الرعد","رمح الرعد"]],
    ["المدافع","Cannons",8,["cannon","cannons","المدافع","مدفع"]],
    ["مسدس الإشارة","Flare Gun",7,["flare","flare gun","مسدس الاشاره","الاشاره","الطلقه الضوئيه"]],
    ["جهاز المناورة المضاد للأفراد","Anti-personnel ODM",5,["anti personnel","anti-personnel odm","المضاد للافراد","مسدسات كيني"]],
    ["الخيول","Horses",5,["horse","horses","الخيول","الحصان","خيل"]],
  ]},
  { q: "اذكر شخصية من مارلي (غير محاربي العمالقة)", a: [
    ["غابي","Gabi",20,["gabi","gabi braun","غابي","جابي"]], ["فالكو","Falco",18,["falco","falco grice","فالكو"]],
    ["ويلي تايبور","Willy Tybur",15,["willy","willy tybur","ويلي","ويلي تايبور"]], ["ماغاث","Magath",12,["magath","theo magath","ماغاث","ماجاث"]],
    ["كولت","Colt",10,["colt","colt grice","كولت"]], ["يلينا","Yelena",8,["yelena","يلينا","ييلينا"]],
    ["أونيانكوبون","Onyankopon",7,["onyankopon","اونيانكوبون"]], ["أودو","Udo",5,["udo","اودو"]], ["زوفيا","Zofia",5,["zofia","زوفيا"]],
  ]},
  { q: "اذكر نوعًا من العمالقة أو عملاقًا غير التسعة", a: [
    ["العملاق الطائش","Pure Titan",25,["pure titan","pure","العملاق الطائش","الطائش","عملاق عادي"]],
    ["العملاق الشاذ","Abnormal",22,["abnormal","aberrant","العملاق الشاذ","الشاذ","غير طبيعي"]],
    ["العملاق المبتسم","Smiling Titan",15,["smiling titan","العملاق المبتسم","المبتسم","عملاق دينا"]],
    ["عملاق رود ريس","Rod Reiss Titan",12,["rod reiss titan","عملاق رود","عملاق رود ريس"]],
    ["عمالقة الأسوار","Wall Titans",12,["wall titans","عمالقه الاسوار","عمالقه السور"]],
    ["سوني وبين","Sawney & Bean",8,["sawney","bean","سوني","بين"]],
    ["عملاق إلسي","Ilse's Titan",6,["ilse","ilse titan","عملاق الزي","الزي"]],
  ]},
  { q: "اذكر مكانًا في عالم هجوم العمالقة", a: [
    ["شيغانشينا","Shiganshina",22,["shiganshina","شيغانشينا","شيجانشينا"]], ["جزيرة باراديس","Paradis",15,["paradis","باراديس","جزيره باراديس"]],
    ["تروست","Trost",12,["trost","تروست"]], ["مارلي","Marley",12,["marley","مارلي"]], ["ليبيريو","Liberio",10,["liberio","ليبيريو"]],
    ["ستوهيس","Stohess",6,["stohess","ستوهيس"]], ["غابة الأشجار العملاقة","Forest of Giant Trees",6,["giant trees","forest","غابه الاشجار العملاقه","الغابه"]],
    ["قلعة أوتغارد","Utgard Castle",5,["utgard","utgard castle","اوتغارد","قلعه اوتغارد"]], ["راغاكو","Ragako",4,["ragako","راغاكو"]],
    ["ميتراس","Mitras",4,["mitras","ميتراس"]], ["كارانيس","Karanes",4,["karanes","كارانيس"]],
  ]},
  { q: "اذكر شخصية من الييغريست أو المتطوعين", a: [
    ["يلينا","Yelena",30,["yelena","يلينا","ييلينا"]], ["فلوك","Floch",25,["floch","floch forster","فلوك"]],
    ["أونيانكوبون","Onyankopon",15,["onyankopon","اونيانكوبون"]], ["زيك","Zeke",12,ZEKE],
    ["لويز","Louise",10,["louise","لويز"]], ["إيرين","Eren",8,EREN],
  ]},
  { q: "اذكر شخصية من الشرطة العسكرية أو فرقة كيني", a: [
    ["كيني","Kenny",30,KENNY], ["نايل دوك","Nile Dok",20,["nile","nile dok","نايل","نايل دوك"]],
    ["آني","Annie",10,ANNIE], ["هيتش","Hitch",10,["hitch","hitch dreyse","هيتش"]], ["مارلو","Marlo",10,["marlo","marlowe","مارلو"]],
    ["تراوت","Traute",10,["traute","traute caven","تراوت"]], ["دجيل سانيس","Djel Sannes",5,["sannes","djel sannes","سانيس"]],
    ["رالف","Ralph",5,["ralph","رالف"]],
  ]},
  { q: "اذكر مصطلحًا أو قوة في عالم هجوم العمالقة", a: [
    ["الدمدمة","The Rumbling",20,["rumbling","the rumbling","الدمدمه","الهدير","الزلزله"]],
    ["الإحداثية","The Coordinate",15,["coordinate","the coordinate","الاحداثيه"]],
    ["التصلّب","Hardening",15,["hardening","التصلب","تصلب"]],
    ["المسارات","Paths",12,["paths","المسارات","المسار"]],
    ["مؤخرة الرقبة","The Nape",12,["nape","the nape","مؤخره الرقبه","الرقبه","القفا"]],
    ["مصل العمالقة","Titan Serum",10,["serum","titan serum","المصل","مصل العمالقه"]],
    ["الإلديين","Eldians",8,["eldian","eldians","الالديين","الالديان","الالدي"]],
    ["الدم الملكي","Royal Blood",5,["royal blood","الدم الملكي"]],
    ["لعنة يمير","Curse of Ymir",3,["curse of ymir","لعنه يمير","ال 13 سنه","13 سنه"]],
  ]},
  { q: "اذكر عضوًا في التحالف الأخير ضد الدمدمة", a: [
    ["ميكاسا","Mikasa",15,MIKASA], ["آرمين","Armin",15,ARMIN], ["ليفاي","Levi",12,LEVI], ["هانجي","Hange",10,HANGE],
    ["جان","Jean",10,JEAN], ["كوني","Connie",8,CONNIE], ["راينر","Reiner",8,REINER], ["آني","Annie",7,ANNIE],
    ["بيك","Pieck",5,PIECK], ["ماغاث","Magath",4,["magath","theo magath","ماغاث","ماجاث"]],
    ["غابي","Gabi",3,["gabi","gabi braun","غابي","جابي"]], ["فالكو","Falco",3,["falco","falco grice","فالكو"]],
  ]},
  { q: "اذكر جنديًا من الحامية", a: [
    ["بيكسيس","Pixis",30,["pixis","dot pixis","بيكسيس"]], ["هانز","Hannes",25,["hannes","هانز","هانيس"]],
    ["ريكو","Rico",15,["rico","rico brzenska","ريكو"]], ["إيان ديتريش","Ian Dietrich",10,["ian","ian dietrich","ايان"]],
    ["ميتابي","Mitabi",8,["mitabi","ميتابي"]], ["كيتز","Kitz Woermann",7,["kitz","kitz woermann","كيتز"]], ["آنكا","Anka",5,["anka","انكا"]],
  ]},
  { q: "اذكر أكلة ارتبطت بساشا", a: [
    ["البطاطس","Potato",55,["potato","potatoes","البطاطس","بطاطا","بطاطس","البطاطا المسلوقه"]],
    ["اللحم","Meat",30,["meat","اللحم","لحم"]], ["الخبز","Bread",10,["bread","الخبز","خبز"]], ["الحساء","Stew",5,["stew","soup","الحساء","الشوربه"]],
  ]},
  { q: "اذكر شخصية من ماضي ليفاي", a: [
    ["كيني","Kenny",30,KENNY], ["إيروين","Erwin",25,ERWIN], ["إيزابيل","Isabel",15,["isabel","isabel magnolia","ايزابيل"]],
    ["فارلان","Farlan",15,["farlan","farlan church","فارلان"]], ["كوشيل","Kuchel",10,["kuchel","kuchel ackerman","كوشيل"]], ["هانجي","Hange",5,HANGE],
  ]},
  { q: "اذكر شخصية من عائلة إيرين أو ماضيه", a: [
    ["كارلا","Carla",25,["carla","carla yeager","كارلا"]], ["غريشا","Grisha",25,GRISHA], ["زيك","Zeke",15,ZEKE],
    ["هانز","Hannes",15,["hannes","هانز","هانيس"]], ["دينا","Dina Fritz",8,["dina","dina fritz","دينا"]],
    ["كيث شاديس","Keith Shadis",7,["shadis","keith","keith shadis","شاديس","كيث"]], ["ميكاسا","Mikasa",5,MIKASA],
  ]},
  { q: "اذكر عضوًا قديمًا في فيلق الاستطلاع (قبل الدفعة 104)", a: [
    ["إيروين","Erwin",20,ERWIN], ["ليفاي","Levi",20,LEVI], ["هانجي","Hange",15,HANGE],
    ["ميك","Mike Zacharias",12,["mike","miche","mike zacharias","ميك","ميكي"]], ["موبليت","Moblit",8,["moblit","موبليت"]],
    ["بيترا","Petra",8,["petra","petra ral","بيترا"]], ["أولو","Oluo",6,["oluo","auruo","اولو","اورو"]],
    ["نانابا","Nanaba",5,["nanaba","نانابا"]], ["غيلغار","Gelgar",3,["gelgar","غيلغار"]], ["نيس","Ness",3,["ness","نيس"]],
  ]},
  { q: "اذكر قوسًا أو حدثًا كبيرًا في القصة", a: [
    ["سقوط شيغانشينا","Fall of Shiganshina",20,["fall of shiganshina","سقوط شيغانشينا","سقوط السور"]],
    ["معركة تروست","Battle of Trost",15,["trost","battle of trost","معركه تروست"]],
    ["العودة إلى شيغانشينا","Return to Shiganshina",12,["return to shiganshina","استعاده شيغانشينا","العوده الى شيغانشينا","استعاده سور ماريا"]],
    ["العملاقة الأنثى","Female Titan Arc",12,["female titan arc","قوس العملاقه الانثى","البعثه 57"]],
    ["تمرد الجزيرة","Uprising",10,["uprising","التمرد","الانقلاب","تمرد"]],
    ["صراع العمالقة","Clash of the Titans",10,["clash of the titans","صراع العمالقه"]],
    ["هجوم ليبيريو","Raid on Liberio",10,["liberio raid","raid on liberio","هجوم ليبيريو","ليبيريو"]],
    ["الدمدمة","The Rumbling",6,["rumbling","the rumbling","الدمدمه","الهدير"]],
    ["المعركة الأخيرة","Final Battle",5,["final battle","المعركه الاخيره","معركه السماء والارض","heaven and earth"]],
  ]},
];
