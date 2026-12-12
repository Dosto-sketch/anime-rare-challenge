// ---------- Worlds: every game plays in its own material ----------
// One entry per game. The look itself (paper, frame, stamp) is in css/worlds.css under [data-world="<id>"].
//   en    its name in its own lettering, for the cards on the section pages
//   at    where the scene's subject stands, 0 (left) to 1 (right): phones centre on it, wide screens put the
//         panel on the other side of it
//   up    how far (% of the screen's height) the scene rises on phones when the panel is tall, so the face clears it
//   dark  the material is dark, with light ink
//   ar/la the Arabic and Latin typefaces (Google Fonts), loaded when the game opens
//   doc   the shape an answer lands in: poster, id (a card), tile, title (words only)
//   move  how it lands (a keyframe name in css/worlds.css)
//   hit / miss   its heading for a right answer and for a wrong one
//   mark  a large sign on it: (tier, answer) => text
import { TIERS } from "./ui.js";

const by = (...list) => t => list[TIERS.findIndex(x => x.id === t)] ?? "";   // legendary, epic, rare, uncommon, common
const stars = by("★★★★★", "★★★★", "★★★", "★★", "★");

export const WORLDS = {
  // anime
  op:       { en: "ONE PIECE", at: .71, up: 9, doc: "poster", move: "slam", la: "Abril+Fatface", hit: "WANTED", miss: "ESCAPED" },
  aot:      { en: "ATTACK ON TITAN", at: .59, up: 6, doc: "id", move: "drop", ar: "El+Messiri:wght@700", la: "Black+Ops+One", hit: "SURVEY CORPS", miss: "MISSING IN ACTION", mark: by("S", "A", "B", "C", "D") },
  hxh:      { en: "HUNTER × HUNTER", at: .5, dark: 1, doc: "id", move: "flip", ar: "Alexandria:wght@800", la: "Cinzel:wght@800", hit: "HUNTER LICENSE", miss: "EXAM FAILED", mark: by("★★★", "★★", "★", "☆", "☆") },
  naruto:   { en: "NARUTO", at: .58, doc: "poster", move: "unroll", ar: "Lalezar", la: "Shojumaru", hit: "MISSION COMPLETE", miss: "MISSION FAILED", mark: by("S", "A", "B", "C", "D") },
  jjk:      { en: "JUJUTSU KAISEN", at: .475, dark: 1, doc: "id", move: "slash", ar: "Kufam:wght@800", la: "Anton", hit: by("SPECIAL GRADE", "GRADE 1", "GRADE 2", "GRADE 3", "GRADE 4"), miss: "CURSED", mark: () => "呪" },
  jojo:     { en: "JOJO", at: .72, up: 9, doc: "poster", move: "punch", ar: "Lalezar", la: "Bangers", hit: "STAND POWER", miss: "RETIRED", mark: by("A", "B", "C", "D", "E") },
  fma:      { en: "FULLMETAL ALCHEMIST", at: .58, up: 17, dark: 1, doc: "poster", move: "spin", ar: "El+Messiri:wght@700", la: "Cinzel:wght@800", hit: "STATE ALCHEMIST", miss: "REBOUND" },
  berserk:  { en: "Berserk", at: .72, dark: 1, doc: "poster", move: "slam", ar: "Rakkas", la: "Pirata+One", hit: "Struggler", miss: "Sacrificed" },
  monster:  { en: "MONSTER", at: .7, up: 8, doc: "id", move: "slide", ar: "IBM+Plex+Sans+Arabic:wght@700", la: "Special+Elite", hit: "AKTE 086 / BKA", miss: "NAMENLOS", mark: () => "?" },
  bleach:   { en: "BLEACH", at: .5, up: 9, doc: "poster", move: "slash", ar: "Alexandria:wght@800", la: "Anton", hit: "BANKAI", miss: "HOLLOW" },
  vinland:  { en: "VINLAND SAGA", at: .35, dark: 1, doc: "poster", move: "slide", ar: "Rakkas", la: "Metamorphous", hit: "SAGA", miss: "LOST AT SEA" },
  // series
  got:      { en: "GAME OF THRONES", at: .62, up: 8, doc: "poster", move: "unroll", ar: "Aref+Ruqaa:wght@700", la: "Cinzel:wght@800", hit: "بأمر الملك", miss: "منفي إلى الجدار" },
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
  rdr:      { en: "Red Dead Redemption", at: .72, up: 4, dark: 1, doc: "poster", move: "shot", ar: "Rakkas", la: "Rye", hit: "REWARD", miss: "DEAD" },
  tlou:     { en: "THE LAST OF US", at: .685, up: 5, dark: 1, doc: "poster", move: "drop", ar: "Zain:wght@800", la: "Special+Elite", hit: "FIREFLIES", miss: "INFECTED" },
  souls:    { en: "Souls", at: .685, up: 8, dark: 1, doc: "title", move: "fog", ar: "Amiri:wght@700", la: "Cormorant+SC:wght@700", hit: "Great Enemy Felled", miss: "You Died" },
  sh:       { en: "SILENT HILL", at: .45, dark: 1, doc: "poster", move: "fog", ar: "Mirza:wght@700", la: "Special+Elite", hit: "STILL IN TOWN", miss: "LOST IN THE FOG" },
  gow:      { en: "GOD OF WAR", at: .51, up: 6, dark: 1, doc: "poster", move: "slam", ar: "Rakkas", la: "Metamorphous", hit: "WORTHY", miss: "NOT READY, BOY" },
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
  const text = [...new Set(list.map(g => g.name + (WORLDS[g.id].en ?? "")).join(""))].sort().join("");
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?${faces.map(f => "family=" + f).join("&")}&text=${encodeURIComponent(text)}&display=swap`;
  document.head.append(l);
}
// Which slice of a 16:9 picture an upright card shows, so its subject is in the middle (%).
export const cardAt = id => Math.round(Math.min(1, Math.max(0, ((WORLDS[id]?.at ?? .5) * 1.78 - .4) / .98)) * 100);

// How a scene is framed for its subject: --at for tall screens (which slice of a 16:9 picture shows),
// --shift for wide ones (moved away from the panel); side says where the panel stands.
export function framing(id) {
  const at = WORLDS[id]?.at ?? .5, side = at < .44 ? "right" : "left";
  const pos = Math.round(Math.min(1, Math.max(0, (at * 1500 - 195) / 1110)) * 100);
  const shift = side === "left" ? Math.max(0, .73 - at) : Math.min(0, .27 - at);
  return { pos, side, shift: Math.round(shift * 100), up: -(WORLDS[id]?.up ?? 0) };
}
