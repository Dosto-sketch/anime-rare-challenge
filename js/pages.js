// ---------- The plain pages: about the game, and privacy ----------
// Keep the privacy page true to the code: if the site starts sending or keeping something new, say it here.
export const PAGES = {
  about: {
    title: "عن أودو",
    body: `
    <p class="lead">أودو لعبة أسئلة عن الأعمال اللي تحبها: أنميات، مسلسلات، وكرة القدم. لكل سؤال إجابات صحيحة كثيرة، والفكرة إنك تجيب الصحيحة اللي ما يتذكرها أحد.</p>
    <h2>كيف تنحسب النقاط</h2>
    <p>كل إجابة لها نسبة: كم واحد من كل مية يقولها. أشهر إجابة في السؤال تعطيك 10 نقاط، وكل ما كانت إجابتك أندر منها قرّبت من 100. الغلط والتخطي صفر.</p>
    <h2>من وين تجي النسب</h2>
    <p>بدأت النسب من أرقام حقيقية عن شهرة كل إجابة: كم صفحة في ويكي المعجبين حق العمل تذكرها، أو كم زيارة لصفحتها في ويكيبيديا، أو كم معجب حاطها في مفضلته في MyAnimeList. ومع كل لاعب تتعدّل حسب الإجابات اللي يعطيها الناس في الموقع فعلًا.</p>
    <h2>طرق اللعب</h2>
    <ul>
      <li><b>لحالك:</b> 9 أسئلة، واكسر أفضل نتيجة لك.</li>
      <li><b>أونلاين:</b> غرفة برمز، من 2 إلى 5 لاعبين، كل واحد من جهازه.</li>
      <li><b>جَمعة:</b> فرق على شاشة وحدة، لوحة أقسام، سرقة، ووسائل مساعدة. اللعبة هي المقدّم.</li>
    </ul>
    <h2>الحقوق</h2>
    <p>أودو مشروع معجبين مستقل، وما له علاقة رسمية بأصحاب الأعمال. أسماء الأعمال والشخصيات وصورها حقوقها لأصحابها، وتلقاهم في صفحة «الحقوق».</p>`,
  },
  // The stadium photos' licences (CC BY, CC BY-SA) need their photographers named: keep them here.
  rights: {
    title: "الحقوق",
    body: `
    <p class="lead">الصور حقوقها لأصحابها، وأودو مشروع معجبين ما له علاقة رسمية فيهم.</p>
    <h2>صور الأعمال</h2>
    <p>صور من الأعمال نفسها، بعضها عبر TMDB.</p>
    <p dir="ltr">Toei Animation · Madhouse · Wit Studio · MAPPA · Studio Pierrot · David Production · Bones · OLM · Twin Engine · HBO · AMC · Netflix · NBC · Showtime · Sony Pictures Television · Marvel Studios · Warner Bros. · DC Studios · New Line Cinema · 20th Century Studios · Capcom · Rockstar Games · Naughty Dog · FromSoftware · Konami · Santa Monica Studio · Czech Games Edition</p>
    <h2>رسومات المعجبين</h2>
    <p>عبر wallhaven: المطبخ (Omorphia)، مالينيا (WLOP)، غوكو (5002 bus)، الأفنجرز (Ryan Meinerding).</p>
    <h2>صور من ويكيميديا كومنز</h2>
    <ul>
      <li>Krzysztof Popławski (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)</li>
      <li>أولد ترافورد: Stacey MacNaught (<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>)</li>
      <li>الجوهرة: saudipics (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
      <li>خيمة «سوالفنا»: LBM1948، مقصوصة (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>)</li>
    </ul>`,
  },
  privacy: {
    title: "الخصوصية",
    body: `
    <p class="lead">باختصار: ما عندنا حسابات، وما نجمع اسمك أو بريدك أو أي شي يعرّف عليك.</p>
    <h2>اللي ينحفظ على جهازك بس</h2>
    <p>اسمك وصورتك في «ملفك»، وأفضل نتايجك، والأسئلة اللي لعبتها (عشان ما تتكرر)، وإعداد الصوت، والجَمعة اللي ما خلصت. هذي كلها في متصفحك، وما تنرسل لنا. تمسحها كلها من إعدادات المتصفح (مسح بيانات الموقع)، وتمسح صورتك من «ملفك».</p>
    <h2>العدّاد</h2>
    <p>نعدّ أرقام بدون أي معلومة عنك: كم جهاز فتح الموقع، كم جولة انلعبت في كل لعبة، وكم مرة انقالت كل إجابة لكل سؤال (هذي اللي تعدّل النسب). العدّ يصير في خدمة عدّ مجانية عامة (abacus.jasoncameron.dev)، وما معه اسم ولا رقم يميّزك.</p>
    <h2>الأونلاين</h2>
    <p>غرف الأونلاين تمشي عبر خوادم رسائل عامة (EMQX وHiveMQ). كل رسالة مشفّرة بمفتاح مأخوذ من رمز الغرفة، فما يقراها إلا اللي عنده الرمز. اسمك وصورتك يوصلون للاعبين اللي معك في الغرفة بس.</p>
    <h2>خدمات ثانية</h2>
    <p>الموقع مستضاف على GitHub Pages، والخطوط من Google Fonts، وأداة الأونلاين من unpkg. هذي الخدمات، مثل أي موقع، تشوف عنوان جهازك على الإنترنت لما تحمّل منها. ما عندنا إعلانات ولا كوكيز تتبّع.</p>
    <p class="muted-line">آخر تحديث: ديسمبر 2026.</p>`,
  },
};
