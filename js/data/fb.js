// Question bank: fb. Each answer: [Arabic name, English name, estimated pick rate %, aliases[]]


const MESSI = ["messi","lionel messi","leo messi","ميسي","ليونيل ميسي","ليو ميسي"];
const CR7 = ["cristiano","cristiano ronaldo","cr7","ronaldo","كريستيانو","كريستيانو رونالدو","رونالدو","الدون"];
const R9 = ["ronaldo nazario","r9","el fenomeno","رونالدو نازاريو","نازاريو","الظاهره","رونالدو البرازيلي"];
const NEYMAR = ["neymar","neymar jr","نيمار"];
const RONALDINHO = ["ronaldinho","رونالدينيو","رونالدينهو"];
const ZIDANE = ["zidane","zinedine zidane","zizou","زيدان","زين الدين زيدان"];
const BENZEMA = ["benzema","karim benzema","بنزيما","كريم بنزيما"];
const MBAPPE = ["mbappe","mbappé","kylian mbappe","مبابي","كيليان مبابي"];
const MODRIC = ["modric","luka modric","مودريتش","لوكا مودريتش"];
const KAKA = ["kaka","kaká","كاكا"];
const SALAH = ["salah","mohamed salah","mo salah","صلاح","محمد صلاح","مو صلاح"];
const MAHREZ = ["mahrez","riyad mahrez","محرز","رياض محرز"];
const DAWSARI = ["al dawsari","salem al dawsari","salem","الدوسري","سالم الدوسري","سالم"];
const BEKHAM = ["beckham","david beckham","بيكهام","ديفيد بيكهام"];
const ROONEY = ["rooney","wayne rooney","روني","واين روني"];
const KANE = ["kane","harry kane","كين","هاري كين"];
const NEUER = ["neuer","manuel neuer","نوير","مانويل نوير"];
const KROOS = ["kroos","toni kroos","كروس","توني كروس"];
const BOUNOU = ["bounou","bono","yassine bounou","بونو","ياسين بونو"];
const OWAIS = ["al owais","alowais","mohammed al owais","العويس","محمد العويس"];
const JABER = ["sami al jaber","al jaber","سامي الجابر","الجابر"];
const MAJED = ["majed abdullah","majed","ماجد عبدالله","ماجد"];
const BELLINGHAM = ["bellingham","jude bellingham","بيلينغهام","جود بيلينغهام"];
const DEMBELE = ["dembele","dembélé","ousmane dembele","ديمبيلي","عثمان ديمبيلي"];
const BRUNO = ["bruno fernandes","bruno","برونو","برونو فيرنانديز"];

export const FB_QUESTIONS = [
  { q: "اذكر لاعبًا فاز بالكرة الذهبية", a: [
    ["ميسي","Messi",29,MESSI], ["كريستيانو رونالدو","Cristiano Ronaldo",28,CR7], ["رونالدينيو","Ronaldinho",6,RONALDINHO], ["مودريتش","Modric",6,MODRIC],
    ["بنزيما","Benzema",6,BENZEMA], ["كاكا","Kaka",5,KAKA], ["زيدان","Zidane",5,ZIDANE], ["رونالدو نازاريو","Ronaldo Nazario",5,R9],
    ["رودري","Rodri",4,["rodri","رودري"]], ["ديمبيلي","Dembélé",2,DEMBELE], ["فيغو","Figo",1,["figo","فيغو","فيجو"]],
    ["كانافارو","Cannavaro",1,["cannavaro","كانافارو"]], ["أوين","Owen",1,["owen","michael owen","اوين","مايكل اوين"]], ["شيفتشينكو","Shevchenko",1,["shevchenko","شيفتشينكو"]],
  ]},
  { q: "اذكر منتخبًا فاز بكأس العالم (قبل 2026)", a: [
    ["البرازيل","Brazil",25,["brazil","البرازيل","برازيل"]], ["الأرجنتين","Argentina",22,["argentina","الارجنتين","ارجنتين"]], ["ألمانيا","Germany",18,["germany","المانيا"]],
    ["فرنسا","France",12,["france","فرنسا"]], ["إيطاليا","Italy",10,["italy","ايطاليا"]], ["إسبانيا","Spain",6,["spain","اسبانيا"]],
    ["الأوروغواي","Uruguay",4,["uruguay","الاوروغواي","اوروجواي"]], ["إنجلترا","England",3,["england","انجلترا","انكلترا"]],
  ]},
  { q: "اذكر ناديًا فاز بدوري أبطال أوروبا", a: [
    ["ريال مدريد","Real Madrid",35,["real madrid","real","ريال مدريد","الريال","ريال"]], ["برشلونة","Barcelona",15,["barcelona","barca","برشلونه","البرسا"]],
    ["بايرن ميونخ","Bayern Munich",10,["bayern","bayern munich","بايرن","بايرن ميونخ"]], ["ليفربول","Liverpool",10,["liverpool","ليفربول"]],
    ["ميلان","AC Milan",8,["milan","ac milan","ميلان"]], ["مانشستر يونايتد","Man United",6,["man united","manchester united","united","مانشستر يونايتد","اليونايتد"]],
    ["تشيلسي","Chelsea",4,["chelsea","تشيلسي"]], ["إنتر ميلان","Inter",4,["inter","inter milan","انتر","انتر ميلان"]], ["مانشستر سيتي","Man City",3,["man city","manchester city","city","مانشستر سيتي","السيتي"]],
    ["يوفنتوس","Juventus",2,["juventus","juve","يوفنتوس","اليوفي"]], ["أياكس","Ajax",1,["ajax","اياكس"]], ["بورتو","Porto",1,["porto","بورتو"]],
    ["باريس سان جيرمان","PSG",1,["psg","paris saint germain","باريس","باريس سان جيرمان","بي اس جي"]],
  ]},
  { q: "اذكر لاعبًا لعب لريال مدريد", a: [
    ["كريستيانو رونالدو","Cristiano Ronaldo",25,CR7], ["زيدان","Zidane",12,ZIDANE], ["بنزيما","Benzema",12,BENZEMA], ["راموس","Ramos",10,["ramos","sergio ramos","راموس","سيرجيو راموس"]],
    ["مودريتش","Modric",10,MODRIC], ["فينيسيوس","Vinicius",8,["vinicius","vini","vinicius jr","فينيسيوس","فيني"]], ["بيلينغهام","Bellingham",6,BELLINGHAM],
    ["كاسياس","Casillas",5,["casillas","iker casillas","كاسياس"]], ["راؤول","Raul",5,["raul","راؤول","راول"]], ["مبابي","Mbappé",5,MBAPPE], ["كروس","Kroos",2,KROOS],
  ]},
  { q: "اذكر لاعبًا لعب لبرشلونة", a: [
    ["ميسي","Messi",30,MESSI], ["تشافي","Xavi",10,["xavi","تشافي","شافي"]], ["إنييستا","Iniesta",10,["iniesta","انييستا","انيستا"]], ["رونالدينيو","Ronaldinho",10,RONALDINHO],
    ["نيمار","Neymar",10,NEYMAR], ["سواريز","Suarez",8,["suarez","luis suarez","سواريز"]], ["لامين يامال","Lamine Yamal",7,["yamal","lamine yamal","يامال","لامين يامال"]],
    ["بويول","Puyol",5,["puyol","بويول"]], ["ليفاندوفسكي","Lewandowski",5,["lewandowski","ليفاندوفسكي","ليفا"]], ["بيدري","Pedri",3,["pedri","بيدري"]],
    ["بوسكيتس","Busquets",2,["busquets","بوسكيتس"]],
  ]},
  { q: "اذكر ناديًا إنجليزيًا مشهورًا", a: [
    ["مانشستر يونايتد","Man United",18,["man united","manchester united","united","مانشستر يونايتد","اليونايتد"]], ["ليفربول","Liverpool",18,["liverpool","ليفربول"]],
    ["تشيلسي","Chelsea",15,["chelsea","تشيلسي"]], ["آرسنال","Arsenal",15,["arsenal","ارسنال","الارسنال"]], ["مانشستر سيتي","Man City",15,["man city","manchester city","city","مانشستر سيتي","السيتي"]],
    ["توتنهام","Tottenham",8,["tottenham","spurs","توتنهام"]], ["نيوكاسل","Newcastle",4,["newcastle","نيوكاسل"]], ["أستون فيلا","Aston Villa",3,["aston villa","villa","استون فيلا"]],
    ["إيفرتون","Everton",2,["everton","ايفرتون"]], ["وست هام","West Ham",2,["west ham","وست هام"]],
  ]},
  { q: "اذكر ناديًا سعوديًا", a: [
    ["الهلال","Al Hilal",30,["hilal","al hilal","الهلال","هلال"]], ["النصر","Al Nassr",28,["nassr","al nassr","النصر","نصر"]], ["الاتحاد","Al Ittihad",22,["ittihad","al ittihad","الاتحاد","العميد"]],
    ["الأهلي","Al Ahli",12,["ahli","al ahli","الاهلي","اهلي"]], ["الشباب","Al Shabab",4,["shabab","al shabab","الشباب"]], ["الاتفاق","Al Ettifaq",2,["ettifaq","al ettifaq","الاتفاق"]],
    ["التعاون","Al Taawoun",2,["taawoun","al taawoun","التعاون"]],
  ]},
  { q: "اذكر لاعبًا عربيًا مشهورًا", a: [
    ["محمد صلاح","Mohamed Salah",35,SALAH], ["رياض محرز","Riyad Mahrez",15,MAHREZ], ["أشرف حكيمي","Achraf Hakimi",12,["hakimi","achraf hakimi","حكيمي","اشرف حكيمي"]],
    ["سالم الدوسري","Salem Al-Dawsari",10,DAWSARI], ["محمد أبو تريكة","Aboutrika",8,["aboutrika","abou trika","ابوتريكه","ابو تريكه"]], ["ياسين بونو","Bounou",6,BOUNOU],
    ["حكيم زياش","Ziyech",5,["ziyech","hakim ziyech","زياش","حكيم زياش"]], ["سامي الجابر","Sami Al-Jaber",5,JABER], ["ماجد عبدالله","Majed Abdullah",4,MAJED],
  ]},
  { q: "اذكر حارس مرمى مشهورًا", a: [
    ["بوفون","Buffon",15,["buffon","gigi buffon","بوفون"]], ["كاسياس","Casillas",15,["casillas","iker casillas","كاسياس"]], ["نوير","Neuer",15,NEUER],
    ["كورتوا","Courtois",10,["courtois","كورتوا"]], ["أوليفر كان","Oliver Kahn",8,["kahn","oliver kahn","اوليفر كان","كان"]], ["أليسون","Alisson",8,["alisson","اليسون"]],
    ["ياسين بونو","Bounou",6,BOUNOU], ["دوناروما","Donnarumma",6,["donnarumma","دوناروما"]], ["تير شتيغن","Ter Stegen",6,["ter stegen","تير شتيغن","تيرشتيغن"]],
    ["محمد العويس","Mohammed Al-Owais",6,OWAIS], ["إيدرسون","Ederson",5,["ederson","ايدرسون"]],
  ]},
  { q: "اذكر مدربًا مشهورًا", a: [
    ["غوارديولا","Guardiola",22,["guardiola","pep","pep guardiola","غوارديولا","بيب","جوارديولا"]], ["مورينيو","Mourinho",18,["mourinho","jose mourinho","مورينيو","مورينهو"]],
    ["أنشيلوتي","Ancelotti",15,["ancelotti","انشيلوتي"]], ["فيرغسون","Ferguson",15,["ferguson","alex ferguson","sir alex","فيرغسون","السير اليكس"]],
    ["كلوب","Klopp",12,["klopp","jurgen klopp","كلوب","يورغن كلوب"]], ["زيدان","Zidane",8,ZIDANE], ["سيميوني","Simeone",5,["simeone","سيميوني"]],
    ["فينغر","Wenger",3,["wenger","arsene wenger","فينغر","ارسين فينغر"]], ["تشافي","Xavi",2,["xavi","تشافي"]],
  ]},
  { q: "اذكر بطولة كرة قدم", a: [
    ["كأس العالم","World Cup",25,["world cup","كاس العالم","المونديال"]], ["دوري أبطال أوروبا","Champions League",25,["champions league","ucl","دوري الابطال","دوري ابطال اوروبا","التشامبيونزليج"]],
    ["كأس أمم أوروبا","Euro",12,["euro","euros","اليورو","كاس امم اوروبا"]], ["كوبا أمريكا","Copa America",8,["copa america","كوبا امريكا"]],
    ["الدوري الإنجليزي","Premier League",8,["premier league","epl","الدوري الانجليزي","البريميرليج"]], ["كأس آسيا","Asian Cup",6,["asian cup","كاس اسيا"]],
    ["كأس العالم للأندية","Club World Cup",6,["club world cup","كاس العالم للانديه"]], ["كأس أمم أفريقيا","Africa Cup",5,["africa cup","afcon","كاس امم افريقيا"]],
    ["الدوري الأوروبي","Europa League",3,["europa league","الدوري الاوروبي","اليوروبا ليج"]], ["كأس العرب","Arab Cup",2,["arab cup","كاس العرب"]],
  ]},
  { q: "اذكر مركزًا في الملعب", a: [
    ["مهاجم","Striker",25,["striker","forward","مهاجم","رأس حربه","راس حربه","هجوم"]], ["حارس مرمى","Goalkeeper",20,["goalkeeper","keeper","حارس","حارس مرمى","قول","جول"]],
    ["مدافع","Defender",15,["defender","centre back","مدافع","قلب دفاع","دفاع"]], ["لاعب وسط","Midfielder",15,["midfielder","midfield","وسط","لاعب وسط","خط وسط"]],
    ["جناح","Winger",10,["winger","wing","جناح","جناح ايمن","جناح ايسر"]], ["ظهير","Full-back",6,["full back","fullback","full-back","ظهير","ظهير ايمن","ظهير ايسر"]],
    ["صانع ألعاب","Playmaker",5,["playmaker","number 10","صانع العاب","رقم 10"]], ["محور دفاعي","Defensive Midfielder",4,["defensive midfielder","cdm","محور","محور دفاعي","ارتكاز"]],
  ]},
  { q: "اذكر قانونًا أو مصطلحًا في كرة القدم", a: [
    ["التسلل","Offside",25,["offside","تسلل","التسلل"]], ["ضربة جزاء","Penalty",20,["penalty","بلنتي","ضربه جزاء","جزائيه"]],
    ["ركنية","Corner",12,["corner","ركنيه","كورنر","ضربه ركنيه"]], ["ضربة حرة","Free Kick",12,["free kick","فاول","ضربه حره","خطا"]],
    ["البطاقة الحمراء","Red Card",10,["red card","كرت احمر","البطاقه الحمراء","طرد"]], ["البطاقة الصفراء","Yellow Card",8,["yellow card","كرت اصفر","البطاقه الصفراء","انذار"]],
    ["الفار","VAR",8,["var","فار","الفار","حكم الفيديو"]], ["هاتريك","Hat-trick",5,["hat trick","hat-trick","هاتريك","هاترك"]],
  ]},
  { q: "اذكر لاعبًا برتغاليًا", a: [
    ["كريستيانو رونالدو","Cristiano Ronaldo",50,CR7], ["فيغو","Figo",10,["figo","luis figo","فيغو","فيجو"]], ["برونو فيرنانديز","Bruno Fernandes",10,BRUNO],
    ["برناردو سيلفا","Bernardo Silva",8,["bernardo","bernardo silva","برناردو","برناردو سيلفا"]], ["بيبي","Pepe",8,["pepe","بيبي"]], ["أوزيبيو","Eusebio",6,["eusebio","اوزيبيو"]],
    ["جواو فيليكس","João Félix",4,["felix","joao felix","فيليكس","جواو فيليكس"]], ["رافائيل لياو","Rafael Leão",4,["leao","rafael leao","لياو","رافائيل لياو"]],
  ]},
  { q: "اذكر لاعبًا برازيليًا", a: [
    ["نيمار","Neymar",22,NEYMAR], ["رونالدينيو","Ronaldinho",18,RONALDINHO], ["رونالدو نازاريو","Ronaldo Nazario",15,[...R9,"ronaldo","رونالدو"]], ["بيليه","Pelé",15,["pele","pelé","بيليه","بيلي"]],
    ["فينيسيوس","Vinicius",10,["vinicius","vini","فينيسيوس"]], ["كاكا","Kaka",8,KAKA], ["روبرتو كارلوس","Roberto Carlos",6,["roberto carlos","روبرتو كارلوس"]],
    ["ريفالدو","Rivaldo",3,["rivaldo","ريفالدو"]], ["مارسيلو","Marcelo",3,["marcelo","مارسيلو"]],
  ]},
  { q: "اذكر لاعبًا أرجنتينيًا", a: [
    ["ميسي","Messi",45,MESSI], ["مارادونا","Maradona",22,["maradona","مارادونا"]], ["دي ماريا","Di María",8,["di maria","dimaria","دي ماريا"]],
    ["أغويرو","Agüero",8,["aguero","agüero","اغويرو","اجويرو"]], ["باتيستوتا","Batistuta",5,["batistuta","باتيستوتا"]], ["تيفيز","Tevez",4,["tevez","تيفيز"]],
    ["خوليان ألفاريز","Julián Álvarez",4,["alvarez","julian alvarez","الفاريز","خوليان"]], ["إيميليانو مارتينيز","Emiliano Martínez",4,["dibu","emiliano martinez","مارتينيز","ديبو"]],
  ]},
  { q: "اذكر لاعبًا فرنسيًا", a: [
    ["مبابي","Mbappé",30,MBAPPE], ["زيدان","Zidane",22,ZIDANE], ["هنري","Henry",12,["henry","thierry henry","هنري","تيري هنري"]], ["غريزمان","Griezmann",10,["griezmann","غريزمان","جريزمان"]],
    ["بنزيما","Benzema",10,BENZEMA], ["ريبيري","Ribéry",5,["ribery","ريبيري"]], ["بلاتيني","Platini",4,["platini","بلاتيني"]], ["ديمبيلي","Dembélé",4,DEMBELE],
    ["بوغبا","Pogba",3,["pogba","بوغبا","بوجبا"]],
  ]},
  { q: "اذكر لاعبًا أجنبيًا لعب في الدوري السعودي", a: [
    ["كريستيانو رونالدو","Cristiano Ronaldo",35,CR7], ["نيمار","Neymar",15,NEYMAR], ["بنزيما","Benzema",15,BENZEMA], ["ماني","Mané",8,["mane","sadio mane","ماني","ساديو ماني"]],
    ["محرز","Mahrez",8,MAHREZ], ["كانتي","Kanté",6,["kante","كانتي"]], ["فيرمينو","Firmino",5,["firmino","فيرمينو"]],
    ["ميلينكوفيتش سافيتش","Milinković-Savić",4,["milinkovic","savic","سافيتش","ميلينكوفيتش"]], ["بروزوفيتش","Brozović",4,["brozovic","بروزوفيتش"]],
  ]},
  { q: "اذكر ملعبًا مشهورًا", a: [
    ["كامب نو","Camp Nou",20,["camp nou","كامب نو"]], ["سانتياغو برنابيو","Santiago Bernabéu",20,["bernabeu","santiago bernabeu","برنابيو","سانتياغو برنابيو"]],
    ["أولد ترافورد","Old Trafford",12,["old trafford","اولد ترافورد"]], ["أنفيلد","Anfield",10,["anfield","انفيلد"]], ["ويمبلي","Wembley",10,["wembley","ويمبلي"]],
    ["ماراكانا","Maracanã",8,["maracana","ماراكانا"]], ["ملعب الملك فهد","King Fahd Stadium",8,["king fahd","king fahd stadium","استاد الملك فهد","ملعب الملك فهد","الدره"]],
    ["سان سيرو","San Siro",6,["san siro","سان سيرو"]], ["أليانز أرينا","Allianz Arena",6,["allianz","allianz arena","اليانز","اليانز ارينا"]],
  ]},
  { q: "اذكر لاعبًا إنجليزيًا", a: [
    ["بيكهام","Beckham",22,BEKHAM], ["روني","Rooney",15,ROONEY], ["هاري كين","Harry Kane",15,KANE], ["جيرارد","Gerrard",12,["gerrard","steven gerrard","جيرارد"]],
    ["لامبارد","Lampard",10,["lampard","frank lampard","لامبارد"]], ["بيلينغهام","Bellingham",10,BELLINGHAM], ["ساكا","Saka",6,["saka","bukayo saka","ساكا"]],
    ["فودين","Foden",5,["foden","phil foden","فودين"]], ["راشفورد","Rashford",5,["rashford","راشفورد"]],
  ]},
  { q: "اذكر لاعبًا سعوديًا مشهورًا", a: [
    ["سالم الدوسري","Salem Al-Dawsari",20,DAWSARI], ["سامي الجابر","Sami Al-Jaber",20,JABER], ["ماجد عبدالله","Majed Abdullah",18,MAJED],
    ["ياسر القحطاني","Yasser Al-Qahtani",10,["qahtani","yasser al qahtani","ياسر القحطاني","القحطاني"]], ["محمد العويس","Mohammed Al-Owais",8,OWAIS],
    ["صالح الشهري","Saleh Al-Shehri",8,["shehri","saleh al shehri","صالح الشهري","الشهري"]], ["نواف العابد","Nawaf Al-Abed",6,["nawaf al abed","العابد","نواف العابد"]],
    ["فراس البريكان","Firas Al-Buraikan",5,["buraikan","firas","فراس البريكان","البريكان"]], ["سعيد العويران","Saeed Al-Owairan",5,["owairan","saeed al owairan","سعيد العويران","العويران"]],
  ]},
  { q: "اذكر لاعبًا ألمانيًا", a: [
    ["توماس مولر","Thomas Müller",15,["muller","müller","thomas muller","مولر","توماس مولر"]], ["نوير","Neuer",15,NEUER], ["كروس","Kroos",15,KROOS],
    ["كلوزه","Klose",12,["klose","miroslav klose","كلوزه","كلوزي"]], ["بيكنباور","Beckenbauer",10,["beckenbauer","بيكنباور"]], ["أوزيل","Özil",10,["ozil","özil","اوزيل"]],
    ["لام","Lahm",6,["lahm","philipp lahm","لام"]], ["شفاينشتايغر","Schweinsteiger",6,["schweinsteiger","شفاينشتايغر","شفاينستايغر"]],
    ["موسيالا","Musiala",6,["musiala","موسيالا"]], ["أوليفر كان","Oliver Kahn",5,["kahn","oliver kahn","اوليفر كان"]],
  ]},
  { q: "اذكر لاعبًا لعب لمانشستر يونايتد", a: [
    ["كريستيانو رونالدو","Cristiano Ronaldo",25,CR7], ["روني","Rooney",15,ROONEY], ["بيكهام","Beckham",15,BEKHAM], ["برونو فيرنانديز","Bruno Fernandes",10,BRUNO],
    ["غيغز","Giggs",8,["giggs","ryan giggs","غيغز","جيجز"]], ["سكولز","Scholes",8,["scholes","سكولز"]], ["راشفورد","Rashford",7,["rashford","راشفورد"]],
    ["كانتونا","Cantona",6,["cantona","كانتونا"]], ["فان بيرسي","Van Persie",3,["van persie","فان بيرسي"]], ["بوغبا","Pogba",3,["pogba","بوغبا"]],
  ]},
];
