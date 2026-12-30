// ---------- The language of this device ----------
// The site is written in Arabic, and rooms carry Arabic text. A device set to English translates what it shows, as it is
// drawn: so friends in one room each read their own language, and nothing about the game changes.
// The English lives in js/en (made by scripts/build-en.mjs from data-src/en) and is only fetched when it is needed.
import { norm, lev } from "./match.js";

const KEY = "oddo-lang", AR = /[\u0600-\u06ff]/;
let on = false, core = null, exact = new Map(), pats = [], asks = new Map(), ctx = null, kind = "";
// Which game is on: the same Arabic word can be two things in two games.
export const playing = k => { kind = k; };
const cache = new Map(), banks = new Map(), names = new Set(), was = new WeakMap(), attrs = new WeakMap();
export const saved = () => { try { return localStorage.getItem(KEY) === "en" ? "en" : "ar"; } catch { return "ar"; } };
export const isEn = () => on;
// What people type as their names is theirs: never translated (the names the site gives are).
const GIVEN = /^(لاعب|ضيف|الصقور|النمور|الذئاب|النسور|فريق)( \d+)?$/;
export const keepName = (...l) => { for (const n of l) if (n && !names.has(n) && !GIVEN.test(n)) { names.add(String(n)); cache.delete(n); } };

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), squash = s => s.replace(/\s+/g, " ").trim();
const clean = s => s.replace(/\s*[(\[].*?[)\]]/g, "").split(" / ")[0].trim();
const put = (a, e) => { a = squash(a); if (!exact.has(a)) exact.set(a, e); };
function learn(dict) {
  for (const [a, e] of Object.entries(dict)) {
    if (!/\{\w*\}/.test(a)) { put(a, e); continue; }
    const lit = a.replace(/\{\w*\}/g, ""); if (!AR.test(lit)) continue;
    const holes = [...a.matchAll(/\{(\w*)\}/g)].map(m => m[1]), parts = squash(a).split(/\{\w*\}/);
    pats.push({ n: lit.replace(/[^\u0621-\u064a]/g, "").length, re: new RegExp("^" + parts.map(esc).join("(.*?)") + "$", "s"), holes, out: e });
  }
  pats.sort((x, y) => y.n - x.n);
}
const tidy = s => s.replace(/،/g, ",").replace(/؟/g, "?").replace(/؛/g, ";").replace(/«/g, "“").replace(/»/g, "”").replace(/٪/g, "%").replace(/\b1 (points|questions|stars)\b/g, (m, w) => `1 ${w.slice(0, -1)}`);

function look(s) {
  if (names.has(s)) return s;
  return ctx?.a.get(s) ?? exact.get(s) ?? null;
}
function whole(s, deep) {
  const hit = look(s); if (hit != null) return hit;
  // the same text with a mark at one end: «... :», «، ...», an ending dot
  const m = /^([\s،.:؛!؟«»()+·\-–\d%]*)(.*?)([\s،.:؛!؟«»()·\-–]*)$/s.exec(s);
  if (m && (m[1] || m[3]) && m[2]) { const mid = look(m[2]); if (mid != null) return tidy(m[1]) + mid + tidy(m[3]); }
  if (deep > 5) return null;
  for (const p of pats) {
    const g = p.re.exec(s); if (!g) continue;
    const got = g.slice(1).map(x => x === "" || !AR.test(x) ? x : inner(x, deep + 1));
    if (got.some(x => x == null) || p.n < 4 && got.some(x => AR.test(x))) continue; // «{} من {}» is for numbers: not any two words with «من» between them
    let i = 0; const by = {}; p.holes.forEach((h, k) => { if (h) by[h] ??= got[k]; });
    return p.out.replace(/\{(\w*)\}/g, (_, h) => h ? by[h] ?? "" : got[i++] ?? "");
  }
  return null;
}
// What fills a hole: a piece we know, a name (left as it is), or a list of such pieces.
const inner = (x, deep) => { const sp = /^(\s*)(.*?)(\s*)$/s.exec(x), t = whole(sp[2], deep); return sp[1] + (t ?? pieces(sp[2], deep) ?? sp[2]) + sp[3]; };
function pieces(s, deep) {
  if (deep > 5) return null;
  for (const cut of [/( · | \| )/, /([.!؟:] )/, /(، )/, /( أو )/, /( و(?=\S))/, /(\n)/]) {
    const l = s.split(cut); if (l.length < 3) continue;
    let hits = 0; const out = l.map((x, i) => { if (i % 2) return x === " أو " ? " or " : x === " و" ? " and " : tidy(x); if (names.has(x)) { hits++; return x; } if (!AR.test(x)) return x; const t = whole(x, deep + 1) ?? whole(x + (l[i + 1] || "").trim(), deep + 1)?.replace(/[.!?:]$/, "") ?? pieces(x, deep + 1); if (t != null) hits++; return t ?? x; });
    if (hits) return out.join("");
  }
  return null;
}
// One text in this device's language. Arabic comes back as it was.
export function tr(s) {
  if (!on || typeof s !== "string" || !AR.test(s)) return s;
  const key = squash(s), near = ctx?.a.get(key); if (near != null && !names.has(key)) return s.replace(s.trim(), () => near);
  const ask = (kind === "taboo" && asks.get("taboo:" + key)) || asks.get(key);
  if (ask) { ctx = ask; return s.replace(s.trim(), () => ask.q); }
  let t = cache.get(key);
  if (t === undefined) { t = whole(key, 0) ?? pieces(key, 0); t = t == null ? tidy(key) : tidy(t); if (cache.size > 6000) cache.clear(); cache.set(key, t); }
  const sp = /^(\s*).*?(\s*)$/s.exec(s); return sp[1] + t + sp[2];
}
// What was typed in English, as the Arabic word others know it by (for the games where everybody must write the same word).
let back = null, backOf = -1;
const bareEn = s => norm(String(s).trim().replace(/^(the|an?) /i, ""));
export function toArabic(s) {
  if (!on || AR.test(s)) return s;
  if (!back || backOf !== exact.size) { back = new Map(); backOf = exact.size; for (const [a, e] of exact) if (e.length < 30 && a.length < 26) { const k = bareEn(e); if (k && !back.has(k)) back.set(k, a); } }
  const k = bareEn(s); if (!k) return s;
  for (const [a, e] of ctx?.a || []) if (bareEn(e) === k) return a;
  for (const [a, l] of Object.entries(ctx?.also || {})) if (l.some(e => bareEn(e) === k)) return a;
  const sure = back.get(k) ?? back.get(k.replace(/s$/, "")) ?? back.get(k + "s"); if (sure) return sure;
  if (k.length > 4) for (const [n, a] of back) if (n.length > 4 && lev(n, k, 1) <= 1) return a;
  return s;
}

// ---------- The questions ----------
// games.js hands over every bank it loads. In English its questions are fetched too, before it is played.
export function bank(id, g) { banks.set(id, g); return on ? english(id, g) : null; }
const fetched = new Map();
function english(id, g) {
  if (!fetched.has(id)) fetched.set(id, import(`./en/q/${id}.js`).then(({ Q }) => {
    for (const x of g.questions) {
      const e = Q[x.q], a = new Map(); for (const y of [...x.a].reverse()) { const n = y[4] || y[1]; if (!AR.test(n)) { a.set(squash(y[0]), n); a.set(clean(y[0]), clean(n) || n); } }
      for (const [k, n] of a) put(k, n); if (x.word && Q[x.word]) put(x.word, Q[x.word]);
      if (!e) continue;
      asks.set(squash(x.q), { q: e, a });
      put(topicOf(x.q), e.replace(/\?$/, "").replace(/^Name /, "")); put(x.q, e);
    }
    cache.clear(); redraw();
  }).catch(e => { fetched.delete(id); console.warn(e.message); }));
  return fetched.get(id);
}
const topicOf = q => q.replace(/^اذكر\s+/, "").replace(/\?|؟$/, "").replace(/ًا(?=[\s)،]|$)/g, "").replace(/يئ(?=[\s)،]|$)/g, "يء"); // as play.js writes it

// ---------- The page ----------
const ATTRS = ["placeholder", "aria-label", "title", "alt"], SKIP = "script, style, textarea, [data-keep]";
function text(n) {
  const s = n.data, w = was.get(n); if (w && (w.en === s || w.ar === s && !on)) return;
  if (!AR.test(s) || n.parentElement?.closest(SKIP)) return;
  const t = tr(s); was.set(n, { ar: s, en: t }); if (t !== s) n.data = t;
}
function marks(el) {
  for (const k of ATTRS) {
    const s = el.getAttribute(k); if (!s || !AR.test(s)) continue;
    const t = tr(s); if (t === s) continue; const o = attrs.get(el) || {}; o[k] = { ar: s, en: t }; attrs.set(el, o); el.setAttribute(k, t);
  }
}
function walk(root) {
  if (root.nodeType === 3) return text(root); if (root.nodeType !== 1) return;
  const it = document.createTreeWalker(root, 5); marks(root);
  for (let n; (n = it.nextNode());) n.nodeType === 3 ? text(n) : marks(n);
}
// A name learned late (a bank that arrived after the page was drawn): try again what stayed Arabic.
function redraw() {
  if (!on || typeof document === "undefined") return;
  const it = document.createTreeWalker(document.documentElement, 5);
  for (let n = it.currentNode; n; n = it.nextNode()) if (n.nodeType === 3) { const w = was.get(n); if (w && AR.test(w.en) && n.data === w.en) { was.delete(n); n.data = w.ar; text(n); } } else marks(n);
}
let eye = null, plainConfirm = null;
function start() {
  const root = document.documentElement; root.lang = "en"; root.dir = "ltr"; on = true;
  eye ||= new MutationObserver(l => { for (const m of l) if (m.type === "characterData") text(m.target); else if (m.type === "attributes") marks(m.target); else m.addedNodes.forEach(walk); });
  walk(root); eye.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  plainConfirm ||= window.confirm.bind(window); window.confirm = s => plainConfirm(tr(s));
}
function stop() {
  eye?.disconnect(); on = false; const root = document.documentElement; root.lang = "ar"; root.dir = "rtl"; if (plainConfirm) window.confirm = plainConfirm;
  const it = document.createTreeWalker(root, 5);
  for (let n = it.currentNode; n; n = it.nextNode()) if (n.nodeType === 3) { const w = was.get(n); if (w && n.data === w.en) n.data = w.ar; was.delete(n); } else { const o = attrs.get(n); if (o) for (const k in o) if (n.getAttribute(k) === o[k].en) n.setAttribute(k, o[k].ar); attrs.delete(n); }
}
export async function loadEnglish() { // the words of the site itself
  core ||= import("./en/core.js").then(m => { learn(m.UI); for (const [q, c] of Object.entries(m.CTX)) asks.set(squash(q), { q: c.q || c.a[q] || exact.get(squash(q)) || q, a: new Map(Object.entries(c.a)), also: c.also }); }).catch(e => { core = null; throw e; });
  await core;
}
// Change the language now, wherever the player is: the game goes on.
export async function setLang(l) {
  if (l === "en") { await loadEnglish(); on = true; await Promise.all([...banks].map(([id, g]) => english(id, g))); on = false; start(); }
  else if (on) stop();
  try { localStorage.setItem(KEY, l); } catch {}
  dispatchEvent(new Event("oddo-lang"));
}
export const useEnglish = v => { on = v; }; // tests
