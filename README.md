# تحدي الإجابة

لعبة أسئلة بثلاث فئات:
- **أنميات:** ون بيس، هجوم العمالقة، هنتر × هنتر
- **مسلسلات:** صراع العروش، آل التنين، بريكنغ باد
- **رياضة:** كرة القدم

كل سؤال له إجابات صحيحة كثيرة، وكل ما كانت إجابتك أندر أخذت نقاط أكثر.
العب لحالك، أو أونلاين مع أصحابك برمز غرفة.

لعبة معجبين غير رسمية. النسب تقديرية.

## للمطوّرين

الموقع ملفات ثابتة بدون build. افتحه عن طريق سيرفر محلي (ملفات ES modules ما تشتغل من `file://`):

```
npm start            # http://localhost:4173
npm test             # tests: answer matching, question banks, online message security
npm install && npm run test:e2e   # Playwright end-to-end tests (uses installed Microsoft Edge)
```

`SKIP_ONLINE=1 npm run test:e2e` skips the online test (it plays through the public relays and needs internet).

| Path | What |
|---|---|
| `index.html` | page markup |
| `css/style.css` | styles |
| `js/data/<game>.js` | question bank per game: `[Arabic name, English name, pick rate %, aliases]` |
| `js/games.js` | game settings, logos, ranks |
| `js/match.js` | turns typed text into an answer (typos OK, several names not) |
| `js/net.js` | online transport: encrypted, signed messages over public MQTT relays |
| `js/app.js` | screens, game flow, online rooms (the host checks answers and keeps the clock) |
| `img/` | logos and card artwork |
