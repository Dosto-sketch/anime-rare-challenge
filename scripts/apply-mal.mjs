// Sets the fame of every character in data-src/<id>.mjs from MyAnimeList favourites (data-src/mal/<id>.json,
// from fetch-mal.mjs), in place. Places, attacks, fruits and the like keep the fame written by hand.
//   node scripts/apply-mal.mjs op naruto
//
// Favourites say how loved a character is, not how fast a fan names them: the lead of a show comes to
// mind first even when a side character is more loved. So:
//   fame = 100 * (favourites / most favourites in the show) ^ 1/4, x1.4 for a main-role character
//   (so the lead is about 140: see build-data.mjs).
// (Favourites fall off steeply: a fourth root keeps a well-known side character, say Netero, well above a
// one-scene extra, the way fans recall them.)
// A character line ending in "// fame by hand" is left alone (a deliberate override).
import { readFileSync, writeFileSync } from "node:fs";

const words = s => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\b(d|the)\b\.?/g, " ")
  .split(/[^a-z0-9]+/).filter(w => w.length > 1 || /\d/.test(w)); // keep "2" in "Mr. 2"
const fameFor = (f, max, main) => Math.max(1, Math.round(100 * Math.pow(f / max, 0.25) * (main ? 1.4 : 1)));

for (const id of process.argv.slice(2)) {
  const mal = JSON.parse(readFileSync(new URL(`../data-src/mal/${id}.json`, import.meta.url), "utf8"));
  const max = mal[0][1];
  const chars = mal.map(([name, f, main]) => ({ name, set: new Set(words(name)), f, main }));
  const path = new URL(`../data-src/${id}.mjs`, import.meta.url);
  const lines = readFileSync(path, "utf8").replace(/\r/g, "").split("\n"); // a Windows checkout may add \r
  const report = { set: [], ambiguous: [] };
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*"[^"]+": \[(".*?"), (".*?"), )(\d+)(, \[.*\]\],?)(.*)$/);
    if (!m || /fame by hand/.test(m[6])) continue;
    const en = JSON.parse(m[3]), aliases = JSON.parse(m[5].replace(/\],?\s*$/, "").replace(/^, /, ""));
    // a name matches a MAL character when all its words are in that character's name
    const names = [en, ...aliases.filter(a => /^[a-z0-9 .'-]+$/i.test(a))];
    const hits = new Map();
    for (const n of names) {
      const w = words(n); if (!w.length) continue;
      for (const c of chars) if (w.every(x => c.set.has(x))) hits.set(c.name, c);
    }
    if (!hits.size) continue;
    const exact = [...hits.values()].filter(c => c.set.size === words(en).length && words(en).every(x => c.set.has(x)));
    const pick = exact[0] || [...hits.values()].sort((a, b) => b.f - a.f)[0];
    if (!exact.length && hits.size > 1) report.ambiguous.push(`${en} -> ${[...hits.keys()].slice(0, 4).join(" / ")}`);
    const fame = fameFor(pick.f, max, pick.main);
    report.set.push(`${en} = ${pick.name} (${pick.f}${pick.main ? ", main" : ""}) -> ${fame} (was ${m[4]})`);
    lines[i] = m[1] + fame + m[5] + m[6];
  }
  writeFileSync(path, lines.join("\n"));
  console.log(`\n${id}: ${report.set.length} characters from MAL`);
  report.set.forEach(r => console.log("  " + r));
  if (report.ambiguous.length) { console.log("  AMBIGUOUS (check):"); report.ambiguous.forEach(r => console.log("    " + r)); }
}
