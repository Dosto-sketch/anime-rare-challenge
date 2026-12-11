// Real prominence numbers for the entries of a bank, written to data-src/wiki/<id>.json as
//   { key: { w: [fan-wiki page, links] | null, p: [Wikipedia article, views] | null } }
//   w  how many articles on the work's fan wiki link to the entry's page (directly or through a redirect).
//      A lead or a famous place is linked from hundreds of pages, a one-scene extra from a handful.
//   p  views of the entry's English Wikipedia article over the last 60 days, kept only when the article's
//      opening paragraphs mention the work (so "Berlin" is not counted for a show that is merely set there). Fetched only for
//      entries the fan wiki does not have (voice actors, real places), and for football.
// build-data.mjs picks, for each question, the one measure that covers its answers (see there).
//   node scripts/fetch-wiki.mjs monster bb fb
// Lookups go 20-50 names to a request. An entry whose Wikipedia lookup failed is saved with "f": 1;
//   node scripts/fetch-wiki.mjs --retry fb    redoes those, and the Wikipedia lookups of entries found nowhere.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";

const WIKI = {
  op: "onepiece.fandom.com", aot: "attackontitan.fandom.com", hxh: "hunterxhunter.fandom.com",
  naruto: "naruto.fandom.com", jjk: "jujutsu-kaisen.fandom.com", jojo: "jojowiki.com",
  monster: "obluda.fandom.com", fma: "fma.fandom.com", berserk: "berserk.fandom.com",
  bb: "breakingbad.fandom.com", got: "gameofthrones.fandom.com", hotd: "gameofthrones.fandom.com",
  aksk: "gameofthrones.fandom.com", dark: "dark-netflix.fandom.com", office: "theoffice.fandom.com",
  sopranos: "sopranos.fandom.com", dexter: "dexter.fandom.com", fb: null,
};
// A Wikipedia article counts for a work only if it contains this phrase.
// Added to the name when searching Wikipedia.
const HINT = { op: "One Piece", aot: "Attack on Titan", hxh: "Hunter x Hunter", naruto: "Naruto", jjk: "Jujutsu Kaisen", jojo: "JoJo",
  monster: "Monster Urasawa", fma: "Fullmetal Alchemist", berserk: "Berserk manga", bb: "Breaking Bad", got: "Game of Thrones",
  hotd: "House of the Dragon", aksk: "Knight of the Seven Kingdoms", dark: "Dark Netflix", office: "The Office", sopranos: "The Sopranos",
  dexter: "Dexter TV series", fb: "football" };
// (A pattern, looked for in the article's opening paragraphs.)
const PHRASE = {
  op: "One Piece", aot: "Attack on Titan", hxh: "Hunter ?[x×] ?Hunter|Togashi", naruto: "Naruto", jjk: "Jujutsu Kaisen", jojo: "JoJo",
  monster: "Urasawa",fma: "Fullmetal Alchemist", berserk: "Berserk|Kentaro Miura", bb: "Breaking Bad|Better Call Saul",
  got: "Game of Thrones|Song of Ice and Fire", hotd: "House of the Dragon|Song of Ice and Fire", aksk: "Seven Kingdoms|Song of Ice and Fire",
  dark: "Dark \\(German|Baran bo Odar|Jantje Friese",office: "The Office", sopranos: "Sopranos", dexter: "Dexter", fb: "football|soccer",
};
const WP = "en.wikipedia.org";
const UA = { "User-Agent": "quiz-data-script/1.0 (static quiz; prominence counts)" };
const AGGREGATE = /\b(list|lists|minor characters|other characters|characters|episodes?|chapters?|season \d+|disambiguation)\b/i;
let FAILED = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let t = 0; t < 8; t++) {
    try { const r = await fetch(url, { headers: UA }); if (r.ok) return await r.json(); if (r.status === 404) return null; } catch {}
    await wait(3000 * (t + 1));
  }
  console.warn("gave up on: " + url); FAILED++;
  return null;
}
const api = async (host, q) => { await wait(120); return get(`https://${host}/${host === WP ? "w/" : ""}api.php?format=json&formatversion=2&${q}`); };
const words = s => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\(.*?\)/g, " ")
  .split(/[^a-z0-9]+/).filter(w => w.length > 1 && !["the", "of"].includes(w));
const sameWords = (a, b) => { const x = words(a), y = new Set(words(b)); return x.length > 0 && x.length === y.size && x.every(w => y.has(w)); };
const sharesWord = (a, b) => { const y = new Set(words(b)); return words(a).some(w => y.has(w)); };
const titleCase = s => s.replace(/(^|[\s-])\w/g, c => c.toUpperCase());
const chunks = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

// Exact pages for many names at once (following the wiki's redirects): Map name -> page title.
// Lists, disambiguation pages, subpages ("A/B"), missing pages and redirects to a section of a page
// ("Heavy Point" -> the Human-Human Fruit page, section Heavy Point: the count would be the whole page's)
// are left out.
async function exactMany(host, names) {
  const out = new Map();
  for (const part of chunks([...new Set(names)], 50)) {
    const j = await api(host, `action=query&redirects=1&prop=pageprops&ppprop=disambiguation&titles=${encodeURIComponent(part.join("|"))}`);
    if (!j?.query) continue;
    const step = new Map([...(j.query.normalized || []), ...(j.query.redirects || [])].map(x => [x.from, x]));
    const ok = new Map((j.query.pages || []).filter(p => !p.missing && !p.invalid && p.ns === 0 && p.pageprops?.disambiguation === undefined && !AGGREGATE.test(p.title) && !p.title.includes("/")).map(p => [p.title, p]));
    for (const n of part) {
      let t = n, frag = false;
      for (let i = 0; i < 4 && step.has(t); i++) { const x = step.get(t); if (x.tofragment) frag = true; t = x.to; }
      if (ok.has(t) && !frag) out.set(n, t);
    }
  }
  return out;
}
// Articles linking to each page, through its redirects too: Map title -> count.
async function linkCounts(host, titles) {
  const alias = new Map(titles.map(t => [t, t])); // redirect or page -> page
  for (const part of chunks(titles, 50)) {
    let cont = "";
    do {
      const j = await api(host, `action=query&prop=redirects&rdnamespace=0&rdlimit=max&titles=${encodeURIComponent(part.join("|"))}${cont}`);
      for (const p of j?.query?.pages || []) for (const r of p.redirects || []) alias.set(r.title, p.title);
      cont = j?.continue?.rdcontinue ? `&rdcontinue=${encodeURIComponent(j.continue.rdcontinue)}` : "";
    } while (cont);
  }
  const from = new Map(titles.map(t => [t, new Set()]));
  for (const part of chunks([...alias.keys()], 50)) {
    let cont = "";
    do {
      const j = await api(host, `action=query&prop=linkshere&lhnamespace=0&lhshow=!redirect&lhlimit=max&titles=${encodeURIComponent(part.join("|"))}${cont}`);
      for (const p of j?.query?.pages || []) { const s = from.get(alias.get(p.title)); if (s) for (const l of p.linkshere || []) s.add(l.pageid); }
      cont = j?.continue?.lhcontinue ? `&lhcontinue=${encodeURIComponent(j.continue.lhcontinue)}` : "";
    } while (cont);
  }
  return new Map([...from].map(([t, s]) => [t, s.size]));
}
// Wikipedia for many entries at once: Map key -> [article, views over the last 60 days], kept only when the
// article's opening paragraphs mention the work (20 articles to a request, with their views).
async function wikipediaMany(id, ents) { // ents: [[key, English name]]
  const got = new Map(), failed = new Set();
  const re = new RegExp(PHRASE[id], "i");
  const before = FAILED, ex = await exactMany(WP, ents.map(e => e[1]));
  if (FAILED > before) ents.forEach(([k]) => failed.add(k));
  const byTitle = new Map(), add = (t, k, prio) => (byTitle.get(t) || byTitle.set(t, []).get(t)).push([k, prio]);
  for (const [k, n] of ents) { const t = ex.get(n); if (t) add(t, k, 0); }
  // no article by that exact name ("Modric", "Brazil" is the country): search "<name> <work>" and take the
  // first article whose title shares a word with the name (its opening must still mention the work, below)
  for (const [k, n] of ents) {
    const b = FAILED;
    const j = await api(WP, `action=query&list=search&srnamespace=0&srlimit=3&srsearch=${encodeURIComponent(n + " " + HINT[id])}`);
    if (FAILED > b) { failed.add(k); continue; }
    const hit = (j?.query?.search || []).find(h => sharesWord(h.title, n) && !AGGREGATE.test(h.title));
    if (hit && hit.title !== ex.get(n)) add(hit.title, k, 1);
  }
  for (const part of chunks([...byTitle.keys()], 20)) {
    const b = FAILED;
    const j = await api(WP, `action=query&prop=extracts|pageviews&exintro=1&explaintext=1&exlimit=20&pvipdays=60&titles=${encodeURIComponent(part.join("|"))}`);
    if (FAILED > b || !j?.query) { part.forEach(t => byTitle.get(t).forEach(([k]) => failed.add(k))); continue; }
    for (const pg of j.query.pages || []) {
      const ks = byTitle.get(pg.title); if (!ks || !re.test(pg.extract || "")) continue;
      const v = Object.values(pg.pageviews || {}).reduce((s, x) => s + (x || 0), 0);
      // the exact article wins over a search result, when both mention the work
      if (v > 0) ks.forEach(([k, prio]) => { if (!got.has(k) || got.get(k)[2] > prio) got.set(k, [pg.title, v, prio]); });
    }
  }
  for (const [k, v] of got) got.set(k, v.slice(0, 2));
  return { got, failed };
}
async function fillWikipedia(id, keys, E, out) {
  const { got, failed } = await wikipediaMany(id, keys.map(k => [k, E[k][1]]));
  for (const k of keys) { out[k].p = got.get(k) || null; if (failed.has(k)) out[k].f = 1; else delete out[k].f; }
}
const saveBank = (id, keys, out) => {
  mkdirSync(new URL("../data-src/wiki/", import.meta.url), { recursive: true });
  writeFileSync(new URL(`../data-src/wiki/${id}.json`, import.meta.url), "{\n" + keys.filter(k => out[k] !== undefined).map(k => JSON.stringify(k) + ":" + JSON.stringify(out[k])).join(",\n") + "\n}\n");
};
const RETRY = process.argv.includes("--retry");
for (const id of process.argv.slice(2).filter(a => !a.startsWith("--"))) {
  FAILED = 0;
  if (RETRY) { // only the entries whose Wikipedia lookup failed
    const { E } = await import(`../data-src/${id}.mjs`), path = new URL(`../data-src/wiki/${id}.json`, import.meta.url);
    if (!existsSync(path)) { console.log(`${id}: nothing to retry`); continue; }
    const out = JSON.parse(readFileSync(path, "utf8")), keys = Object.keys(E), todo = keys.filter(k => out[k]?.f || (out[k] && !out[k].w && !out[k].p));
    await fillWikipedia(id, todo, E, out);
    saveBank(id, keys, out);
    console.log(`${id}: retried ${todo.length}, found ${todo.filter(k => out[k].p).length}, still failing ${keys.filter(k => out[k]?.f).length}`);
    continue;
  }
  const host = WIKI[id], { E } = await import(`../data-src/${id}.mjs`);
  const keys = Object.keys(E), en = k => E[k][1];
  const page = new Map(); // key -> fan-wiki page
  if (host) {
    // 1. the English name (a redirect to a one-word page sharing no word with it, "Frankfurt" -> "Culture",
    //    is a topic page: rejected; a real other name, "Franz Bonaparta" -> "Klaus Poppe", is kept)
    const ex = await exactMany(host, keys.map(en));
    for (const k of keys) { const t = ex.get(en(k)); if (t && (sharesWord(t, en(k)) || words(t).length >= 2)) page.set(k, t); }
    // 2. a several-word alias leading to a page that shares a word with it
    const al = new Map();
    for (const k of keys.filter(k => !page.has(k))) for (const a of (E[k][3] || []).filter(a => /^[a-z0-9 .'&-]+$/i.test(a) && words(a).length >= 2).slice(0, 2)) al.set(titleCase(a), k);
    const ex2 = await exactMany(host, [...al.keys()]);
    for (const [a, k] of al) { const t = ex2.get(a); if (t && !page.has(k) && (sharesWord(t, a) || sharesWord(t, en(k)))) page.set(k, t); }
    // 3. a search hit whose title is exactly the name
    for (const k of keys.filter(k => !page.has(k))) {
      const j = await api(host, `action=query&list=search&srnamespace=0&srlimit=5&srsearch=${encodeURIComponent(en(k))}`);
      const hit = (j?.query?.search || []).find(h => sameWords(en(k), h.title) && !AGGREGATE.test(h.title) && !h.title.includes("/"));
      if (hit) page.set(k, hit.title);
    }
    // two entries on one page: keep those whose English name is the page's name; if none is, the page is
    // about something bigger (a fruit and its forms): drop them all
    const byPage = new Map();
    for (const [k, t] of page) (byPage.get(t) || byPage.set(t, []).get(t)).push(k);
    for (const [t, ks] of byPage) if (ks.length > 1) { const good = ks.filter(k => sameWords(en(k), t)); ks.filter(k => !good.includes(k)).forEach(k => page.delete(k)); }
  }
  const counts = page.size ? await linkCounts(host, [...new Set(page.values())]) : new Map();
  const out = Object.fromEntries(keys.map(k => [k, { w: page.has(k) && counts.get(page.get(k)) > 0 ? [page.get(k), counts.get(page.get(k))] : null, p: null }]));
  // Wikipedia, for what the fan wiki lacks
  await fillWikipedia(id, keys.filter(k => !out[k].w), E, out);
  saveBank(id, keys, out);
  const v = Object.values(out);
  console.log(`${id}: ${v.length} entries; fan wiki ${v.filter(x => x.w).length}, Wikipedia ${v.filter(x => x.p?.[1]).length}, neither ${v.filter(x => !x.w && !x.p?.[1]).length}${FAILED ? `; ${FAILED} requests FAILED: run again` : ""}`);
}
