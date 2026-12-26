// ---------- The plain pages: about the game, and privacy ----------
// Keep the privacy page true to the code: if the site starts sending or keeping something new, say it here.
import { collects } from "./log.js";
export const PAGES = {
  about: {
    title: "عن أودو",
    body: `
    <p class="lead">أودو عشرين لعبة تلعبها مع ربعك أو لحالك، بثيمات من الأعمال اللي تحبها: المافيا، الدخيل، مين أنا؟، القنبلة، الكذبة، المزاد، ارسمها، مين الأشهر؟، من قريب، والندرة، ومعها السباق، ولا كلمة، ممنوع، رتّبها، كم الرقم وغيرها.</p>
    <h2>كيف تنحسب نقاط الندرة</h2>
    <p>كل إجابة لها نسبة: كم واحد من كل مية يقولها. أشهر إجابة في السؤال تعطيك 10 نقاط، وكل ما كانت إجابتك أندر منها قرّبت من 100. الغلط والتخطي صفر.</p>
    <h2>من وين تجي النسب</h2>
    <p>بدأت النسب من أرقام حقيقية عن شهرة كل إجابة: كم صفحة في ويكي المعجبين حق العمل تذكرها، أو كم زيارة لصفحتها في ويكيبيديا، أو كم معجب حاطها في مفضلته في MyAnimeList. ومع كل لاعب تتعدّل حسب الإجابات اللي يعطيها الناس في الموقع فعلًا.</p>
    <h2>طرق اللعب</h2>
    <ul>
      <li><b>تحدي اليوم:</b> خمس أسئلة نفسها لكل الناس، ومحاولة وحدة في اليوم. يتجدد الساعة 12 بالليل بتوقيت الرياض.</li>
      <li><b>لحالك:</b> الندرة، مين الأشهر؟، ومن قريب. واكسر أفضل نتيجة لك.</li>
      <li><b>جوال واحد:</b> يلف عليكم، وكل واحد يشوف سرّه لحاله.</li>
      <li><b>كل واحد بجواله:</b> غرفة برمز، أونلاين.</li>
      <li><b>جَمعة:</b> تختارون الألعاب والأقسام اللي تبونها، وتجيكم مخلوطة لعبة ورا لعبة، ونقاطكم تتجمع.</li>
      <li><b>لوحة الفرق:</b> داخل الندرة، فرق على شاشة وحدة، وفيها سرقة ووسائل مساعدة.</li>
    </ul>
    <h2>جاوبت صح وقال لك غلط؟</h2>
    <p>ما فيه قائمة تكمل. لحالك: اضغط «متأكد إنها صح؟» وترجع لك المحاولة. مع ربعك: لو اتفقوا إنها صح تنحسب بنص النقاط. وبالحالتين توصلنا الإجابة ونراجعها، والصحيح ينضاف.</p>
    <h2>الحقوق</h2>
    <p>أودو مشروع معجبين مستقل، وما له علاقة رسمية بأصحاب الأعمال. أسماء الأعمال والشخصيات وصورها حقوقها لأصحابها، وتلقاهم في صفحة «الحقوق».</p>`,
  },
  // The stadium photos' licences (CC BY, CC BY-SA) need their photographers named: keep them here.
  rights: {
    title: "الحقوق",
    body: `
    <p class="lead">الصور حقوقها لأصحابها، وأودو مشروع معجبين ما له علاقة رسمية فيهم.</p>
    <h2>صور الأعمال</h2>
    <p>لقطات وصور رسمية من الأعمال نفسها ومن ألعابها، عبر Steam وFandom وTMDB.</p>
    <p dir="ltr">Toei Animation · Madhouse · Wit Studio · MAPPA · Studio Pierrot · David Production · Bones · OLM · Twin Engine · HBO · AMC · Netflix · NBC · Showtime · Sony Pictures Television · Marvel Studios · Warner Bros. · DC Studios · New Line Cinema · 20th Century Studios · Capcom · Rockstar Games · Naughty Dog · FromSoftware · Konami · Santa Monica Studio · Czech Games Edition</p>
    <h2>الرسومات</h2>
    <p>المطبخ (Omorphia)، مكتب المحقق (Ulex)، وملصق الأفنجرز الرسمي (Ryan Meinerding).</p>
    <h2>صور لعبة «من قريب»</h2>
    <p>لقطات من داخل الأعمال نفسها، عبر Fandom، وصور الألعاب الرسمية من Steam وويكي ماينكرافت. حقوقها لأصحابها. بعض صور الحيوانات والمعالم عبر wallhaven، والباقي من ويكيميديا كومنز، مصغّرة:</p>
    <ul>
      <li><a href="https://commons.wikimedia.org/wiki/File:184_Angolan_giraffe_licking_its_nose_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg">زرافة</a>: Giles Laurent (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:King_penguin_Aptenodytes_patagonicus-4932.jpg">بطريق</a>: Isiwal (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Eagle_Owl_IMG_9203.JPG">بومة</a>: Brocken Inaglory (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Mugger_crocodile_(Crocodylus_palustris)_head.jpg">تمساح</a>: Charles J. Sharp (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Koala_(Phascolarctos_cinereus),_S%C3%ADdney,_Australia18.JPG">كوالا</a>: Diego Delso (<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Forester_kangaroo_(Macropus_giganteus_tasmaniensis)_juvenile_hopping_Esk_Valley.jpg">كنغر</a>: Charles J. Sharp (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:001_Greater_flamingo_in_flight_in_the_Camargue_Photo_by_Giles_Laurent.jpg">فلامنجو</a>: Giles Laurent (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Bald_eagle_at_the_Hawk_Conservancy_Trust_2-2.jpg">نسر</a>: Lewis Hulbert (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Polar_Bear_with_its_tongue_sticking_out.jpg">دب قطبي</a>: Christopher Michel (<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Mountain_gorilla_(Gorilla_beringei_beringei)_female_eating_root.jpg">غوريلا</a>: Charles J. Sharp (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Alaska_Red_Fox_(Vulpes_vulpes).jpg">ثعلب</a>: Gregory &quot;Slobirdr&quot; Smith (<a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Iberian_Wolf_AdF_001.jpg">ذئب</a>: Arturo de Frias Marques (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Moon_jellyfish_at_Gota_Sagher.JPG">قنديل البحر</a>: Alexander Vasenin (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Honey_bee_portrait_(5454333517).jpg">نحلة</a>: Gilles San Martin from Namur, Belgium (<a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:1000_Three_domes_of_Oia_in_Santorini_Photo_by_Giles_Laurent.jpg">سانتوريني</a>: Giles Laurent (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Neuschwanstein_Castle_from_Marienbr%C3%BCcke,_2011_May.jpg">قلعة نويشفانشتاين</a>: Ximonic, Simo Räsänen (post-processing) &amp; Tauno Räsänen (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Patio_de_los_Arrayanes_detail_Alhambra_Granada_Spain.jpg">قصر الحمراء</a>: Jebulon (CC0)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Stonehenge_ouest.jpg">ستونهنج</a>: Velvet (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Mount_Rushmore_detail_view.jpg">جبل راشمور</a>: Thomas Wolf, www.foto-tw.de (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Blacktip_reef_shark_(Carcharhinus_melanopterus)_Moorea_4.jpg">قرش</a>: Charles J. Sharp (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Hipop%C3%B3tamo_(Hippopotamus_amphibius),_parque_nacional_de_Chobe,_Botsuana,_2018-07-28,_DD_82.jpg">فرس النهر</a>: Diego Delso (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Indian_rhinoceros_(Rhinoceros_unicornis)_4.jpg">وحيد القرن</a>: Charles J. Sharp (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:White-throated_Kingfisher_in_Ludhiana_district,_Punjab_03.jpg">طائر الرفراف</a>: Satdeep Gill (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Grey_squirrel_(Sciurus_carolinensis)_02.jpg">سنجاب</a>: Charles J. Sharp (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Panda_g%C3%A9ant_(Ailuropoda_melanoleuca)_(1).jpg">باندا</a>: Gzen92 (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Pavo_cristatus_-_Maroparque_01.jpg">طاووس</a>: H. Zell (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Erinaceus_roumanicus_2020_G2.jpg">قنفذ</a>: George Chernilevsky (Public domain)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Statue_of_Liberty_-_04.jpg">تمثال الحرية</a>: Carlos Delgado (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Niagara-Falls-Horseshoe-Falls-view.jpg">شلالات نياغارا</a>: Photo (c)2007 Helen Filatova (<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Riyadh_Skyline_showing_the_King_Abdullah_Financial_District_(KAFD)_and_the_famous_Kingdom_Tower_.jpg">برج المملكة</a>: B.alotaby (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Petra_Jordan_BW_36.JPG">البتراء</a>: Berthold Werner (Public domain)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Per%C3%BA,_2015-07-30,_DD_47.JPG">ماتشو بيتشو</a>: Diego Delso (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Sydney_Opera_House_01.jpg">أوبرا سيدني</a>: Bernard Gagnon (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Tower_Bridge_from_Shad_Thames.jpg">جسر البرج</a>: Colin (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Hagia_Sophia_Mars_2013.jpg">آيا صوفيا</a>: Arild Vågen (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Matterhorn_sunset_2016_(Unsplash).jpg">جبل ماترهورن</a>: Sam Ferrara samferrara (CC0)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Attica_06-13_Athens_50_View_from_Philopappos_-_Acropolis_Hill.jpg">الأكروبوليس</a>: A.Savin (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
    </ul>
    <p>مجسمات الألعاب في الواجهة مرسومة بالذكاء الاصطناعي.</p>
    <h2>صور من ويكيميديا كومنز</h2>
    <ul>
      <li>Krzysztof Popławski (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)</li>
      <li>أولد ترافورد: Stacey MacNaught (<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>)</li>
      <li>الجوهرة: saudipics (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Quran_page.jpg">مصحف، خلفية «القرآن الكريم»</a>: Cemallamec، مقصوصة (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/wiki/File:Masjid_e_Nabawi_Courtyard_Umbrellas.jpg">ساحة المسجد النبوي، خلفية «السيرة»</a>: King Eliot، مقصوصة (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li><a href="https://commons.wikimedia.org/w/index.php?curid=103853902">بيت خالد العظم في دمشق، ثيم «باب الحارة»</a>: Dosseman، مقصوصة (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li>خيمة «سوالفنا»: LBM1948، مقصوصة (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
    </ul>`,
  },
  privacy: {
    title: "الخصوصية",
    body: `
    ${collects() ? `<p class="lead">باختصار: ما عندنا حسابات ولا نطلب بريدك. بس نحفظ الاسم اللي تكتبه وإجاباتك في ألعاب الأسئلة.</p>
    <h2>الإجابات اللي نحفظها</h2>
    <p>كل ما تجاوب سؤال، ينحفظ: الاسم اللي كتبته، واللعبة، والسؤال، وإجابتك وهل هي صح، والوقت، ورمز عشوائي من أربع أحرف يفرّق بين الأجهزة. تتشفّر على جهازك قبل ما تطلع، وتنحفظ مشفّرة في خدمة رسائل عامة (HiveMQ)، وما يقدر يفتحها إلا احنا. نستخدمها عشان نشوف وش يلعب الناس ونصلّح الأسئلة، والأقدم ينمسح لما تكثر. الأدوار والتصويت السري والكذبات والرسم ما تنحفظ.</p>
    <p>ما تبي اسمك ينحفظ؟ العب بدون اسم أو اكتب أي لقب. وتبي نمسح إجاباتك؟ اكتب لنا في <a href="https://github.com/Dosto-sketch/anime-rare-challenge/issues">صفحة المشروع</a> مع اسمك ووقت لعبك تقريبًا.</p>` : `<p class="lead">باختصار: ما عندنا حسابات، وما نجمع اسمك أو بريدك أو أي شي يعرّف عليك.</p>`}
    <h2>اللي ينحفظ على جهازك بس</h2>
    <p>اسمك وصورتك في «ملفك»، وأسماء اللاعبين اللي تكتبها، وأفضل نتايجك، والأسئلة اللي لعبتها (عشان ما تتكرر)، وإعداد الصوت، وكم أنتم، وآخر لعبة لعبتها، ونتيجتك في تحدي اليوم وسلسلتك، ولعبة الفرق اللي ما خلصت. ${collects() ? "هذي في متصفحك، وما يوصلنا منها إلا اللي ذكرناه فوق." : "هذي كلها في متصفحك، وما تنرسل لنا."} تمسحها كلها من إعدادات المتصفح (مسح بيانات الموقع)، وتمسح صورتك من «ملفك».</p>
    <h2>العدّاد</h2>
    <p>نعدّ أرقام بدون أي معلومة عنك: كم جهاز فتح الموقع، كم جولة انلعبت في كل لعبة، وكم مرة انقالت كل إجابة لكل سؤال (هذي اللي تعدّل النسب). العدّ يصير في خدمة عدّ مجانية عامة (abacus.jasoncameron.dev)، وما معه اسم ولا رقم يميّزك.</p>
    <h2>الإجابات اللي تبلّغ عنها</h2>
    <p>لو ضغطت إن إجابتك صحيحة، أو اتفق ربعك عليها، تنرسل لنا الإجابة وسؤالها بس عن طريق نفس خدمة العدّ، بدون اسمك. لا تكتب فيها معلومات شخصية.</p>
    <h2>الأونلاين</h2>
    <p>غرف الأونلاين تمشي عبر خوادم رسائل عامة (EMQX وHiveMQ). كل رسالة مشفّرة بمفتاح مأخوذ من رمز الغرفة، فما يقراها إلا اللي عنده الرمز. اسمك وصورتك، واللي تكتبه أو ترسمه في اللعب، يوصل للي معك في الغرفة${collects() ? "، وإجاباتك في ألعاب الأسئلة نحفظها مثل ما ذكرنا فوق" : " بس"}.</p>
    <h2>خدمات ثانية</h2>
    <p>الموقع مستضاف على GitHub Pages، وخطوط الثيمات من Google Fonts. هذي الخدمات، مثل أي موقع، تشوف عنوان جهازك على الإنترنت لما تحمّل منها. ما عندنا إعلانات ولا كوكيز تتبّع.</p>
    <p class="muted-line">آخر تحديث: ديسمبر 2026.</p>`,
  },
};
