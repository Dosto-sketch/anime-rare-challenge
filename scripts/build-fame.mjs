// «مين الأشهر؟» is decided by counts anyone can check, never by our own estimate (js/fame.js is written from here):
//   anilist  how many members of AniList keep the character among their favourites; pop: how many follow the anime itself
//   wiki     views of the page on the English Wikipedia in an ordinary month: the median of the last five years, so a film
//            that came out last week, or a death in the news, does not make somebody famous for good
//   arwiki   the same, on the Arabic Wikipedia alone (Saudi cities, our history)
// Only things of one kind stand against each other: a character against a character, never a wall against an island.
//   node scripts/build-fame.mjs [ids]      the counts are kept in data-src/fame.json; --fresh asks again
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const DIR = new URL("../data-src/", import.meta.url), FILE = new URL("fame.json", DIR), UA = { "User-Agent": "quiz-data-script/1.0" };
const args = process.argv.slice(2), only = args.filter(a => a[0] !== "-"), fresh = args.includes("--fresh");
const kept = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { wiki: {}, ani: {}, pop: {} };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get(url, o = {}) { for (let t = 0; t < 5; t++) { try { const r = await fetch(url, { ...o, headers: { ...UA, ...o.headers } }); if (r.ok) return await r.json(); if (r.status === 404) return null; if (r.status === 429) await wait(1000 * (+r.headers.get("retry-after") || 20)); } catch {} await wait(1500 * (t + 1)); } console.log("gave up:", url); return null; }
// Fifty pages to a request: the views of the last sixty days, and the Arabic page of an English one.
async function ask50(w, titles, more = "") {
  const out = {}; let cont = {};
  for (let n = 0; n < 12; n++) {
    const r = await get(`https://${w}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageviews${more}&pvipdays=60&titles=${encodeURIComponent(titles.join("|"))}${Object.entries(cont).map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join("")}`); if (!r) break;
    const to = Object.fromEntries([...(r.query?.normalized || []), ...(r.query?.redirects || [])].map(x => [x.from, x.to]));
    for (const t of titles) { let k = t; for (let i = 0; i < 4 && to[k]; i++) k = to[k]; const p = r.query?.pages?.find(p => p.title === k); if (!p || p.missing) continue; const o = out[t] ||= { n: 0, page: k }; if (p.pageviews) o.n = Object.values(p.pageviews).reduce((s, v) => s + (v || 0), 0); if (p.langlinks) o.ar = p.langlinks[0].title; }
    if (!r.continue) break; cont = r.continue; await wait(300);
  }
  return out;
}
const ql = (query, variables) => get("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
const words = s => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\(.*?\)/g, " ").replace(/ou|oo/g, "o").replace(/uu/g, "u").split(/[^a-z0-9]+/).filter(w => w.length > 1);
const items = l => l.split(";").map(x => { const at = x.indexOf("="); return [x.slice(0, at).trim(), x.slice(at + 1).trim()]; });

const blocks = []; for (const l of readFileSync(new URL("fame.txt", DIR), "utf8").split(/\r?\n/)) if (l.startsWith("## ")) blocks.push({ head: l.slice(3).split("|").map(x => x.trim()), l: [] }); else if (l.trim()) blocks.at(-1).l.push(...items(l));
const out = {}, bad = [];
// AniList writes some names another way than our banks do.
const ALIAS = { dn: { "L Lawliet": "L", "Nate River": "Near", "Mihael Keehl": "Mello", "Mail Jeevas": "Matt", "Quillsh Wammy": "Watari" }, op: { "Newgate Edward": "Whitebeard", "Rosinante Donquixote": "Corazon", Bentham: "Bon Clay" },
  db: { Freeza: "Frieza", "Jinzouningen 18-gou": "Android 18", "Jinzouningen 17-gou": "Android 17", "Jinzouningen 16-gou": "Android 16", Kuririn: "Krillin", "Muten Roushi": "Master Roshi", "Majin Boo": "Majin Buu", Tenshinhan: "Tien", Lunch: "Launch", "Mister Satan": "Mr. Satan", "Shen Long": "Shenron", "Kita no Kaiou": "King Kai", Chaozu: "Chiaotzu", Karin: "Korin" },
  naruto: { Tobi: "" }, monster: { "Heinrich Runge": "Heinrich Lunge" }, jojo: { "Mohammed Avdol": "Muhammad Avdol" }, aot: { "Krista Lenz": "Historia", "Bertolt Hoover": "Bertholdt" }, bleach: { "Nelliel Tu Oderschvank": "Nelliel Tu Odelschwanck" }, vinland: { Hebi: "Snake" }, fma: { "Shao May": "May Chang" }, conan: { "Hiroshi Agasa": "Professor Agasa" } };
const titlesOf = by => blocks.filter(b => b.head.includes(by)).flatMap(b => b.l.map(x => x[1])).filter((t, i, a) => a.indexOf(t) === i);
const cut = l => Array.from({ length: Math.ceil(l.length / 50) }, (_, i) => l.slice(i * 50, i * 50 + 50)), save = () => writeFileSync(FILE, JSON.stringify(kept));
for (const l of cut(titlesOf("wiki").filter(t => fresh || !(t in kept.wiki)))) {
  const en = await ask50("en", l, "|langlinks&lllang=ar&lllimit=500"), ars = l.map(t => en[t]?.ar).filter(Boolean), ar = ars.length ? await ask50("ar", ars) : {};
  for (const t of l) kept.wiki[t] = en[t] ? { n: en[t].n + (ar[en[t].ar]?.n || 0), ...(en[t].page !== t ? { to: en[t].page } : {}) } : { n: 0 };
  save(); console.log("wiki", Object.keys(kept.wiki).length); await wait(400);
}
for (const l of cut(titlesOf("arwiki").filter(t => fresh || !(("ar:" + t) in kept.wiki)))) { const r = await ask50("ar", l); for (const t of l) kept.wiki["ar:" + t] = { n: r[t]?.n || 0 }; save(); }
// One request a page; the service lets about one through each second.
const src = (t, ar) => { const v = kept.wiki[(ar ? "ar:" : "") + t]; return v?.to || t; };
kept.med ||= {};
const want = [...titlesOf("wiki").map(t => ["en", src(t)]), ...titlesOf("arwiki").map(t => ["ar", src(t, 1)])].filter(([w, t], i, a) => (fresh || !(`${w}:${t}` in kept.med)) && a.findIndex(x => x[0] === w && x[1] === t) === i);
const months = async (w, t) => { const r = await get(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${w}.wikipedia/all-access/user/${encodeURIComponent(t.replace(/ /g, "_"))}/monthly/2022010100/2026120100`); await wait(1050); return r?.items || []; };
const middle = l => { l = l.slice().sort((a, b) => a - b); return l.length >= 12 ? l[l.length >> 1] : 0; };
for (const [k, [w, t]] of want.entries()) { kept.med[`${w}:${t}`] = middle((await months(w, t)).map(x => x.views)); if (k % 25 === 24) { save(); console.log("month", k + 1, "of", want.length); } }
// The counts go by title. A page that was given a new title these years has its older months under the old one: add them up.
kept.moved ||= {};
const OLD = { "en:Paris Saint-Germain FC": ["Paris Saint-Germain F.C."], "en:Al-Nassr FC": ["Al Nassr FC"], "ar:الحسن بن الهيثم": ["ابن الهيثم"], "ar:أبو العباس عبد الله المأمون": ["عبد الله المأمون"], "ar:جازان": ["جيزان"] }; // moved too long ago for the page's latest changes to say so
for (const [by, w] of [["wiki", "en"], ["arwiki", "ar"]]) for (const t of titlesOf(by)) {
  const p = src(t, w === "ar"), id = `${w}:${p}`, v = kept.wiki[(w === "ar" ? "ar:" : "") + t]; if (id in kept.moved && !fresh || !(kept.med[id] < v.n / 2 * .3)) continue;
  const r = await get(`https://${w}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&prop=revisions&rvprop=comment|timestamp&rvlimit=500&titles=${encodeURIComponent(p)}`), old = new Set([t, ...(OLD[id] || [])]);
  for (const x of r?.query?.pages?.[0]?.revisions || []) { const m = String(x.comment || "").match(/(?:\bmoved(?: page)?|نقل|بنقل).{0,40}?\[\[:?([^\]|]+)\]\] (?:to|إلى) \[\[:?([^\]|]+)\]\]/); if (m && !/^(user|draft|مستخدم|مسودة):/i.test(m[1])) { old.add(m[1]); old.add(m[2]); } }
  const sum = new Map(); for (const o of new Set([p, ...old])) for (const x of await months(w, o)) sum.set(x.timestamp, (sum.get(x.timestamp) || 0) + x.views);
  const n = middle([...sum.values()]); console.log("moved?", id, kept.med[id], "→", n, "now", Math.round(v.n / 2), [...old].filter(x => x !== p).join(", ")); kept.moved[id] = [...old]; kept.med[id] = Math.max(n, kept.med[id]); save();
}
save();
// A page about many of them at once ("List of characters...") says nothing about one of them.
const monthly = (t, ar) => { const p = src(t, ar); return /^list of|characters|disambiguation/i.test(p) ? 0 : kept.med[`${ar ? "ar" : "en"}:${p}`] || 0; };
for (const b of blocks) {
  const [id, by, ...rest] = b.head; let list = [], ask = rest.at(-1), name = rest.length > 1 ? rest[0] : "", from = "wiki";
  if (by.startsWith("anilist")) {
    from = "ani"; ask = "أي شخصية معجبينها أكثر؟"; const got = new Map();
    for (const m of by.split(" ").slice(1)) {
      if (fresh || !kept.ani[m]) { const all = []; for (let p = 1; p <= 3; p++) { const r = await ql("query($m:Int,$p:Int){Media(id:$m){title{romaji} characters(sort:FAVOURITES_DESC,page:$p,perPage:25){pageInfo{hasNextPage} nodes{id name{full native} favourites}}}}", { m: +m, p }); const c = r?.data?.Media; if (!c) break; if (p === 1) all.push(["#", c.title.romaji, 0]); all.push(...c.characters.nodes.map(n => [n.id, n.name.full, n.favourites])); if (!c.characters.pageInfo.hasNextPage) break; await wait(2100); } kept.ani[m] = all; save(); }
      for (const [i, n, f] of kept.ani[m] || []) if (i !== "#") got.set(i, [n, f]);
    }
    let E = []; try { const { loadGame, GAMES } = await import("../js/games.js"); await loadGame(id); const s = new Map(); for (const q of GAMES[id].questions) for (const a of q.a) if (!s.has(a[1])) s.set(a[1], [a[0], a[1], a[3]]); E = [...s.values()]; } catch { bad.push(`${id}: no bank yet`); continue; }
    const used = new Set(), AS = ALIAS[id] || {};
    for (const [n, f] of [...got.values()].sort((a, b) => b[1] - a[1])) { if (AS[n] === "") continue; const w = words(AS[n] || n), key = w.slice().sort().join(" "); const hit = E.find(e => e[1] === AS[n]) || E.find(e => words(e[1]).sort().join(" ") === key) || E.find(e => { const x = words(e[1]); return x.length && (x.every(y => w.includes(y)) || w.every(y => x.includes(y))) && x.length + w.length > 2; }); if (hit && !used.has(hit[0]) && f >= 15) { used.add(hit[0]); list.push([hit[0], f]); } else if (!hit && f > 100 && list.length < 25) bad.push(`${id}: no Arabic for ${n} (${f})`); }
    list = list.slice(0, 45);
  } else if (rest.at(-1) === "pop") {
    from = "pop"; [name, ask] = rest; const miss = b.l.filter(x => fresh || !kept.pop[x[1]]).map(x => +x[1]);
    if (miss.length) { const r = await ql("query($l:[Int]){Page(perPage:50){media(id_in:$l){id popularity title{romaji}}}}", { l: miss }); for (const m of r?.data?.Page?.media || []) kept.pop[m.id] = [m.popularity, m.title.romaji]; }
    list = b.l.map(([ar, m]) => [ar, kept.pop[m]?.[0] || 0]);
  } else { const at = b.l.map(x => src(x[1], by === "arwiki")); list = b.l.map(([ar, t], i) => [ar, at.indexOf(at[i]) === i && at.lastIndexOf(at[i]) === i ? monthly(t, by === "arwiki") : 0]); }
  for (const [ar, n] of list) if (!n) bad.push(`${id}: no count for ${ar}`);
  list = list.filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  if (list.length >= 9) out[id] = { ask, src: from, ...(name ? { name } : {}), l: list }; else bad.push(`${id}: only ${list.length}`);
}
save();
writeFileSync(new URL("../js/fame.js", import.meta.url), `// Written by scripts/build-fame.mjs from counts anyone can check. ani: members of AniList with the character among their\n// favourites. pop: members who follow the anime. wiki: views of the Wikipedia page, in an ordinary month (the median of 2022 to 2026).\nexport const FAME = {\n${Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n};\n`);
writeFileSync(new URL("../js/fame-ids.js", import.meta.url), `// Written by scripts/build-fame.mjs: which themes «مين الأشهر؟» has counts for.\nexport const FAME_IDS = ${JSON.stringify(Object.keys(out))};\n`);
console.log(Object.entries(out).map(([k, v]) => `${k} ${v.l.length}`).join(", ")); console.log(bad.join("\n"));
