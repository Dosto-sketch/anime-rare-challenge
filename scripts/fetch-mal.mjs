// Fetches MyAnimeList character favourites (read from MAL's own character pages) for each anime's entries,
// and writes data-src/mal/<id>.json: [[name, favourites, main role 1/0], ...], most loved first.
// A character's favourites count is how many MAL users put that character on their favourites list:
// the most-loved character of a show gets fame 100, and the others sqrt(their share) of it (see apply-mal.mjs).
//   node scripts/fetch-mal.mjs naruto jjk
import { writeFileSync } from "node:fs";
const ENTRIES = {
  op: [21], aot: [16498, 25777, 35760, 38524, 40028, 48583, 51535], hxh: [11061],
  naruto: [20, 1735], jjk: [40748, 51009, 48561], jojo: [14719, 20899, 26055, 31933, 37991, 48661],
  monster: [19], fma: [5114, 121], berserk: [33, 32379, 10218],
};
const wait = ms => new Promise(r => setTimeout(r, ms));
async function page(e) {
  for (let t = 0; t < 4; t++) {
    const r = await fetch(`https://myanimelist.net/anime/${e}/_/characters`, { headers: { "User-Agent": "Mozilla/5.0 (quiz-data)" } });
    if (r.ok) return r.text();
    await wait(3000 * (t + 1));
  }
  throw new Error("failed: anime " + e);
}
// Each character row on the page carries "m_Name" or "s_Name" (main / supporting) and a favourites count.
function characters(html) {
  const out = [], re = /js-chara-roll-and-name"[^>]*>\s*([ms])_([^<]+?)\s*<\/div>\s*<div class="js-anime-character-favorites"[^>]*>\s*(\d+)/g;
  for (let m; (m = re.exec(html));) out.push([m[1] === "m", m[2].replace(/&#039;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"'), +m[3]]);
  return out;
}
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ENTRIES);
for (const id of ids) {
  const fav = new Map();
  for (const e of ENTRIES[id]) {
    for (const [main, n, f] of characters(await page(e))) { const o = fav.get(n) || [0, false]; fav.set(n, [Math.max(o[0], f), o[1] || main]); }
    await wait(2500);
  }
  const list = [...fav].map(([n, [f, main]]) => [n, f, main ? 1 : 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  writeFileSync(new URL(`../data-src/mal/${id}.json`, import.meta.url), JSON.stringify(list, null, 0).replace(/\],\[/g, "],\n["));
  console.log(id, list.length, "characters; top:", list.slice(0, 5).map(x => x.join(" ")).join(" | "));
}
