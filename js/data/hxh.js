// Question bank: hxh. Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]


const GON = ["gon","gon freecss","غون","جون","قون","غون فريكس"];
const KILLUA = ["killua","killua zoldyck","كيلوا","كيلوا زولديك","كيلو"];
const KURAPIKA = ["kurapika","كورابيكا","كورابيكا"];
const LEORIO = ["leorio","ليوريو","ليوريو بارادنايت"];
const HISOKA = ["hisoka","هيسوكا"];
const CHROLLO = ["chrollo","chrollo lucilfer","كرولو","كلورو","كرولو لوسيلفر"];
const ILLUMI = ["illumi","illumi zoldyck","ايلومي","ايلومي زولديك"];
const NETERO = ["netero","isaac netero","نيتيرو","نيتيرو الرئيس","الرئيس نيتيرو"];
const GING = ["ging","ging freecss","جينغ","غينغ","جينج"];
const BISKY = ["biscuit","bisky","biscuit krueger","بيسكت","بيسكي","بيسكويت"];
const MERUEM = ["meruem","the king","ميرويم","الملك","مالك النمل"];
const PITOU = ["pitou","neferpitou","نيفربيتو","بيتو"];
const POUF = ["pouf","shaiapouf","شايابوف","بوف"];
const YOUPI = ["youpi","menthuthuyoupi","يوبي","منثوثويوبي"];
const ALLUKA = ["alluka","alluka zoldyck","الوكا","ألوكا"];
const WING = ["wing","وينغ","وينج"];
const SENRITSU = ["senritsu","سينريتسو"];
const PARISTON = ["pariston","pariston hill","باريستون"];
const GENTHRU = ["genthru","bomber","جينثرو","البومبر","المفجر"];

export const HXH_QUESTIONS = [
  { q: "اذكر واحدًا من الأصدقاء الأربعة الأساسيين", a: [
    ["غون","Gon",30,GON], ["كيلوا","Killua",30,KILLUA], ["كورابيكا","Kurapika",20,KURAPIKA], ["ليوريو","Leorio",20,LEORIO],
  ]},
  { q: "اذكر عضوًا في عصابة العناكب (فرقة الأشباح)", a: [
    ["كرولو","Chrollo",20,CHROLLO], ["هيسوكا","Hisoka",15,HISOKA], ["فيتان","Feitan",10,["feitan","فيتان"]],
    ["فينكس","Phinks",8,["phinks","فينكس"]], ["نوبوناغا","Nobunaga",8,["nobunaga","نوبوناغا","نوبوناجا"]], ["ماتشي","Machi",8,["machi","ماتشي","ماشي"]],
    ["شالنارك","Shalnark",7,["shalnark","شالنارك"]], ["باكونودا","Pakunoda",6,["pakunoda","باكونودا"]], ["أوفوغين","Uvogin",6,["uvogin","uvo","اوفوجين","اوفوغين"]],
    ["فرانكلين","Franklin",4,["franklin","فرانكلين"]], ["شيزوكو","Shizuku",3,["shizuku","شيزوكو"]], ["بونولينوف","Bonolenov",2,["bonolenov","بونولينوف"]],
    ["كورتوبي","Kortopi",2,["kortopi","كورتوبي"]], ["كالوتو","Kalluto",1,["kalluto","كالوتو"]],
  ]},
  { q: "اذكر نوعًا من أنواع النين", a: [
    ["التعزيز","Enhancement",20,["enhancement","enhancer","التعزيز","معزز","المعزز"]],
    ["التخصص","Specialization",20,["specialization","specialist","التخصص","متخصص","المتخصص"]],
    ["التحويل","Transmutation",18,["transmutation","transmuter","التحويل","محول","المحول"]],
    ["البعث","Emission",14,["emission","emitter","البعث","الاطلاق","باعث"]],
    ["التجسيد","Conjuration",14,["conjuration","conjurer","التجسيد","مجسد","الاستحضار"]],
    ["التلاعب","Manipulation",14,["manipulation","manipulator","التلاعب","متلاعب","التحكم"]],
  ]},
  { q: "اذكر فردًا من عائلة زولديك", a: [
    ["كيلوا","Killua",25,KILLUA], ["إيلومي","Illumi",20,ILLUMI], ["سيلفا","Silva",12,["silva","silva zoldyck","سيلفا"]],
    ["زينو","Zeno",10,["zeno","zeno zoldyck","زينو"]], ["ألوكا","Alluka",10,ALLUKA], ["ميلوكي","Milluki",8,["milluki","ميلوكي"]],
    ["كالوتو","Kalluto",8,["kalluto","كالوتو"]], ["كيكيو","Kikyo",5,["kikyo","كيكيو"]], ["ماها","Maha",2,["maha","ماها"]],
  ]},
  { q: "اذكر أحد الحراس الملكيين للملك ميرويم", a: [
    ["نيفربيتو","Neferpitou",45,PITOU], ["شايابوف","Shaiapouf",30,POUF], ["منثوثويوبي","Menthuthuyoupi",25,YOUPI],
  ]},
  { q: "اذكر شخصية من قوس نمل الكيميرا", a: [
    ["ميرويم","Meruem",22,MERUEM], ["نيفربيتو","Neferpitou",14,PITOU], ["كوموغي","Komugi",12,["komugi","كوموغي","كوموجي"]],
    ["نيتيرو","Netero",12,NETERO], ["شايابوف","Shaiapouf",8,POUF], ["يوبي","Youpi",8,YOUPI], ["ناكل","Knuckle",6,["knuckle","ناكل"]],
    ["شووت","Shoot",5,["shoot","شوت","شووت"]], ["موريل","Morel",5,["morel","موريل"]], ["كايت","Kite",5,["kite","كايت"]],
    ["كولت","Colt",3,["colt","كولت"]],
  ]},
  { q: "اذكر قدرة أو تقنية لغون أو كيلوا", a: [
    ["جاجانكين","Jajanken",32,["jajanken","jan ken","rock paper scissors","جاجانكين","حجره ورقه مقص","جانكين"]],
    ["سرعة الإله","Godspeed",22,["godspeed","god speed","سرعه الاله","سرعه البرق"]],
    ["غون البالغ","Adult Gon",16,["adult gon","gon transformation","غون البالغ","تحول غون","غون الكبير"]],
    ["الصاعقة","Thunderbolt",12,["thunderbolt","الصاعقه"]], ["ناروكامي","Narukami",8,["narukami","ناروكامي"]],
    ["اليويو","Yo-yo",6,["yoyo","yo-yo","اليويو","يويو"]], ["صدى الإيقاع","Rhythm Echo",4,["rhythm echo","صدى الايقاع"]],
  ]},
  { q: "اذكر شخصية شاركت في امتحان الهنتر", a: [
    ["غون","Gon",15,GON], ["كيلوا","Killua",15,KILLUA], ["كورابيكا","Kurapika",12,KURAPIKA], ["ليوريو","Leorio",12,LEORIO],
    ["هيسوكا","Hisoka",12,HISOKA], ["نيتيرو","Netero",8,NETERO], ["تونبا","Tonpa",8,["tonpa","تونبا"]],
    ["إيلومي","Illumi",6,["illumi","gittarackur","ايلومي","غيتاراكور"]], ["ساتوتس","Satotz",4,["satotz","ساتوتس"]],
    ["مينشي","Menchi",4,["menchi","مينشي"]], ["هانزو","Hanzo",4,["hanzo","هانزو"]],
  ]},
  { q: "اذكر عضوًا في جمعية الهنتر", a: [
    ["نيتيرو","Netero",30,NETERO], ["جينغ","Ging",20,GING], ["باريستون","Pariston",12,PARISTON], ["ليوريو","Leorio",8,LEORIO],
    ["تشيدل","Cheadle",8,["cheadle","تشيدل"]], ["ميزايستوم","Mizaistom",6,["mizaistom","ميزايستوم"]], ["كانزاي","Kanzai",5,["kanzai","كانزاي"]],
    ["بوتوباي","Botobai",5,["botobai","بوتوباي"]], ["جينتا","Ginta",3,["ginta","جينتا"]], ["ساتشو","Saccho",3,["saccho","ساتشو"]],
  ]},
  { q: "اذكر شخصية من قوس جزيرة الجشع", a: [
    ["بيسكت","Biscuit",25,BISKY], ["جينثرو","Genthru",20,GENTHRU], ["تسيزغيرا","Tsezguerra",12,["tsezguerra","تسيزغيرا","تسيزجيرا"]],
    ["ريزر","Razor",12,["razor","ريزر","رازور"]], ["جينغ","Ging",8,GING], ["غون","Gon",8,GON], ["كيلوا","Killua",8,KILLUA],
    ["غوريينو","Goreinu",4,["goreinu","غوريينو"]], ["أبينغاني","Abengane",3,["abengane","ابينغاني"]],
  ]},
  { q: "اذكر معلّمًا درّب شخصية في هنتر", a: [
    ["بيسكت","Biscuit",25,BISKY], ["وينغ","Wing",25,WING], ["كايت","Kite",12,["kite","كايت"]],
    ["إيزونافي","Izunavi",12,["izunavi","ايزونافي"]], ["نيتيرو","Netero",10,NETERO], ["جينغ","Ging",8,GING],
    ["زينو","Zeno",5,["zeno","زينو"]], ["نوف","Knov",3,["knov","نوف"]],
  ]},
  { q: "اذكر قدرة نين مشهورة", a: [
    ["العلكة المطاطية","Bungee Gum",30,["bungee gum","العلكه المطاطيه","البنجي غم","العلكه"]],
    ["سلسلة السجن","Chain Jail",25,["chain jail","سلسله السجن"]],
    ["صائد المهارات","Skill Hunter",20,["skill hunter","صائد المهارات","كتاب كرولو"]],
    ["وقت الإمبراطور","Emperor Time",15,["emperor time","وقت الامبراطور","العين القرمزيه"]],
    ["بوديساتفا المئة","100-Type Guanyin Bodhisattva",10,["bodhisattva","guanyin","100 type","بوديساتفا","البوديساتفا","تمثال نيتيرو"]],
  ]},
  { q: "اذكر سلسلة من سلاسل كورابيكا", a: [
    ["سلسلة السجن","Chain Jail",30,["chain jail","سلسله السجن"]], ["السلسلة المقدسة","Holy Chain",20,["holy chain","السلسله المقدسه","سلسله الشفاء"]],
    ["سلسلة الحكم","Judgment Chain",20,["judgment chain","judgement chain","سلسله الحكم","سلسله العقاب"]],
    ["سلسلة التنقيب","Dowsing Chain",15,["dowsing chain","سلسله التنقيب","سلسله الكشف"]],
    ["سلسلة السرقة","Stealing Chain",10,["stealing chain","سلسله السرقه"]], ["وقت الإمبراطور","Emperor Time",5,["emperor time","وقت الامبراطور"]],
  ]},
  { q: "اذكر عضوًا في فريق حراسة عائلة نوسترادا", a: [
    ["كورابيكا","Kurapika",30,KURAPIKA], ["سينريتسو","Senritsu",25,SENRITSU], ["باشو","Basho",15,["basho","باشو"]],
    ["سكوالا","Squala",10,["squala","سكوالا"]], ["لينسين","Linssen",8,["linssen","lincein","لينسين"]],
    ["دالزولين","Dalzollene",8,["dalzollene","دالزولين"]], ["فيزي","Vezze",4,["vezze","فيزي"]],
  ]},
  { q: "اذكر مكانًا في عالم هنتر", a: [
    ["جزيرة الحوت","Whale Island",20,["whale island","جزيره الحوت"]], ["مدينة يورك نيو","York New City",20,["york new","yorknew","يورك نيو","يورك"]],
    ["جزيرة الجشع","Greed Island",15,["greed island","جزيره الجشع","جريد ايلاند"]], ["برج السماء","Heavens Arena",15,["heavens arena","heaven's arena","برج السماء","ساحه السماء"]],
    ["جبل كوكورو","Kukuroo Mountain",12,["kukuroo","kukuroo mountain","جبل كوكورو","بيت زولديك"]], ["جمهورية NGL","NGL",8,["ngl","ان جي ال"]],
    ["مدينة النيزك","Meteor City",6,["meteor city","مدينه النيزك"]], ["غورتو الشرقية","East Gorteau",4,["east gorteau","gorteau","غورتو","جورتو"]],
  ]},
  { q: "اذكر شخصية من قوس برج السماء", a: [
    ["غون","Gon",15,GON], ["كيلوا","Killua",15,KILLUA], ["وينغ","Wing",15,WING], ["زوشي","Zushi",15,["zushi","زوشي"]],
    ["هيسوكا","Hisoka",15,HISOKA], ["كاسترو","Kastro",15,["kastro","castro","كاسترو"]], ["غيدو","Gido",4,["gido","غيدو"]],
    ["ريلفيلت","Riehlvelt",3,["riehlvelt","ريلفيلت"]], ["ساداسو","Sadaso",3,["sadaso","ساداسو"]],
  ]},
  { q: "اذكر شخصية من قوس الانتخابات", a: [
    ["جينغ","Ging",15,GING], ["باريستون","Pariston",15,PARISTON], ["ألوكا","Alluka",15,ALLUKA], ["نانيكا","Nanika",10,["nanika","نانيكا"]],
    ["إيلومي","Illumi",10,ILLUMI], ["ليوريو","Leorio",10,LEORIO], ["كيلوا","Killua",10,KILLUA], ["هيسوكا","Hisoka",8,HISOKA],
    ["تشيدل","Cheadle",7,["cheadle","تشيدل"]],
  ]},
  { q: "اذكر شخصية قريبة من كيلوا", a: [
    ["غون","Gon",35,GON], ["ألوكا","Alluka",25,ALLUKA], ["كناري","Canary",10,["canary","كناري"]], ["نانيكا","Nanika",10,["nanika","نانيكا"]],
    ["بيسكت","Biscuit",8,BISKY], ["إيكالغو","Ikalgo",7,["ikalgo","ايكالغو","الاخطبوط"]], ["زوشي","Zushi",5,["zushi","زوشي"]],
  ]},
  { q: "اذكر شخصية شريرة أو خطيرة في هنتر", a: [
    ["هيسوكا","Hisoka",22,HISOKA], ["كرولو","Chrollo",15,CHROLLO], ["إيلومي","Illumi",15,ILLUMI], ["ميرويم","Meruem",12,MERUEM],
    ["نيفربيتو","Neferpitou",12,PITOU], ["جينثرو","Genthru",8,GENTHRU], ["شايابوف","Shaiapouf",6,POUF], ["باريستون","Pariston",6,PARISTON],
    ["جايرو","Gyro",4,["gyro","جايرو"]],
  ]},
];
