// Question bank: bb. Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]


const WALT = ["walter","walter white","walt","heisenberg","والتر","والتر وايت","والت","هايزنبرغ","هايزنبيرغ","مستر وايت"];
const JESSE = ["jesse","jesse pinkman","pinkman","جيسي","جيسي بينكمان","بينكمان"];
const SKYLER = ["skyler","skyler white","سكايلر","سكايلار","سكايلر وايت"];
const WJR = ["walter jr","flynn","walt jr","والتر جونيور","فلين","جونيور"];
const HANK = ["hank","hank schrader","هانك","هانك شريدر"];
const MARIE = ["marie","marie schrader","ماري","ماري شريدر"];
const SAUL = ["saul","saul goodman","jimmy mcgill","سول","سول غودمان","سول جودمان","جيمي ماكغيل"];
const GUS = ["gus","gus fring","gustavo fring","غاس","غوس","غاس فرينغ","غوستافو"];
const MIKE = ["mike","mike ehrmantraut","مايك","مايك ارمنتراوت"];
const TUCO = ["tuco","tuco salamanca","توكو","توكو سالامانكا"];
const HECTOR = ["hector","hector salamanca","tio","هيكتور","هكتور","تيو","العم هيكتور"];
const COUSINS = ["cousins","the cousins","twins","leonel","marco","التوائم","ابناء العم","الاخوين"];
const TODD = ["todd","todd alquist","تود"];
const JACK = ["jack","jack welker","uncle jack","جاك","العم جاك"];
const LYDIA = ["lydia","lydia rodarte-quayle","ليديا"];
const KRAZY8 = ["krazy 8","krazy-8","domingo","كريزي 8","كريزي ايت","دومينغو"];
const GALE = ["gale","gale boetticher","غيل","جايل"];
const BADGER = ["badger","بادجر"];
const PETE = ["skinny pete","pete","سكيني بيت","بيت"];
const JANE = ["jane","jane margolis","جين","جاين"];

export const BB_QUESTIONS = [
  { q: "اذكر فردًا من عائلة وايت", a: [
    ["والتر","Walter",35,WALT], ["سكايلر","Skyler",25,SKYLER], ["والتر جونيور","Walter Jr.",25,WJR], ["هولي","Holly",15,["holly","هولي"]],
  ]},
  { q: "اذكر شخصية رئيسية في بريكنغ باد", a: [
    ["والتر وايت","Walter White",25,WALT], ["جيسي","Jesse",25,JESSE], ["سول","Saul",12,SAUL], ["غاس","Gus",12,GUS], ["هانك","Hank",10,HANK],
    ["مايك","Mike",8,MIKE], ["سكايلر","Skyler",4,SKYLER], ["توكو","Tuco",2,TUCO], ["تود","Todd",2,TODD],
  ]},
  { q: "اذكر فردًا من عائلة شريدر", a: [
    ["هانك","Hank",55,HANK], ["ماري","Marie",45,MARIE],
  ]},
  { q: "اذكر عدوًا أو تاجر مخدرات واجهه والتر", a: [
    ["غاس","Gus",25,GUS], ["توكو","Tuco",18,TUCO], ["التوأمان سالامانكا","The Cousins",12,COUSINS], ["هيكتور","Hector",10,HECTOR],
    ["جاك","Jack",10,JACK], ["تود","Todd",8,TODD], ["كريزي 8","Krazy-8",8,KRAZY8], ["دون إلاديو","Don Eladio",5,["eladio","don eladio","الاديو","دون الاديو"]],
    ["ليديا","Lydia",4,LYDIA],
  ]},
  { q: "اذكر فردًا من عائلة سالامانكا", a: [
    ["توكو","Tuco",30,TUCO], ["هيكتور","Hector",30,HECTOR], ["التوأمان ليونيل وماركو","The Cousins",25,COUSINS], ["لالو","Lalo",15,["lalo","لالو"]],
  ]},
  { q: "اذكر شخصية تشتغل مع غاس", a: [
    ["مايك","Mike",35,MIKE], ["غيل","Gale",20,GALE], ["فيكتور","Victor",15,["victor","فيكتور"]], ["تايروس","Tyrus",10,["tyrus","تايروس"]],
    ["ليديا","Lydia",10,LYDIA], ["ماكس","Max",10,["max","ماكس"]],
  ]},
  { q: "اذكر اسمًا مستعارًا أو لقبًا مشهورًا", a: [
    ["هايزنبرغ","Heisenberg",55,["heisenberg","هايزنبرغ","هايزنبيرغ","هيزنبرغ"]], ["كابتن كوك","Cap'n Cook",15,["capn cook","cap'n cook","captain cook","كابتن كوك"]],
    ["سول غودمان","Saul Goodman",15,["saul goodman","سول غودمان","جيمي ماكغيل"]], ["رجل الدجاج","The Chicken Man",10,["chicken man","the chicken man","رجل الدجاج"]],
    ["صاحب الاختفاء","The Disappearer",5,["disappearer","the disappearer","ed","ايد","صاحب الاختفاء"]],
  ]},
  { q: "اذكر مكانًا مشهورًا في بريكنغ باد", a: [
    ["لوس بويوس هيرمانوس","Los Pollos Hermanos",25,["los pollos","pollos hermanos","los pollos hermanos","لوس بويوس","مطعم الدجاج","بويوس"]],
    ["الكرفان","The RV",15,["rv","the rv","krystal ship","الكرفان","الكرافان","كرفان"]], ["المختبر تحت الأرض","Superlab",12,["superlab","lab","المختبر","المعمل"]],
    ["مغسلة السيارات","A1A Car Wash",12,["car wash","a1a","مغسله السيارات","المغسله"]], ["بيت عائلة وايت","White Residence",10,["white house","بيت والتر","بيت وايت"]],
    ["مكتب سول","Saul's Office",8,["saul's office","saul office","مكتب سول"]], ["ألبوكيركي","Albuquerque",8,["albuquerque","البوكيركي","البوكركي"]],
    ["بيت جيسي","Jesse's House",5,["jesse house","jesse's house","بيت جيسي"]], ["توهاجيلي","To'hajiilee",5,["tohajiilee","to'hajiilee","توهاجيلي","الصحراء"]],
  ]},
  { q: "اذكر صديقًا أو شخصًا قريبًا من جيسي", a: [
    ["بادجر","Badger",25,BADGER], ["سكيني بيت","Skinny Pete",25,PETE], ["كومبو","Combo",15,["combo","كومبو"]], ["جين","Jane",15,JANE],
    ["أندريا","Andrea",10,["andrea","اندريا"]], ["بروك","Brock",5,["brock","بروك"]], ["إيميليو","Emilio",5,["emilio","ايميليو"]],
  ]},
  { q: "اذكر وظيفة أو عملًا اشتغل فيه والتر", a: [
    ["مدرس كيمياء","Chemistry Teacher",50,["chemistry teacher","teacher","مدرس كيمياء","مدرس","معلم كيمياء","معلم","استاذ كيمياء"]],
    ["عامل في مغسلة السيارات","Car Wash",25,["car wash","مغسله السيارات","المغسله","عامل مغسله"]],
    ["صانع مخدرات","Meth Cook",20,["meth cook","cook","طباخ","صانع مخدرات","طبخ"]],
    ["شريك في غراي ماتر","Gray Matter",5,["gray matter","grey matter","غراي ماتر"]],
  ]},
  { q: "اذكر مادة كيميائية لها دور في القصة", a: [
    ["الميثيلامين","Methylamine",30,["methylamine","ميثيلامين","الميثيلامين"]], ["الريسين","Ricin",25,["ricin","ريسين","الريسين"]],
    ["حمض الهيدروفلوريك","Hydrofluoric Acid",20,["hydrofluoric acid","acid","hf","الحمض","حمض الهيدروفلوريك","الاسيد"]],
    ["فولمينات الزئبق","Fulminated Mercury",15,["fulminated mercury","mercury fulminate","الزئبق","فولمينات الزئبق"]],
    ["غاز الفوسفين","Phosphine Gas",10,["phosphine","phosphine gas","الفوسفين","غاز الفوسفين"]],
  ]},
  { q: "اذكر محاميًا أو شخصًا يشتغل عند سول", a: [
    ["سول","Saul",50,SAUL], ["فرانشيسكا","Francesca",30,["francesca","فرانشيسكا"]], ["هيويل","Huell",20,["huell","هيويل","هيول"]],
  ]},
  { q: "اذكر عميلًا في مكافحة المخدرات", a: [
    ["هانك","Hank",55,HANK], ["غوميز","Gomez",30,["gomez","steven gomez","غوميز"]], ["ميركيرت","Merkert",15,["merkert","george merkert","ميركيرت"]],
  ]},
  { q: "اذكر سيارة أو مركبة مشهورة", a: [
    ["الكرفان","The RV",35,["rv","the rv","الكرفان","الكرافان"]], ["بونتياك أزتك","Pontiac Aztek",30,["aztek","pontiac aztek","ازتك","بونتياك"]],
    ["كرايسلر 300","Chrysler 300",15,["chrysler","chrysler 300","كرايسلر"]], ["دودج تشالنجر","Dodge Challenger",10,["challenger","dodge challenger","تشالنجر","دودج"]],
    ["تويوتا جيسي","Jesse's Toyota",5,["toyota","tercel","تويوتا"]], ["سيارة هانك","Hank's Jeep",5,["jeep","hank's jeep","جيب"]],
  ]},
  { q: "اذكر عضوًا في عصابة العم جاك", a: [
    ["جاك","Jack",35,JACK], ["تود","Todd",35,TODD], ["كيني","Kenny",15,["kenny","كيني"]], ["فرانكي","Frankie",10,["frankie","فرانكي"]], ["مات","Matt",5,["matt","مات"]],
  ]},
  { q: "اذكر شخصية تظهر في بريكنغ باد وفي «بيتر كول سول»", a: [
    ["سول","Saul",30,SAUL], ["مايك","Mike",25,MIKE], ["غاس","Gus",15,GUS], ["هيكتور","Hector",10,HECTOR], ["توكو","Tuco",8,TUCO],
    ["هيويل","Huell",5,["huell","هيويل"]], ["فرانشيسكا","Francesca",4,["francesca","فرانشيسكا"]], ["دون إلاديو","Don Eladio",3,["eladio","don eladio","دون الاديو"]],
  ]},
  { q: "اذكر شيئًا مميزًا في شكل والتر أو قصته", a: [
    ["القبعة السوداء","Pork-pie Hat",30,["hat","pork pie hat","القبعه","قبعه","القبعه السوداء"]], ["الصلع","Bald Head",20,["bald","bald head","الصلع","اصلع","راسه الاصلع"]],
    ["البيتزا فوق السطح","Pizza on the Roof",15,["pizza","pizza on the roof","البيتزا","البيتزا على السطح"]], ["النظارة","Glasses",15,["glasses","النظاره","نظاره"]],
    ["اللحية","Goatee",10,["beard","goatee","اللحيه","السكسوكه","لحيه"]], ["الملابس الداخلية","Tighty Whities",10,["underwear","tighty whities","الملابس الداخليه","البوكسر"]],
  ]},
  { q: "اذكر شخصية ظهرت في الموسم الأول", a: [
    ["والتر","Walter",15,WALT], ["جيسي","Jesse",15,JESSE], ["سكايلر","Skyler",12,SKYLER], ["هانك","Hank",12,HANK], ["كريزي 8","Krazy-8",12,KRAZY8],
    ["إيميليو","Emilio",8,["emilio","ايميليو"]], ["توكو","Tuco",8,TUCO], ["ماري","Marie",6,MARIE], ["والتر جونيور","Walter Jr.",6,WJR],
    ["غريتشن","Gretchen",4,["gretchen","غريتشن"]], ["إليوت","Elliott",2,["elliott","اليوت"]],
  ]},
];
