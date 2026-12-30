// ---------- Worlds: every game plays in its own material ----------
// One entry per game. The look itself (paper, frame, stamp) is in css/worlds.css under [data-world="<id>"].
//   en    its name in its own lettering, for the cards on the section pages
//   at    where the scene's subject stands, 0 (left) to 1 (right): phones centre on it, wide screens put the
//         panel on the other side of it
//   push  how far wide screens move the scene aside (a share of its width), when "at" alone leaves part of the subject behind the panel
//   up    how far (% of the screen's height) the scene rises on phones when the panel is tall, so the face clears it
//   dark  the material is dark, with light ink
//   ar/la the Arabic and Latin typefaces (Google Fonts), loaded when the game opens
//   doc   the shape an answer lands in: poster, id (a card), tile, title (words only)
//   move  how it lands (a keyframe name in css/worlds.css)
//   hit / miss   its heading for a right answer and for a wrong one
//   mark  a large sign on it: (tier, answer) => text
import { TIERS } from "./ui.js";
import { tr } from "./lang.js";

const by = (...list) => t => list[TIERS.findIndex(x => x.id === t)] ?? "";   // legendary, epic, rare, uncommon, common
const stars = by("★★★★★", "★★★★", "★★★", "★★", "★");

export const WORLDS = {
  bluelock: { en: "BLUE LOCK", at: 0.5, dark: 1, doc: "id", move: "slash", ar: "Kufam:wght@800", la: "Anton", hit: "GOAL", miss: "LOCK OFF", mark: by("1", "6", "22", "99", "300") },
  captain: { en: "CAPTAIN TSUBASA", at: 0.62, up: 14, doc: "poster", move: "fly", ar: "Lalezar", la: "Oswald:wght@700", hit: "GOAL!", miss: "OFFSIDE", mark: by("10", "9", "7", "11", "12") },
  mha: { en: "MY HERO ACADEMIA", at: 0.6, up: 14, doc: "id", move: "punch", ar: "Lalezar", la: "Bangers", hit: "PLUS ULTRA!", miss: "QUIRKLESS", mark: by("S", "A", "B", "C", "D") },
  opm: { en: "ONE PUNCH MAN", at: 0.57, up: 16, doc: "poster", move: "punch", ar: "Lalezar", la: "Bangers", hit: "ONE PUNCH!", miss: "OK.", mark: by("S", "A", "B", "C", "-") },
  pokemon: { en: "POKÉMON", at: 0.42, up: 24, doc: "tile", move: "flip", ar: "Baloo+Bhaijaan+2:wght@800", la: "Baloo+Bhaijaan+2:wght@800", hit: "Gotcha!", miss: "It got away", mark: by("★★★", "★★", "★", "◆", "●") },
  friends: { en: "F·R·I·E·N·D·S", at: 0.5, up: 3, doc: "poster", move: "flip", ar: "Playpen+Sans+Arabic:wght@700", la: "Permanent+Marker", hit: "How you doin'?", miss: "We were on a break!" },
  squid: { en: "SQUID GAME", at: 0.5, dark: 1, doc: "id", move: "snap", ar: "Handjet:wght@700", la: "Oswald:wght@700", hit: "PASS", miss: "ELIMINATED", mark: by("□", "△", "○", "○", "○") },
  twd: { en: "THE WALKING DEAD", at: 0.7, dark: 1, doc: "poster", move: "scan", ar: "El+Messiri:wght@700", la: "Special+Elite", hit: "STILL ALIVE", miss: "BITTEN" },
  bab: { en: "BAB AL-HARA", at: 0.45, doc: "poster", move: "unroll", ar: "Aref+Ruqaa:wght@700", la: "IM+Fell+English+SC", hit: "كفو يا زلمة الحارة", miss: "مو من حارتنا" },
  ff: { en: "FAST & FURIOUS", at: 0.85, up: 22, dark: 1, doc: "id", move: "slide", ar: "Alexandria:wght@800", la: "Racing+Sans+One", hit: "FAMILY", miss: "BUSTED" },
  potc: { en: "Pirates of the Caribbean", at: 0.5, doc: "poster", move: "unroll", ar: "Aref+Ruqaa:wght@700", la: "Pirata+One", hit: "Savvy?", miss: "Walk the plank" },
  jp: { en: "JURASSIC PARK", at: 0.6, up: 10, doc: "id", move: "drop", ar: "El+Messiri:wght@700", la: "Black+Ops+One", hit: "ACCESS GRANTED", miss: "ACCESS DENIED" },
  ac: { en: "ASSASSIN'S CREED", at: 0.76, doc: "title", move: "scan", ar: "El+Messiri:wght@700", la: "Cinzel:wght@800", hit: "SYNCHRONIZED", miss: "DESYNCHRONIZED" },
  cod: { en: "CALL OF DUTY", at: 0.44, up: 14, dark: 1, doc: "id", move: "shot", ar: "IBM+Plex+Sans+Arabic:wght@700", la: "Black+Ops+One", hit: "MISSION COMPLETE", miss: "K.I.A.", mark: by("★★★★★", "★★★★", "★★★", "★★", "★") },
  mario: { en: "SUPER MARIO", at: 0.5, up: 30, doc: "tile", move: "snap", ar: "Baloo+Bhaijaan+2:wght@800", la: "Press+Start+2P", hit: "COURSE CLEAR!", miss: "GAME OVER", mark: by("★", "★", "★", "?", "?") },
  wwe: { en: "WRESTLING", at: 0.45, dark: 1, doc: "poster", move: "slam", ar: "Kufam:wght@800", la: "Anton", hit: "1! 2! 3!", miss: "TAPPED OUT", mark: by("★★★★★", "★★★★", "★★★", "★★", "★") },
  // anime
  op:       { en: "ONE PIECE", at: .71, up: 9, doc: "poster", move: "slam", la: "Abril+Fatface", hit: "WANTED", miss: "ESCAPED" },
  aot:      { en: "ATTACK ON TITAN", at: .59, up: 6, doc: "id", move: "drop", ar: "El+Messiri:wght@700", la: "Black+Ops+One", hit: "SURVEY CORPS", miss: "MISSING IN ACTION", mark: by("S", "A", "B", "C", "D") },
  hxh:      { en: "HUNTER × HUNTER", at: .5, dark: 1, doc: "id", move: "flip", ar: "Alexandria:wght@800", la: "Cinzel:wght@800", hit: "HUNTER LICENSE", miss: "EXAM FAILED", mark: by("★★★", "★★", "★", "☆", "☆") },
  naruto:   { en: "NARUTO", at: .58, doc: "poster", move: "unroll", ar: "Lalezar", la: "Shojumaru", hit: "MISSION COMPLETE", miss: "MISSION FAILED", mark: by("S", "A", "B", "C", "D") },
  jjk:      { en: "JUJUTSU KAISEN", at: .475, dark: 1, doc: "id", move: "slash", ar: "Kufam:wght@800", la: "Anton", hit: by("SPECIAL GRADE", "GRADE 1", "GRADE 2", "GRADE 3", "GRADE 4"), miss: "CURSED", mark: () => "呪" },
  jojo:     { en: "JOJO", at: .72, up: 9, doc: "poster", move: "punch", ar: "Lalezar", la: "Bangers", hit: "STAND POWER", miss: "RETIRED", mark: by("A", "B", "C", "D", "E") },
  fma:      { en: "FULLMETAL ALCHEMIST", at: .58, up: 17, dark: 1, doc: "poster", move: "spin", ar: "El+Messiri:wght@700", la: "Cinzel:wght@800", hit: "STATE ALCHEMIST", miss: "REBOUND" },
  berserk:  { en: "Berserk", at: .72, dark: 1, doc: "poster", move: "slam", ar: "Scheherazade+New:wght@700", la: "Pirata+One", hit: "Struggler", miss: "Sacrificed" },
  monster:  { en: "MONSTER", at: .7, up: 8, doc: "id", move: "slide", ar: "IBM+Plex+Sans+Arabic:wght@700", la: "Special+Elite", hit: "AKTE 086 / BKA", miss: "NAMENLOS", mark: () => "?" },
  bleach:   { en: "BLEACH", at: .34, up: 9, doc: "poster", move: "slash", ar: "Alexandria:wght@800", la: "Anton", hit: "BANKAI", miss: "HOLLOW" },
  vinland:  { en: "VINLAND SAGA", at: .5, dark: 1, doc: "poster", move: "slide", ar: "Scheherazade+New:wght@700", la: "Metamorphous", hit: "SAGA", miss: "LOST AT SEA" },
  // series
  got:      { en: "GAME OF THRONES", at: .72, up: 8, doc: "poster", move: "unroll", ar: "Aref+Ruqaa:wght@700", la: "Cinzel:wght@800", hit: "وصل الغراب", miss: "منفي إلى الجدار" },
  hotd:     { en: "HOUSE OF THE DRAGON", at: .48, dark: 1, doc: "poster", move: "ember", ar: "Aref+Ruqaa:wght@700", la: "Cinzel:wght@800", hit: "النار والدم", miss: "احترقت" },
  bb:       { en: "BREAKING BAD", at: .475, dark: 1, doc: "tile", move: "flip", ar: "Cairo:wght@900", la: "Anton", hit: "ELEMENT", miss: "NOT PURE", mark: (t, a) => { const w = String(a[1]).replace(/[^A-Za-z]/g, ""); return w ? w[0].toUpperCase() + (w[1] || "").toLowerCase() : "Br"; } },
  office:   { en: "THE OFFICE", at: .385, up: 20, doc: "poster", move: "drop", ar: "Cairo:wght@900", la: "Playfair+Display:wght@900", hit: "THE DUNDIE GOES TO", miss: "NO DUNDIE" },
  dark:     { en: "DARK", at: .51, up: 17, dark: 1, doc: "poster", move: "fog", ar: "Zain:wght@800", la: "Courier+Prime:wght@700", hit: "VERMISST", miss: "1986 · 2019 · 2052" },
  dexter:   { en: "DEXTER", at: .42, doc: "id", move: "slide", ar: "IBM+Plex+Sans+Arabic:wght@700", la: "Courier+Prime:wght@700", hit: "BLOOD SLIDE", miss: "CONTAMINATED", mark: () => "" },
  sopranos: { en: "THE SOPRANOS", at: .49, dark: 1, doc: "id", move: "fog", ar: "Amiri:wght@700", la: "Special+Elite", hit: "FBI SURVEILLANCE", miss: "SLEEPS WITH THE FISHES", mark: () => "$" },
  aksk:     { en: "A KNIGHT OF THE SEVEN KINGDOMS", at: .7, up: 2, doc: "poster", move: "joust", ar: "Aref+Ruqaa:wght@700", la: "Cinzel:wght@800", hit: "بطل آشفورد", miss: "طاح عن حصانه" },
  bcs:      { en: "Better Call Saul", at: .69, up: 15, doc: "id", move: "slide", ar: "Cairo:wght@900", la: "Permanent+Marker", hit: "CASE WON!", miss: "OBJECTION!", mark: () => "⚖" },
  st:       { en: "STRANGER THINGS", at: .5, dark: 1, doc: "title", move: "flicker", ar: "Amiri:wght@700", la: "Libre+Baskerville:wght@700", hit: "HAWKINS LAB", miss: "THE UPSIDE DOWN" },
  // movies
  hp:       { en: "Harry Potter", at: .26, doc: "poster", move: "fly", ar: "Amiri:wght@700", la: "Pirata+One", hit: "Hogwarts", miss: "Obliviate" },
  mcu:      { en: "MARVEL", at: .27, dark: 1, doc: "id", move: "scan", ar: "Alexandria:wght@800", la: "Orbitron:wght@800", hit: "ASSEMBLED", miss: "SNAPPED", mark: () => "A" },
  dc:       { en: "DC", at: .23, doc: "poster", move: "spin", ar: "Noto+Kufi+Arabic:wght@800", la: "Playfair+Display:wght@900", hit: "Gotham Gazette", miss: "Sent to Arkham" },
  lotr:     { en: "The Lord of the Rings", at: .7, up: 13, doc: "poster", move: "ember", ar: "Aref+Ruqaa:wght@700", la: "Metamorphous", hit: "The Red Book", miss: "You shall not pass" },
  homealone:{ en: "HOME ALONE", at: .81, doc: "poster", move: "drop", ar: "Playpen+Sans+Arabic:wght@700", la: "Permanent+Marker", hit: "BATTLE PLAN", miss: "TRAPPED!" },
  // video games
  re:       { en: "RESIDENT EVIL", at: .35, up: 6, dark: 1, doc: "id", move: "scan", ar: "IBM+Plex+Sans+Arabic:wght@700", la: "VT323", hit: "ITEM ACQUIRED", miss: "YOU ARE DEAD", mark: () => "✚" },
  rdr:      { en: "Red Dead Redemption", at: .72, up: 4, dark: 1, doc: "poster", move: "shot", ar: "Scheherazade+New:wght@700", la: "Rye", hit: "REWARD", miss: "DEAD" },
  tlou:     { en: "THE LAST OF US", at: .685, up: 5, dark: 1, doc: "poster", move: "drop", ar: "Zain:wght@800", la: "Special+Elite", hit: "FIREFLIES", miss: "INFECTED" },
  souls:    { en: "Souls", at: .6, up: 8, dark: 1, doc: "title", move: "fog", ar: "Amiri:wght@700", la: "Cormorant+SC:wght@700", hit: "Great Enemy Felled", miss: "You Died" },
  sh:       { en: "SILENT HILL", at: .45, dark: 1, doc: "poster", move: "fog", ar: "Mirza:wght@700", la: "Special+Elite", hit: "STILL IN TOWN", miss: "LOST IN THE FOG" },
  gow:      { en: "GOD OF WAR", at: .65, up: 6, dark: 1, doc: "poster", move: "slam", ar: "Scheherazade+New:wght@700", la: "Metamorphous", hit: "WORTHY", miss: "NOT READY, BOY" },
  // sports
  fb:       { en: "FOOTBALL", at: .5, dark: 1, doc: "id", move: "flip", ar: "Tajawal:wght@900", la: "Anton", hit: "MAN OF THE MATCH", miss: "RED CARD", mark: stars },
  spl:      { en: "SAUDI LEAGUE", at: .5, doc: "id", move: "slide", ar: "Beiruti:wght@800", la: "Oswald:wght@700", hit: "MATCH TICKET", miss: "OFFSIDE", mark: by("VIP", "A", "B", "C", "D") },
  ucl:      { en: "CHAMPIONS LEAGUE", at: .44, dark: 1, doc: "poster", move: "rise", ar: "Alexandria:wght@800", la: "Oswald:wght@700", hit: "CHAMPIONS", miss: "KNOCKED OUT", mark: stars },
  epl:      { en: "PREMIER LEAGUE", at: .5, dark: 1, doc: "title", move: "scan", ar: "Cairo:wght@900", la: "Anton", hit: "GOAL!", miss: "VAR: NO GOAL" },
  clasico:  { en: "EL CLÁSICO", at: .75, up: 10, dark: 1, doc: "poster", move: "punch", ar: "Kufam:wght@800", la: "Anton", hit: "GOLAZO", miss: "FUERA" },
  // daily life and general
  daily:    { at: .5, doc: "poster", move: "stick", ar: "Playpen+Sans+Arabic:wght@700", hit: "على باب الثلاجة", miss: "طاحت الورقة" },
  words:    { at: .5, doc: "tile", move: "snap", ar: "Marhey:wght@700", hit: "ركبت القطعة", miss: "ما ركبت", mark: by("5", "4", "3", "2", "1") },
  letters:  { at: .32, up: 17, doc: "poster", move: "stick", ar: "Playpen+Sans+Arabic:wght@700", hit: by("ممتاز مع نجمة", "ممتاز", "جيد جدًا", "جيد", "لا بأس"), miss: "راجع دروسك" },
  sync:     { at: .46, doc: "poster", move: "flip", ar: "Reem+Kufi:wght@700", la: "Special+Elite", en: "CODENAMES", hit: "CODENAME", miss: "WRONG AGENT" },
  // December 2026: seventeen more
  db:       { en: "DRAGON BALL", at: .62, up: 4, doc: "poster", move: "rise", ar: "Baloo+Bhaijaan+2:wght@800", la: "Bungee", hit: "IT'S OVER 9000!", miss: "POWER LEVEL 5" },
  dn:       { en: "DEATH NOTE", at: .78, up: 2, dark: 1, doc: "title", move: "drop", ar: "Amiri:wght@700", la: "Pirata+One", hit: "Written in the Note", miss: "40 seconds are up" },
  ds:       { en: "DEMON SLAYER", at: .17, up: 4, dark: 1, doc: "poster", move: "slash", ar: "Scheherazade+New:wght@700", la: "Shojumaru", hit: "DEMON SLAIN", miss: "IT GOT AWAY" },
  conan:    { en: "DETECTIVE CONAN", at: .5, up: 2, doc: "id", move: "scan", ar: "Baloo+Bhaijaan+2:wght@800", la: "Luckiest+Guy", hit: "CASE CLOSED", miss: "WRONG SUSPECT", mark: () => "1" },
  pb:       { en: "PEAKY BLINDERS", at: .53, up: 4, dark: 1, doc: "poster", move: "slide", ar: "Aref+Ruqaa:wght@700", la: "Playfair+Display:wght@900", hit: "BY ORDER", miss: "NO DEAL" },
  heist:    { en: "LA CASA DE PAPEL", at: .44, up: 6, dark: 1, doc: "poster", move: "slam", ar: "Cairo:wght@900", la: "Oswald:wght@700", hit: "BELLA CIAO", miss: "POLICÍA" },
  sw:       { en: "STAR WARS", at: .5, up: 4, dark: 1, doc: "title", move: "fly", ar: "Alexandria:wght@800", la: "Michroma", hit: "The Force is strong", miss: "It's a trap!" },
  disney:   { en: "DISNEY · PIXAR", at: .56, up: 4, doc: "poster", move: "fly", ar: "Lemonada:wght@700", la: "Luckiest+Guy", hit: "TO INFINITY!", miss: "FALLING WITH STYLE" },
  mc:       { en: "MINECRAFT", at: .5, doc: "tile", move: "snap", ar: "Handjet:wght@700", la: "Press+Start+2P", hit: "ACHIEVEMENT GET!", miss: "YOU DIED!", mark: (t, a) => String(a[1]).replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "MC" },
  gta:      { en: "GTA", at: .48, up: 3, dark: 1, doc: "poster", move: "shot", ar: "Kufam:wght@800", la: "Anton", hit: "MISSION PASSED!", miss: "WASTED" },
  wc:       { en: "WORLD CUP", at: .45, up: 4, dark: 1, doc: "poster", move: "unroll", ar: "Tajawal:wght@900", la: "Oswald:wght@700", hit: "WORLD CHAMPIONS", miss: "FULL TIME" },
  geo:      { en: "THE WORLD", at: .5, doc: "poster", move: "unroll", ar: "El+Messiri:wght@700", la: "IM+Fell+English+SC", hit: "Discovered", miss: "Off the map" },
  ksa:      { en: "SAUDI ARABIA", at: .78, dark: 1, doc: "poster", move: "rise", ar: "Reem+Kufi:wght@700", la: "Oswald:wght@700", hit: "كفو عليك", miss: "ما ضبطت" },
  food:     { en: "FOOD & DRINK", at: .5, doc: "poster", move: "stick", ar: "Marhey:wght@700", la: "Pacifico", hit: "بالعافية", miss: "انحرق الطبق" },
  brands:   { en: "BRANDS", at: .62, doc: "poster", move: "drop", ar: "Cairo:wght@900", la: "Space+Mono:wght@700", hit: "PAID", miss: "OUT OF STOCK" },
  animals:  { en: "WILDLIFE", at: .62, up: 3, doc: "poster", move: "slide", ar: "Lemonada:wght@700", la: "Special+Elite", hit: "SPOTTED!", miss: "IT RAN AWAY" },
  science:  { en: "SCIENCE & SPACE", at: .38, up: 3, dark: 1, doc: "id", move: "scan", ar: "Readex+Pro:wght@700", la: "Space+Mono:wght@700", hit: "EUREKA!", miss: "HYPOTHESIS REJECTED", mark: by("\u200eA+\u200e", "A", "B", "C", "D") },
  tech:     { en: "TECH", at: .45, up: 3, dark: 1, doc: "id", move: "scan", ar: "Alexandria:wght@800", la: "JetBrains+Mono:wght@700", hit: "200 OK", miss: "404 NOT FOUND" },
  web:      { en: "ONLINE", at: .55, up: 2, doc: "poster", move: "slide", ar: "Rubik:wght@800", la: "Poppins:wght@700", hit: "GONE VIRAL", miss: "NO SIGNAL" },
  hist:     { en: "WORLD HISTORY", at: .4, up: 3, dark: 1, doc: "poster", move: "unroll", ar: "Amiri:wght@700", la: "Cinzel:wght@700", hit: "VICTORIA", miss: "LOST TO TIME" },
  old:      { en: "REWIND", at: .76, up: 3, doc: "poster", move: "scan", ar: "Lalezar", la: "VT323", hit: "PLAY", miss: "NO TAPE" },
  crime:    { en: "CASE FILE", at: .6, up: 3, doc: "poster", move: "flicker", ar: "Cairo:wght@800", la: "Special+Elite", hit: "CASE CLOSED", miss: "FALSE LEAD" },
  survive:  { en: "LAST FIRE", at: .68, up: 3, dark: 1, doc: "poster", move: "rise", ar: "Alexandria:wght@800", la: "Rubik+Dirt", hit: "STILL ALIVE", miss: "FROZEN" },
  whatif:   { en: "WHAT IF", at: .36, up: 3, dark: 1, doc: "poster", move: "rise", ar: "Baloo+Bhaijaan+2:wght@800", la: "Righteous", hit: "DREAM BIG", miss: "WAKE UP" },
  ours:     { en: "MAJLIS", at: .6, up: 3, doc: "poster", move: "rise", ar: "El+Messiri:wght@700", la: "Cinzel:wght@700", hit: "WELCOME", miss: "NOT TODAY" },
  villain:  { en: "THE LAIR", at: .5, up: 3, dark: 1, doc: "poster", move: "flicker", ar: "Changa:wght@800", la: "Creepster", hit: "MUAHAHA", miss: "FOILED" },
  cars:     { en: "FULL THROTTLE", at: .54, push: .29, up: 3, dark: 1, doc: "poster", move: "slide", ar: "Changa:wght@800", la: "Racing+Sans+One", hit: "POLE POSITION", miss: "STALLED" },
  travel:   { en: "BOARDING PASS", at: .46, up: 3, doc: "poster", move: "slide", ar: "Rubik:wght@800", la: "Space+Mono:wght@700", hit: "CLEARED FOR TAKEOFF", miss: "FLIGHT DELAYED" },
  quran: { en: "THE QURAN", at: 0.45, doc: "poster", move: "unroll", ar: "Scheherazade+New:wght@700", la: "IM+Fell+English+SC", hit: "ما شاء الله", miss: "نراجعها سوا" },
  seerah: { en: "THE SEERAH", at: 0.5, doc: "poster", move: "unroll", ar: "Scheherazade+New:wght@700", la: "IM+Fell+English+SC", hit: "أحسنت", miss: "نراجعها سوا" },
  prophets: { en: "THE PROPHETS", at: 0.6, doc: "poster", move: "unroll", ar: "Scheherazade+New:wght@700", la: "IM+Fell+English+SC", hit: "أحسنت", miss: "نراجعها سوا" },
  worship: { en: "WORSHIP", at: 0.5, doc: "poster", move: "unroll", ar: "Scheherazade+New:wght@700", la: "IM+Fell+English+SC", hit: "بارك الله فيك", miss: "نراجعها سوا" },
  arab:     { en: "ARAB HISTORY", at: .62, up: 3, doc: "poster", move: "unroll", ar: "Scheherazade+New:wght@700", la: "IM+Fell+English+SC", hit: "أحسنت", miss: "ضاع الأثر" },
};

// The typefaces of a world, once each. Text shows in the site's own face until they arrive.
const asked = new Set();
export function loadFaces(w) {
  const want = [w.ar, w.la].filter(f => f && !asked.has(f));
  if (!want.length) return;
  want.forEach(f => asked.add(f));
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?${want.map(f => "family=" + f).join("&")}&display=swap`;
  document.head.append(l);
}

// The cards on a section page wear their worlds' lettering: one small request with only the letters on them.
const carded = new Set();
export function loadCardFaces(games) {
  const list = games.filter(g => WORLDS[g.id] && !carded.has(g.id));
  if (!list.length) return;
  list.forEach(g => carded.add(g.id));
  const faces = [...new Set(list.flatMap(g => [WORLDS[g.id].ar, WORLDS[g.id].la]).filter(Boolean))];
  const text = [...new Set(list.map(g => g.name + tr(g.name) + (WORLDS[g.id].en ?? "")).join(""))].sort().join("");
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?${faces.map(f => "family=" + f).join("&")}&text=${encodeURIComponent(text)}&display=swap`;
  document.head.append(l);
}
globalThis.addEventListener?.("oddo-lang", () => carded.clear()); // the other language's letters
// Which slice of a 16:9 picture an upright card shows, so its subject is in the middle (%).
export const cardAt = id => Math.round(Math.min(1, Math.max(0, ((WORLDS[id]?.at ?? .5) * 1.78 - .4) / .98)) * 100);

// How a scene is framed for its subject: --at for tall screens (which slice of a 16:9 picture shows),
// --shift for wide ones (moved away from the panel); side says where the panel stands.
export function framing(id) {
  const at = WORLDS[id]?.at ?? .5, side = at < .44 ? "right" : "left";
  const pos = Math.round(Math.min(1, Math.max(0, (at * 1500 - 195) / 1110)) * 100);
  const shift = WORLDS[id]?.push ?? (side === "left" ? Math.max(0, .73 - at) : Math.min(0, .27 - at));
  return { pos, side, shift: Math.round(shift * 100), up: -(WORLDS[id]?.up ?? 0) };
}
