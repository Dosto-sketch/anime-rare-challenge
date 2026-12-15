# ODDO · أودو

لعبة أسئلة بثلاث فئات:
- **أنميات:** ون بيس، هجوم العمالقة، هنتر × هنتر
- **مسلسلات:** صراع العروش، آل التنين، بريكنغ باد
- **رياضة:** كرة القدم

كل سؤال له إجابات صحيحة كثيرة، وكل ما كانت إجابتك أندر أخذت نقاط أكثر.
العب لحالك، أو أونلاين مع أصحابك برمز غرفة. سوّ ملفك (اسم وصورة) ويطلع على ورقة الفوز: ملصق مطلوب، رخصة هنتر، مرسوم ملكي...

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
| `js/games.js` | game settings, ranks, and the winner's document (`poster.kind`: wanted, license, file, decree, case, card) |
| `js/profile.js` | the player's name and picture, kept in localStorage; the picture travels in online rooms as a small JPEG |
| `js/match.js` | turns typed text into an answer (typos OK, several names not) |
| `js/net.js` | online transport: encrypted, signed messages over public MQTT relays |
| `js/app.js` | screens, game flow, online rooms (the host checks answers and keeps the clock) |
| `img/bg/` | one background per game (`<game>.jpg`, `<game>-sm.jpg` for phones); credits in the page footer |
| `js/fx.js` | motion: Lenis smooth scroll, the rolling bounty, tilting posters, the split-flap room code |
| `js/vendor/lenis.mjs` | [Lenis](https://github.com/darkroomengineering/lenis) 1.3.30, MIT |
| `PRODUCT.md` | who the game is for and the design direction |

## Question banks

Each bank is built from a source in `data-src/<id>.mjs`: entities (every possible answer, with one fame score for that show) and questions (which entities answer them). `node scripts/build-data.mjs` writes `js/data/<id>.js`, and each bank loads only when its game is opened.

Questions added later live in `data-src/plus/<id>.txt`: a question line, then its answers, best known first (the format is described in `scripts/build-data.mjs`). Every game has at least 40 playable questions.

Pick rates are never typed by hand: they are each answer's fame squared, shared out to 100. So an answer is cheap or valuable in the same way in every question it appears in. For anime, character fame comes from MyAnimeList favourites (`node scripts/fetch-mal.mjs`, then `node scripts/apply-mal.mjs <id>`); a line ending in `// fame by hand` keeps its hand-set value.

## Credits

- Smooth scroll: [Lenis](https://github.com/darkroomengineering/lenis) by darkroom.engineering (MIT).
- The rolling number, tilting poster and split-flap code are plain-JS ports of [React Bits](https://github.com/DavidHDev/react-bits) components (CountUp, TiltedCard, SplitFlapText) by David Haz, MIT + Commons Clause; the notice is kept in `js/fx.js`.
